import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { commissionRegulator } from './regulator.mjs';

const fixtureFile = new URL('./FROZEN-FIXTURE.json', import.meta.url);
const bytes = readFileSync(fixtureFile);
const freezeHash = createHash('sha256').update(bytes).digest('hex');
assert.equal(freezeHash, readFileSync(new URL(fixtureFile.href + '.sha256'), 'utf8').trim());
const spec = JSON.parse(bytes);
const c = spec.calibration;
const matrix = spec.matrix;
const measurements = {};
const toE = value => value * c.energyQuantumE;

function assertNear(value, expected) {
  assert.ok(Math.abs(value - expected) <= c.residualToleranceE, String(value) + ' vs ' + String(expected));
}

function meter(fixture) {
  const sink = fixture.readSink();
  return { source: fixture.readSource(), receiver: fixture.readReceiver(),
    sink: { deliveredQ: sink.deliveredQ, receiptCount: sink.receipts.length, lastReceipt: sink.receipts.at(-1) ?? null } };
}

function measureInterval(fixture, step, before, operation, mode = 'regulated') {
  const operations = operation();
  const after = meter(fixture);
  const acceptedQ = after.receiver.acceptedQ - before.receiver.acceptedQ;
  const sourceDebitQ = before.source.remainingAllowanceQ - after.source.remainingAllowanceQ;
  const outputQ = after.sink.deliveredQ - before.sink.deliveredQ;
  const authorizedDrawQ = after.receiver.authorizedDrawQ - before.receiver.authorizedDrawQ;
  const lossQ = after.receiver.lossQ - before.receiver.lossQ;
  assert.equal(sourceDebitQ, acceptedQ);
  assert.equal(after.source.acceptedAtPortQ - before.source.acceptedAtPortQ, acceptedQ);
  assert.equal(lossQ, c.internalLossQ);
  assert.equal(authorizedDrawQ, mode === 'regulated' ? outputQ + lossQ : 0);
  assert.equal(before.receiver.storedQ + acceptedQ - outputQ - lossQ - after.receiver.storedQ, 0);
  assert.ok(after.receiver.storedQ >= 0 && after.receiver.storedQ <= c.capacityQ);
  assert.ok(after.source.remainingAllowanceQ >= 0);
  assert.equal(after.sink.receiptCount - before.sink.receiptCount, outputQ ? 1 : 0);
  if (outputQ) {
    assert.equal(after.sink.lastReceipt.step, step);
    assert.equal(after.sink.lastReceipt.measuredQ, outputQ);
    assert.equal(after.sink.lastReceipt.beforeQ, before.sink.deliveredQ);
  }
  // Evaluate roundoff independently from the integer transaction equations.
  const residualE = toE(before.receiver.storedQ) + toE(sourceDebitQ)
    - toE(outputQ) - toE(lossQ) - toE(after.receiver.storedQ);
  assertNear(residualE, 0);
  return { step, before, operations, after, openingQ: before.receiver.storedQ, acceptedQ, sourceDebitQ,
    authorizedDrawQ, independentSinkDeltaQ: outputQ, measuredRateEPerTs: toE(outputQ) / c.referenceIntervalTs,
    modeledLossQ: lossQ, closingQ: after.receiver.storedQ, residualE };
}

function transact(fixture, request) {
  const proposal = fixture.prepare(request);
  return proposal.status === 'prepared' ? fixture.settle(proposal.ticket) : proposal;
}

function assertRejection(result, reason) {
  assert.deepEqual(result, { status: 'rejected', reason });
}

function prepare(fixture, request) {
  const result = fixture.prepare(request);
  assert.equal(result.status, 'prepared');
  return result.ticket;
}

function runSchedule(schedule, mode = 'regulated') {
  const fixture = commissionRegulator(spec, mode);
  assert.equal(fixture.readReceiver().storedQ, 0);
  const trace = schedule.offersQ.map((offer, index) => {
    const step = index + 1;
    const rate = schedule.demandsQPerTs[index];
    assert.equal(fixture.beginStep(step), true);
    return measureInterval(fixture, step, meter(fixture), () => ({
      incoming: transact(fixture, fixture.issueIncoming(offer)), draw: transact(fixture, fixture.issueDraw(rate)),
      offeredQ: offer, requestedRateQPerTs: rate
    }), mode);
  });
  assert.deepEqual(trace.map(row => row.independentSinkDeltaQ), mode === 'regulated' ? schedule.sinkQ : schedule.directQ);
  const final = meter(fixture);
  const cumulative = { sourceQ: final.source.acceptedAtPortQ, deliveredQ: final.sink.deliveredQ,
    lossQ: final.receiver.lossQ, closingQ: final.receiver.storedQ, drawQ: final.receiver.authorizedDrawQ };
  assert.equal(cumulative.sourceQ, cumulative.deliveredQ + cumulative.lossQ + cumulative.closingQ);
  assert.equal(cumulative.closingQ, mode === 'regulated' ? schedule.closingQ : 0);
  assertNear(toE(cumulative.sourceQ) - toE(cumulative.deliveredQ) - toE(cumulative.lossQ) - toE(cumulative.closingQ), 0);
  return { trace, cumulative, independentSinkReceipts: fixture.readSink().receipts };
}

for (const name of ['idle','emptyDemand','stored','exactCapacity','partialHeadroom','draw','insufficient','variableDemand']) {
  test(name, () => {
    const frozen = matrix[name];
    const result = runSchedule(frozen);
    if (frozen.finalInput) assertRejection(result.trace.at(-1).operations.incoming, frozen.finalInput);
    if (frozen.drawStatus) assertRejection(result.trace.at(-1).operations.draw, frozen.drawStatus);
    for (const step of frozen.inputRejectionsAt ?? []) {
      const interval = result.trace[step - 1];
      assertRejection(interval.operations.incoming, 'capacity');
      assert.equal(interval.sourceDebitQ, 0);
      assert.equal(interval.acceptedQ, 0);
    }
    measurements[name] = result;
  });
}

test('matchedOutage', () => {
  const frozen = matrix.matchedOutage;
  const regulated = runSchedule(frozen);
  const direct = runSchedule(frozen, 'direct');
  const window = rows => rows.slice(frozen.outageStartInterval - 1, frozen.outageEndInterval);
  const bufferedGap = window(regulated.trace);
  const directGap = window(direct.trace);
  assert.equal(bufferedGap.length, c.interruptionIntervals);
  assert.equal(bufferedGap.length * c.referenceIntervalTs, c.interruptionTs);
  assert.equal(bufferedGap[0].openingQ, 100000);
  assert.equal(bufferedGap.at(-1).closingQ, 0);
  assert.ok(bufferedGap.every(row => row.acceptedQ === 0 && row.independentSinkDeltaQ === 12500));
  assert.ok(directGap.every(row => row.acceptedQ === 0 && row.independentSinkDeltaQ === 0));
  for (const row of bufferedGap) assertNear(row.measuredRateEPerTs, 1);
  assert.deepEqual(regulated.trace.map(row => row.acceptedQ), direct.trace.map(row => row.acceptedQ));
  assert.deepEqual(regulated.trace.map(row => row.operations.requestedRateQPerTs),
    direct.trace.map(row => row.operations.requestedRateQPerTs));
  const outage = { firstInterval: frozen.outageStartInterval, finalInterval: frozen.outageEndInterval,
    durationTs: c.interruptionTs, startingInventoryQ: bufferedGap[0].openingQ, endingInventoryQ: bufferedGap.at(-1).closingQ,
    regulatedMeasuredOutputQ: bufferedGap.reduce((sum, row) => sum + row.independentSinkDeltaQ, 0),
    directMeasuredOutputQ: directGap.reduce((sum, row) => sum + row.independentSinkDeltaQ, 0) };
  assert.equal(outage.regulatedMeasuredOutputQ, 100000);
  assert.equal(outage.directMeasuredOutputQ, 0);
  measurements.matchedOutage = { regulated, direct, outage };
});

test('exhaustion', () => {
  const result = runSchedule(matrix.exhaustion);
  const refused = result.trace.slice(matrix.exhaustion.firstRefusalInterval - 1);
  for (const row of refused) {
    assertRejection(row.operations.draw, 'insufficient-energy');
    assert.equal(row.closingQ, 0);
  }
  measurements.exhaustion = result;
});

test('interruptedInput', () => {
  const fixture = commissionRegulator(spec);
  const frozen = matrix.interruptedInput;
  assert.equal(fixture.beginStep(1), true);
  assert.equal(fixture.readReceiver().storedQ, frozen.entryQ);
  const first = measureInterval(fixture, 1, meter(fixture), () => {
    const ticket = prepare(fixture, fixture.issueIncoming(frozen.offerQ));
    assert.equal(fixture.setInterlock(false), true);
    assert.equal(fixture.setInterlock(true), true);
    const interrupted = fixture.settle(ticket);
    assertRejection(interrupted, 'interrupted');
    const retry = transact(fixture, fixture.issueIncoming(frozen.offerQ));
    assertRejection(retry, 'interrupted');
    return { interrupted, retry };
  });
  assert.equal(first.closingQ, frozen.interruptedClosingQ);
  assert.equal(first.acceptedQ, 0);
  assert.equal(fixture.beginStep(2), true);
  const fresh = measureInterval(fixture, 2, meter(fixture), () => (
    { incoming: transact(fixture, fixture.issueIncoming(frozen.offerQ)) }
  ));
  assert.equal(fresh.closingQ, frozen.recoveryClosingQ);
  measurements.interruptedInput = { trace: [first, fresh] };
});

test('interruptedDraw', () => {
  const fixture = commissionRegulator(spec);
  const frozen = matrix.interruptedDraw;
  assert.equal(fixture.beginStep(1), true);
  assert.equal(fixture.readReceiver().storedQ, frozen.entryQ);
  const first = measureInterval(fixture, 1, meter(fixture), () => {
    const incoming = transact(fixture, fixture.issueIncoming(frozen.offerQ));
    assert.equal(incoming.status, 'settled');
    const ticket = prepare(fixture, fixture.issueDraw(frozen.requestedRateQPerTs));
    assert.equal(fixture.setInterlock(false), true);
    const interrupted = fixture.settle(ticket);
    assertRejection(interrupted, 'interrupted');
    assert.equal(fixture.setInterlock(true), true);
    return { incoming, interrupted };
  });
  assert.equal(first.closingQ, frozen.interruptedClosingQ);
  assert.equal(first.independentSinkDeltaQ, 0);
  assert.equal(fixture.beginStep(2), true);
  const fresh = measureInterval(fixture, 2, meter(fixture), () => (
    { draw: transact(fixture, fixture.issueDraw(frozen.requestedRateQPerTs)) }
  ));
  assert.equal(fresh.independentSinkDeltaQ, 12500);
  assert.equal(fresh.closingQ, frozen.recoveryClosingQ);
  measurements.interruptedDraw = { trace: [first, fresh], independentSinkReceipts: fixture.readSink().receipts };
});

test('duplicates', () => {
  const fixture = commissionRegulator(spec);
  const frozen = matrix.duplicates;
  assert.equal(fixture.beginStep(1), true);
  let inputTicket, drawTicket, inputOffer;
  const first = measureInterval(fixture, 1, meter(fixture), () => {
    inputOffer = fixture.issueIncoming(frozen.offerQ);
    inputTicket = prepare(fixture, inputOffer);
    const invalidClone = fixture.settle({ ...inputTicket });
    assertRejection(invalidClone, 'spent-or-unprepared');
    const incoming = fixture.settle(inputTicket);
    drawTicket = prepare(fixture, fixture.issueDraw(frozen.requestedRateQPerTs));
    const draw = fixture.settle(drawTicket);
    assert.equal(incoming.status, 'settled');
    assert.equal(draw.status, 'settled');
    const duplicates = [fixture.settle(inputTicket), fixture.settle(drawTicket),
      fixture.prepare(inputOffer), fixture.prepare(fixture.issueDraw(frozen.requestedRateQPerTs))];
    duplicates.forEach((row, index) => assertRejection(row, index < 2 ? 'spent-or-unprepared' : 'duplicate-step'));
    return { incoming, draw, invalidClone, duplicates };
  });
  assert.equal(first.closingQ, frozen.closingQ);
  assert.equal(fixture.beginStep(2), true);
  const second = measureInterval(fixture, 2, meter(fixture), () => {
    const stale = [fixture.prepare(inputOffer), fixture.settle(inputTicket), fixture.settle(drawTicket)];
    stale.forEach(row => assertRejection(row, 'stale-scope'));
    return { stale };
  });
  assert.deepEqual(second.after, first.after);
  measurements.duplicates = { trace: [first, second], independentSinkReceipts: fixture.readSink().receipts };
});

test('invalid', () => {
  const fixture = commissionRegulator(spec);
  assertRejection(fixture.prepare(fixture.issueIncoming(25000)), 'stale-scope');
  assert.equal(fixture.beginStep(1, .025), false);
  assert.equal(fixture.beginStep(2), false);
  assert.equal(fixture.beginStep(1), true);
  const first = measureInterval(fixture, 1, meter(fixture), () => {
    const before = meter(fixture);
    const forged = fixture.prepare({ ...fixture.issueIncoming(25000) });
    assertRejection(forged, 'unissued');
    const identity = {};
    for (const key of Object.keys(spec.identity)) {
      identity[key] = fixture.prepare(fixture.issueIncoming(25000, { [key]: 'wrong' }));
      assertRejection(identity[key], 'identity');
    }
    assertRejection(fixture.prepare(fixture.issueDraw(1000000, { sink: 'outside' })), 'identity');
    const rejected = [
      [fixture.prepare(fixture.issueIncoming(25000, { intervalTs: .025 })), 'stale-scope'],
      [fixture.prepare(fixture.issueIncoming(25000, { step: 0 })), 'stale-scope'],
      [fixture.prepare(fixture.issueIncoming(1)), 'input-calibration'],
      [fixture.prepare(fixture.issueDraw(-1)), 'demand-calibration']
    ];
    rejected.forEach(([row, reason]) => assertRejection(row, reason));
    assert.deepEqual(meter(fixture), before);
    return { forged, identity, rejected, positive: transact(fixture, fixture.issueIncoming(25000)) };
  });
  assert.equal(first.acceptedQ, 25000);
  assert.equal(first.closingQ, 25000);
  measurements.invalid = { trace: [first] };
});

test('sinkRefusal', () => {
  const fixture = commissionRegulator(spec);
  const frozen = matrix.sinkRefusal;
  assert.equal(fixture.readSink().deliveredQ, frozen.initialSinkQ);
  assert.equal(fixture.beginStep(1), true);
  const first = measureInterval(fixture, 1, meter(fixture), () => {
    const incoming = transact(fixture, fixture.issueIncoming(frozen.offerQ));
    fixture.allowSink(false);
    const draw = transact(fixture, fixture.issueDraw(frozen.requestedRateQPerTs));
    assertRejection(draw, 'sink-refused');
    return { incoming, draw };
  });
  assert.equal(first.closingQ, frozen.refusedClosingQ);
  assert.equal(first.independentSinkDeltaQ, 0);
  assert.equal(fixture.beginStep(2), true);
  fixture.allowSink(true);
  const second = measureInterval(fixture, 2, meter(fixture), () => (
    { draw: transact(fixture, fixture.issueDraw(frozen.requestedRateQPerTs)) }
  ));
  assert.equal(second.closingQ, frozen.recoveredClosingQ);
  assert.equal(second.independentSinkDeltaQ, 12500);
  measurements.sinkRefusal = { trace: [first, second], independentSinkReceipts: fixture.readSink().receipts };
});

test('lifetimes', () => {
  const fixture = commissionRegulator(spec);
  assert.equal(fixture.beginStep(1), true);
  const first = measureInterval(fixture, 1, meter(fixture), () => {
    const incoming = transact(fixture, fixture.issueIncoming(25000));
    const pending = prepare(fixture, fixture.issueDraw(1000000));
    fixture.retire();
    const retired = fixture.settle(pending);
    assertRejection(retired, 'retired');
    assertRejection(fixture.prepare(fixture.issueIncoming(25000, { mount: 2 })), 'retired');
    assert.equal(fixture.setInterlock(true), false);
    assert.equal(fixture.beginStep(2), false);
    return { incoming, retired };
  });
  assert.equal(first.closingQ, 25000);
  assert.equal(first.independentSinkDeltaQ, 0);
  measurements.lifetimes = { trace: [first] };
});

after(() => {
  if (process.env.BLOB_V15_REGULATOR_RESULTS) {
    const digest = path => createHash('sha256').update(readFileSync(new URL(path, import.meta.url))).digest('hex');
    writeFileSync(process.env.BLOB_V15_REGULATOR_RESULTS, JSON.stringify({
      version: spec.version, fixture: spec.fixture, classification: spec.proof, freezeHash,
      files: { 'lab/regulator.mjs': digest('./regulator.mjs'), 'lab/regulator.test.mjs': digest('./regulator.test.mjs') },
      frozenCases: Object.keys(matrix), measurements
    }, null, 2) + '\n');
  }
});
