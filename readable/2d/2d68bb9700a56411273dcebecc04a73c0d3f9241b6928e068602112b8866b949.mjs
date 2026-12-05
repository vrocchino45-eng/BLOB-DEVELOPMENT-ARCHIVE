import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { OfflineAccounting, specification, specSHA256 } from './offline-accounting.mjs';

const baseline = 'a25efe0a28976b8d3709da36352349a00916f0a0';
const cases = [];
const record = (event, phase, accounting) => event.events.push({ ...phase, snapshot: accounting.snapshot() });

function request(accounting, operation, { sequenceLabel, alterations, source: sourceOverride, receivers, forged } = {}) {
  const canonical = accounting.command(operation, sequenceLabel);
  const command = { ...canonical, ...alterations };
  const source = accounting.attestSource(canonical.sourceRole, canonical.id, sourceOverride);
  const recipients = canonical.receiverRole.map((role, i) => accounting.attestRecipient(role, canonical.id, receivers?.[i]));
  return { command, source: forged === 'source' ? structuredClone(source) : source,
    recipients: forged === 'recipient' ? recipients.map(witness => structuredClone(witness)) : recipients };
}

const prepare = (accounting, { command, source, recipients }) => accounting.prepare(command, source, recipients);

function attempt(accounting, specimen) {
  const result = prepare(accounting, specimen);
  return result.outcome === 'prepared' ? accounting.settle(result.token) : result;
}

function snapshotInvariant(snapshot) {
  assert.deepEqual(snapshot.residual, { constituents: [0, 0], permits: 0 });
  const located = Object.values(snapshot.inventory).flat();
  const live = Object.values(snapshot.records).filter(packet => !packet.retired);
  const liveIds = live.map(packet => packet.id);
  assert.deepEqual([...located].sort(), liveIds.sort());
  assert.equal(new Set(located).size, located.length);
  assert.ok(Object.entries(snapshot.inventory).every(([role, ids]) => ids.every(id => snapshot.records[id].owner === role)));
}

function committed(event, accounting, operation, options) {
  const before = accounting.snapshot();
  const result = attempt(accounting, request(accounting, operation, options));
  const after = accounting.snapshot();
  assert.equal(result.outcome, 'committed', JSON.stringify(result));
  assert.equal(after.receipts.length, before.receipts.length + 1);
  assert.equal(result.receipt.transaction, after.receipts.length);
  const changed = Object.values(before.records).filter(record => !record.retired &&
    record.version !== after.records[record.id].version);
  assert.equal(changed.length, 1);
  assert.equal(after.records[changed[0].id].version, changed[0].version + 1);
  assert.equal(after.permits.spent - before.permits.spent, result.receipt.permitCost);
  snapshotInvariant(after);
  record(event, { phase: operation, result }, accounting);
  return result.receipt;
}

function unchanged(event, accounting, phase, expected, operation, resultCheck = () => {}) {
  const before = accounting.snapshot();
  const actual = operation();
  const after = accounting.snapshot();
  assert.equal(actual.outcome, expected.outcome, JSON.stringify(actual));
  if (expected.reason) assert.equal(actual.reason, expected.reason);
  resultCheck(actual);
  assert.deepEqual(after, before);
  snapshotInvariant(after);
  record(event, { phase, result: actual, unchanged: true }, accounting);
}

function setup(id, campaign, trace, options) {
  const accounting = new OfflineAccounting(campaign, options);
  const event = { id, campaign, events: [] };
  cases.push(event);
  record(event, { phase: 'initial' }, accounting);
  for (const operation of trace) committed(event, accounting, operation);
  return { accounting, event };
}

for (const scenario of specification.positiveCases) {
  test(scenario.id, () => {
    const { accounting, event } = setup(scenario.id, scenario.campaign, scenario.trace);
    const final = accounting.snapshot();
    const records = Object.values(final.records);
    assert.deepEqual(
      Object.fromEntries(records.filter(record => !record.retired).map(record => [record.id, record.owner])),
      scenario.finalOwners,
    );
    assert.deepEqual(records.filter(record => record.retired).map(record => record.id), scenario.retired);
    assert.equal(final.receipts.length, scenario.commits);
    assert.equal(final.receipts.length, scenario.receiptCount);
    assert.equal(final.permits.available, scenario.permitAvailable);
    assert.equal(final.permits.spent, scenario.permitSpent);
    for (const field of scenario.unchanged ?? []) {
      assert.deepEqual(final.records.feed[field], specification.initialPerCampaign.feed[field]);
    }
    if (scenario.id === 'normal-refine') {
      const { feed, product, residue, recovered, remainder } = final.records;
      assert.deepEqual({ product: product.vector, residue: residue.vector, recovered: recovered.vector, remainder: remainder.vector },
        { product: [6, 2], residue: [2, 2], recovered: [1, 1], remainder: [1, 1] });
      assert.deepEqual([product, residue, recovered, remainder].map(({ parent, parentGeneration }) => [parent, parentGeneration]),
        [[feed.id, 4], [feed.id, 4], [residue.id, 0], [residue.id, 0]]);
      assert.equal(product.creationKey, residue.creationKey);
      assert.equal(recovered.creationKey, remainder.creationKey);
      assert.notEqual(product.creationKey, recovered.creationKey);
      assert.equal(remainder.owner, 'quarantine');
    }
    event.verdict = 'PASS';
  });
}

const fail = reason => ({ outcome: 'rejected', reason });
const replay = { outcome: 'replayed' };
const rejected = ({ accounting, event }, op, reason, overrides) =>
  unchanged(event, accounting, op, fail(reason), () => attempt(accounting, request(accounting, op, overrides)));

const negatives = {
  'initial-refusal'({ run, op }) {
    rejected(run('capacity', { capacities: { 'nursery-inlet': 11 } }), op, 'capacity:nursery-inlet');
    rejected(run('refusal'), op, 'recipient-refusal', { receivers: [{ accepted: false }] });
  },
  'scope-mismatch'({ run, op }) {
    const { accounting, event } = run();
    for (const [tag, stamp] of Object.entries({ host: { host: 'foreign-host' }, cell: { cell: 'foreign-cell' }, epoch: { mountEpoch: 0 } })) {
      unchanged(event, accounting, 'source-' + tag, fail('source-scope'),
        () => attempt(accounting, request(accounting, op, { source: stamp })));
      unchanged(event, accounting, 'recipient-' + tag, fail('recipient-scope'),
        () => attempt(accounting, request(accounting, op, { receivers: [stamp] })));
    }
  },
  'stale-owner-or-generation'({ run, op }) {
    const target = run();
    rejected(target, op, 'subject-generation', { alterations: { generation: 3 } });
    rejected(target, op, 'source-version', { source: { version: 0 } });
    rejected(target, op, 'source-version', { source: { owner: 'source' } });
    rejected(target, op, 'recipient-version', { receivers: [{ generation: 3 }, {}] });
  },
  'unsupported-intent'({ run, op }) {
    const target = run();
    const invalid = target.accounting.command(op).split;
    invalid[0].vector = [6, 1];
    rejected(target, op, 'nonconserving-split', { alterations: { split: invalid } });
    rejected(target, op, 'source-refusal', { source: { accepted: false } });
    rejected(target, op, 'source-authority', { forged: 'source' });
  },
  'insufficient-budget'({ run, op }) {
    const target = run(null, { permits: 2 });
    rejected(target, op, 'insufficient-permits');
    assert.equal(target.accounting.snapshot().permits.available, 2);
  },
  'split-output-capacity'({ run, op }) {
    const target = run(null, { capacities: { 'residue-trap': 3 } });
    rejected(target, op, 'capacity:residue-trap');
    const state = target.accounting.snapshot();
    assert.deepEqual(Object.keys(state.records), ['feed']);
    assert.equal(state.permits.available, 4);
  },
  'exclusive-branch'({ run, op }) { rejected(run(), op, 'retired-parent'); },
  'out-of-order'({ run, op }) { rejected(run(), op, 'current-custodian'); },
  'wrong-destination'({ run, op }) {
    const target = run();
    rejected(target, op, 'incorrect-endpoint', { alterations: { receiverRole: ['recovery'] } });
    rejected(target, op, 'recipient-authority', { forged: 'recipient' });
    const { accounting, event } = target;
    const correct = request(accounting, op);
    const unrelated = accounting.attestRecipient('recovery', correct.command.id, {
      role: 'silt-intake', cell: 'fixture-cell:silt-intake',
    });
    unchanged(event, accounting, 'unrelated issuer copies recipient role', fail('recipient-authority'),
      () => attempt(accounting, { ...correct, recipients: [unrelated] }));
  },
  'handoff-capacity'({ run, op }) {
    rejected(run(null, { capacities: { 'silt-intake': 7 } }), op, 'capacity:silt-intake');
  },
  'recovery-output-capacity'({ run, op }) {
    const target = run(null, { capacities: { quarantine: 1 } });
    rejected(target, op, 'capacity:quarantine');
    const state = target.accounting.snapshot();
    assert.deepEqual(state.records.residue.vector, [2, 2]);
    assert.equal(state.records.residue.owner, 'residue-trap');
    assert.equal(state.permits.available, 1);
  },
  'interrupt-before-commit'({ run, op }) {
    const { accounting, event } = run();
    const before = accounting.snapshot();
    const prepared = prepare(accounting, request(accounting, op));
    assert.equal(prepared.outcome, 'prepared');
    assert.deepEqual(accounting.snapshot(), before);
    unchanged(event, accounting, 'interrupt', fail('interrupted-before-commit'), () => accounting.interrupt(prepared.token));
    unchanged(event, accounting, 'late-settlement', fail('unknown-or-retired-prepare'), () => accounting.settle(prepared.token));
    assert.equal(accounting.snapshot().permits.available, 4);
  },
  'interruption-after-split'({ run, op }) { rejected(run(), op, 'retired-parent'); },
  'acknowledgement-lost'({ run, op }) {
    const { accounting, event } = run();
    const committedReceipt = accounting.snapshot().receipts.at(-1);
    unchanged(event, accounting, 'fresh retry', replay, () => attempt(accounting, request(accounting, op)),
      result => assert.deepEqual(result.receipt, committedReceipt));
  },
  'logical-key-collision'({ run, op }) {
    const target = run();
    rejected(target, op, 'logical-key-collision', { alterations: { receiverRole: ['recovery'] } });
    rejected(target, op, 'logical-key-collision', { alterations: { declaredVector: [5, 2] } });
  },
  'duplicate-across-renewed-mount'({ run, op }) {
    const { accounting, event } = run();
    const prior = accounting.snapshot().receipts.at(-1);
    const old = request(accounting, op);
    accounting.remount('silt-intake');
    unchanged(event, accounting, 'stale recipient epoch', fail('recipient-scope'), () => attempt(accounting, old));
    unchanged(event, accounting, 'fresh recipient epoch', replay, () => attempt(accounting, request(accounting, op)),
      result => assert.deepEqual(result.receipt, prior));
  },
  'competing-same-version'({ run, op }) {
    const { accounting, event } = run();
    const before = accounting.snapshot();
    const first = prepare(accounting, request(accounting, op));
    const second = prepare(accounting, request(accounting, op, { sequenceLabel: 'competing' }));
    assert.equal(first.outcome, 'prepared');
    assert.equal(second.outcome, 'prepared');
    assert.deepEqual(accounting.snapshot(), before);
    const winner = accounting.settle(first.token);
    assert.equal(winner.outcome, 'committed');
    assert.equal(accounting.snapshot().receipts.length, before.receipts.length + 1);
    assert.equal(accounting.snapshot().records.product.owner, 'silt-intake');
    assert.equal(accounting.snapshot().records.product.version, before.records.product.version + 1);
    snapshotInvariant(accounting.snapshot());
    record(event, { phase: 'first settlement', result: winner }, accounting);
    unchanged(event, accounting, 'losing settlement', fail('source-version'), () => accounting.settle(second.token));
  },
};

assert.deepEqual(Object.keys(negatives).sort(), specification.negativeCases.map(scenario => scenario.id).sort());
for (const scenario of specification.negativeCases) {
  test(scenario.id, () => {
    const runs = [];
    const run = (variant, options) => {
      const target = setup(variant ? scenario.id + '/' + variant : scenario.id, 'R', scenario.after, options);
      runs.push(target.event);
      return target;
    };
    negatives[scenario.id]({ run, op: scenario.attempt });
    for (const event of runs) event.verdict = 'PASS';
  });
}

test('prepared handoff expires at remount without credit', () => {
  const { accounting, event } = setup('prepared-handoff-remount', 'R', ['admit', 'refine', 'dispatch']);
  const before = accounting.snapshot();
  const prepared = prepare(accounting, request(accounting, 'deliver-R'));
  assert.equal(prepared.outcome, 'prepared');
  assert.deepEqual(accounting.snapshot(), before);
  accounting.remount('silt-intake');
  unchanged(event, accounting, 'settlement after remount', fail('recipient-scope'), () => accounting.settle(prepared.token));
  committed(event, accounting, 'deliver-R');
  event.verdict = 'PASS';
});

test('split children are deterministic and independent of unrelated fixture resets', () => {
  const first = setup('deterministic-children', 'R', specification.positiveCases[0].trace);
  const other = new OfflineAccounting('R');
  for (const op of specification.positiveCases[0].trace) {
    assert.equal(attempt(other, request(other, op)).outcome, 'committed');
  }
  assert.deepEqual(other.snapshot(), first.accounting.snapshot());
  first.event.verdict = 'PASS';
});

test('quarantine does not authorize re-entry to Silt', () => {
  const { accounting, event } = setup('quarantine-reentry', 'R', specification.positiveCases[0].trace);
  const remainder = accounting.snapshot().records.remainder;
  const command = accounting.command('deliver-R', 'quarantine-reentry', {
    id: remainder.id, generation: remainder.generation, declaredVector: remainder.vector,
  });
  const witness = {
    command,
    source: accounting.attestSource('hub-staging', remainder.id),
    recipients: [accounting.attestRecipient('silt-intake', remainder.id)],
  };
  unchanged(event, accounting, 'quarantine re-entry', fail('current-custodian'), () => attempt(accounting, witness));
  assert.equal(accounting.snapshot().records.remainder.owner, 'quarantine');
  event.verdict = 'PASS';
});
after(() => {
  const out = process.env.BLOB_B03_ACCOUNTING_EVIDENCE;
  if (out) writeFileSync(out, JSON.stringify({
    workOrder: 'B03', publishedBaseline: baseline, specSHA256,
    authorities: specification.authority, specifiedPositiveCases: specification.positiveCases.length,
    specifiedNegativeCases: specification.negativeCases.length, executed: cases,
  }, null, 2) + '\n');
});
