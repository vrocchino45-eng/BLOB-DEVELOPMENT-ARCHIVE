const reject = reason => ({ status: 'rejected', reason });
const settled = (kind, amountQ) => ({ status: 'settled', kind, amountQ });
const integer = value => Number.isSafeInteger(value) && value >= 0;

function createMeteringSink(identity, allowanceQ) {
  let deliveredQ = 0;
  let accepting = true;
  const receipts = [];
  return {
    read() {
      return { id: identity.sink, deliveredQ, receipts: receipts.map(row => ({ ...row })) };
    },
    toggle(value) { accepting = Boolean(value); },
    accept({ sink, receiver, step, kind, amountQ }) {
      if (sink !== identity.sink || receiver !== identity.receiver || !accepting || !integer(amountQ)
        || deliveredQ + amountQ > allowanceQ || step <= (receipts.at(-1)?.step ?? 0)) {
        return false;
      }
      const beforeQ = deliveredQ;
      deliveredQ += amountQ;
      receipts.push(Object.freeze({ step, kind, beforeQ, afterQ: deliveredQ, measuredQ: deliveredQ - beforeQ }));
      return true;
    }
  };
}

export function commissionRegulator(fixture, mode = 'regulated') {
  if (mode !== 'regulated' && mode !== 'direct') throw new Error('Unknown laboratory mode');
  const identity = Object.freeze({ ...fixture.identity });
  const c = fixture.calibration;
  if (c.initialInventoryQ !== 0 || c.internalLossQ !== 0 || c.stepNumerator !== 1 || c.stepDenominator !== 80) {
    throw new Error('Fixture requires empty commissioning, zero reference loss and an exact 1/80 Ts clock');
  }
  const sink = createMeteringSink(identity, c.sinkAllowanceQ);
  const issued = new WeakSet();
  let storedQ = 0;
  let acceptedQ = 0;
  let sourceRemainingQ = c.sourceAllowanceQ;
  let authorizedDrawQ = 0;
  let lossQ = 0;
  let connected = true;
  let retired = false;
  let interval = null;
  let revision = 0;
  const readReceiver = () => ({ storedQ, acceptedQ, authorizedDrawQ, lossQ });
  const readSource = () => ({ acceptedAtPortQ: c.sourceAllowanceQ - sourceRemainingQ, remainingAllowanceQ: sourceRemainingQ });

  function beginStep(step, intervalTs = c.referenceIntervalTs) {
    if (retired || !integer(step) || step !== (interval?.step ?? 0) + 1 || intervalTs !== c.referenceIntervalTs) return false;
    interval = { step, attempted: new Set(), pending: new Map(), interrupted: !connected };
    return true;
  }

  function setInterlock(closed) {
    if (typeof closed !== 'boolean' || retired) return false;
    if (connected !== closed) {
      connected = closed;
      revision++;
      if (!closed && interval) interval.interrupted = true;
    }
    return true;
  }

  function retire() {
    retired = true;
    revision++;
    if (interval) interval.pending.clear();
  }

  // These issuers model two independent fixture-side authors of immutable offers.
  // Known author identity and matching scope are both required by the receiver.
  function issue(kind, magnitude, overrides = {}) {
    const request = Object.freeze({ ...identity, step: interval?.step, intervalTs: c.referenceIntervalTs,
      ...overrides, kind, magnitude });
    issued.add(request);
    return request;
  }

  function prepare(request) {
    if (retired) return reject('retired');
    if (!issued.has(request)) return reject('unissued');
    if (!Object.keys(identity).every(key => request[key] === identity[key])) return reject('identity');
    if (!interval || request.step !== interval.step || request.intervalTs !== c.referenceIntervalTs) return reject('stale-scope');
    if (!connected || interval.interrupted) return reject('interrupted');
    const { kind, magnitude } = request;
    if (interval.attempted.has(kind)) return reject('duplicate-step');
    if (kind === 'incoming' && interval.attempted.has('draw')) return reject('phase-order');
    if (kind === 'draw' && interval.pending.has('incoming')) return reject('phase-order');

    let outputQ = 0;
    if (kind === 'incoming') {
      if (!c.incomingMarksQ.includes(magnitude)) return reject('input-calibration');
      if (!magnitude) return { status: 'idle', kind };
    } else {
      if (!c.requestedRatesQPerTs.includes(magnitude)) return reject('demand-calibration');
      if (!magnitude || mode === 'direct') return { status: 'idle', kind };
      outputQ = Math.min(magnitude, c.ratedRateQPerTs) * c.stepNumerator / c.stepDenominator;
      if (!integer(outputQ)) return reject('demand-calibration');
    }
    interval.attempted.add(kind);
    const ticket = Object.freeze({ kind, step: request.step });
    interval.pending.set(kind, { ticket, request, revision, outputQ });
    return { status: 'prepared', ticket };
  }

  function settle(ticket) {
    if (retired) return reject('retired');
    if (!ticket || ticket.step !== interval?.step) return reject('stale-scope');
    const work = interval.pending.get(ticket.kind);
    if (work?.ticket !== ticket) return reject('spent-or-unprepared');
    interval.pending.delete(ticket.kind);
    if (!connected || interval.interrupted || work.revision !== revision) return reject('interrupted');

    const { kind, magnitude } = work.request;
    if (kind === 'incoming') {
      if (readSource().remainingAllowanceQ < magnitude) return reject('source-allowance');
      if (mode === 'regulated') {
        if (c.capacityQ - storedQ < magnitude) return reject('capacity');
        storedQ += magnitude;
      } else if (!sink.accept({ sink: identity.sink, receiver: identity.receiver, step: ticket.step, kind, amountQ: magnitude })) {
        return reject('sink-refused');
      }
      sourceRemainingQ -= magnitude;
      acceptedQ += magnitude;
      return settled(kind, magnitude);
    }

    const outgoingQ = work.outputQ;
    const totalDrawQ = outgoingQ + c.internalLossQ;
    if (storedQ < totalDrawQ) return reject('insufficient-energy');
    if (!sink.accept({ sink: identity.sink, receiver: identity.receiver, step: ticket.step, kind, amountQ: outgoingQ })) {
      return reject('sink-refused');
    }
    storedQ -= totalDrawQ;
    authorizedDrawQ += totalDrawQ;
    lossQ += c.internalLossQ;
    return settled(kind, totalDrawQ);
  }

  return Object.freeze({
    beginStep, setInterlock, retire, prepare, settle, readReceiver, readSource,
    issueIncoming: (amount, override) => issue('incoming', amount, override),
    issueDraw: (rate, override) => issue('draw', rate, override),
    readSink: sink.read, allowSink: sink.toggle
  });
}
