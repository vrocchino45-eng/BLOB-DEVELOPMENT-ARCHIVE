import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { readFlowStep } from '../src/interaction/SiltFlowContract.js';
import { buildBoundedSimulationSteps } from '../src/core/BoundedSimulationCatchUp.js';

const H = 0.0125;
const EPS = 1e-10;
const SOURCE = 'w15-v10-catchment-terminal';
const RECEIVER = 'w15-v10-shelf-tissue-terminal';
const CARRIER = 'w15-v10-silt-reference-carrier-u';
const HUB = 'CELL_SIGNAL_CHORUS_NERVE_001';
const SILT = 'CELL_SILT_PRESSURE_ROUTE_001';
const near = (a, b) => assert.ok(Math.abs(a - b) <= EPS, String(a) + ' versus ' + b);

const pi02 = new URL('./testPI02DirectedSiltLaunch.mjs', import.meta.url);
const b5 = new URL('./testB5FlowReserveSettlement.mjs', import.meta.url);
const [pi02Definition] = readFileSync(pi02, 'utf8').split("\ntest('keyboard and standard gamepad launch and retrieve");
const [b5Definition] = readFileSync(b5, 'utf8').split("\ntest('Production registration keeps settlement");
const hook = registerHooks({ load(url, context, next) {
  if (url === pi02.href) return { format: 'module', shortCircuit: true, source: pi02Definition + '\nexport {makeGame};' };
  if (url === b5.href) return { format: 'module', shortCircuit: true, source: b5Definition
    .replace('frame, scene, playerRoot, body, radial, registry, telemetry, ledger, silt, vascular, grave, tick',
      'frame, scene, playerRoot, body, radial, registry, telemetry, ledger, silt, vascular, grave, territory, tick')
    + '\nexport {makeCircuit};' };
  return next(url, context);
} });
let makeGame, makeCircuit;
try {
  ({ makeGame } = await import(pi02.href));
  ({ makeCircuit } = await import(b5.href));
} finally { hook.deregister(); }

function advance(game, dt = H) {
  const plan = buildBoundedSimulationSteps(dt);
  assert.deepEqual(plan.steps, [dt]);
  assert.equal(plan.droppedSeconds, 0);
  game.step(plan.steps[0], 0, plan.substepCount);
}

function setup(t, profile = 'nominal') {
  const game = makeGame(t, { flowExperiment: true });
  const owner = game.route.territoryExpansion;
  assert.ok(game.route.active);
  assert.equal(owner.readNativeEnergyMeters(), null);
  const commissioned = owner.commissionNativeEnergyFixture(profile, game.frame);
  assert.equal(commissioned.status, 'commissioned');
  assert.deepEqual(commissioned.geometry.ports.map(port => port.portId), [SOURCE, RECEIVER]);
  assert.equal(owner.readFlowPatch(game.frame).id, 'silt_porosity_shelf_front');
  advance(game);
  return { game, owner, commissioned };
}

const request = ({ game }, patch = {}) => ({
  ...readFlowStep(game.frame), sourcePortId: SOURCE, receiverPortId: RECEIVER,
  carrier: CARRIER, direction: 'source-to-receiver', seconds: H, ...patch
});
const pending = (fixture, patch) => fixture.owner.prepareNativeEnergyInterval(request(fixture, patch), fixture.game.frame);
const complete = (fixture, offer) => fixture.owner.settleNativeEnergyInterval(offer, fixture.game.frame);
const meter = fixture => fixture.owner.readNativeEnergyMeters();

function assertRejection(fixture, reason, action) {
  const before = meter(fixture);
  assert.deepEqual(action(), { status: 'rejected', reason, debit: 0, acceptedDelivery: 0, loss: 0 });
  assert.deepEqual(meter(fixture), before);
}

function verifyTransfer(fixture) {
  const before = meter(fixture);
  const p = pending(fixture);
  assert.equal(p.status, 'prepared', JSON.stringify(p));
  assert.deepEqual(meter(fixture), before);
  const result = complete(fixture, p.offer);
  assert.equal(result.status, 'settled', JSON.stringify(result));
  const after = meter(fixture);
  assert.deepEqual([result.before, result.after], [before, after]);
  near(result.requestedTransfer, 0.075);
  near(result.rate, 2);
  near(result.seconds, H);
  near(before.source.coordinate - after.source.coordinate, 0.025);
  near(after.receiver.coordinateAccepted - before.receiver.coordinateAccepted, 0.025);
  near(before.source.energy - after.source.energy, 0.075);
  near(after.receiver.energyAccepted - before.receiver.energyAccepted, 0.025);
  near(after.cumulativeLoss - before.cumulativeLoss, 0.05);
  near(result.bulkLoss, 0.0375);
  near(result.interfaceLoss, 0.0125);
  near(result.debit, result.acceptedDelivery + result.loss);
  near(result.conservationResidual, 0);
  assert.equal(after.settlements, before.settlements + 1);
  return result;
}

test('B01 mounted tissue terminals settle an independently accounted closed path', t => {
  const f = setup(t);
  const materialBefore = f.game.route.materialIdentity.snapshot();
  const receiptsBefore = f.game.ledger.snapshot({ withRecords: true });
  const r = verifyTransfer(f);
  assert.deepEqual(r.geometry.ports.map(port => port.center), [[2.65, -0.9, -10.45], [-2.45, -0.72, -5.8]]);
  for (const port of r.geometry.ports) {
    assert.ok(port.gap <= 1e-8 && port.facing >= 0.995);
    near(new Vector3().fromArray(port.pathEndpoint).distanceTo(new Vector3().fromArray(port.center)), 0);
  }
  const ids = [r.settlementId];
  const traces = [r];
  for (let i = 0; i < 3; i++) {
    advance(f.game);
    const trace = verifyTransfer(f);
    ids.push(trace.settlementId);
    traces.push(trace);
  }
  assert.equal(new Set(ids).size, 4);
  const final = meter(f);
  near(final.source.energy, 0);
  near(final.receiver.energyAccepted, 0.1);
  near(final.cumulativeLoss, 0.2);
  advance(f.game);
  assertRejection(f, 'source-budget', () => pending(f));
  assert.ok(f.game.route.active);
  assert.equal(materialBefore.totalMass, 8);
  assert.deepEqual(f.game.route.materialIdentity.snapshot(), materialBefore);
  assert.deepEqual(f.game.ledger.snapshot({ withRecords: true }), receiptsBefore);
  t.diagnostic('ENERGY-SETTLEMENT ' + JSON.stringify({ commissioned: f.commissioned, traces, final }));
});

test('B02 direction, port order and incorrect native interval fail closed', t => {
  const f = setup(t);
  assertRejection(f, 'invalid-direction', () => pending(f, { direction: 'receiver-to-source' }));
  assertRejection(f, 'incompatible-ports', () => pending(f, { sourcePortId: RECEIVER, receiverPortId: SOURCE }));
  assertRejection(f, 'invalid-interval', () => pending(f, { seconds: 0.025 }));
  advance(f.game, 0.025);
  assertRejection(f, 'invalid-interval', () => pending(f));
});

test('B03 identity, carrier mismatch and a physically displaced terminal reject', t => {
  const f = setup(t);
  assertRejection(f, 'incompatible-ports', () => pending(f, { sourcePortId: 'unknown-material' }));
  assertRejection(f, 'incompatible-ports', () => pending(f, { receiverPortId: 'silt_porosity_shelf_front' }));
  assertRejection(f, 'incompatible-ports', () => pending(f, { carrier: 'uncommissioned-carrier' }));
  const site = f.owner.sites.find(s => s.id === 'silt_catchment_bowl');
  site.group.position.add(new Vector3(0.01, 0, 0));
  assertRejection(f, 'open-contact', () => pending(f));
});

test('B04 insufficient source energy has no partial debit or receiver change', t => {
  const f = setup(t, 'source-limited');
  assertRejection(f, 'source-budget', () => pending(f));
  assert.equal(meter(f).source.energy, 0.06);
  assert.equal(meter(f).receiver.energyAllowance, 0.1);
});

test('B05 insufficient receiver allowance has no source debit, acceptance or loss', t => {
  const f = setup(t, 'receiver-limited');
  assertRejection(f, 'receiver-allowance', () => pending(f));
  assert.equal(meter(f).source.energy, 0.3);
  assert.equal(meter(f).receiver.energyAllowance, 0.02);
});

test('B06 open interlock interrupts prepared transfer and requires a new native interval', t => {
  const f = setup(t);
  const prepared = pending(f);
  assert.equal(prepared.status, 'prepared');
  assert.equal(f.owner.setNativeEnergyInterlock(false, f.game.frame), true);
  assertRejection(f, 'interrupted', () => complete(f, prepared.offer));
  advance(f.game);
  assertRejection(f, 'interrupted', () => pending(f));
  assert.equal(f.owner.setNativeEnergyInterlock(true, f.game.frame), true);
  assertRejection(f, 'duplicate-or-stale-step', () => pending(f));
  advance(f.game);
  assert.equal(verifyTransfer(f).after.settlements, 1);
});

test('B07 host, cell, frame, mount and stale offer reject across remount', t => {
  const f = setup(t);
  for (const changed of [{ hostId: 'other-host' }, { cellId: HUB }, { frame: f.game.frame.frame - 1 },
    { substep: 1 }, { mountSequence: f.game.frame.firstSliceRuntimeMount.mountSequence + 1 }]) {
    assertRejection(f, 'stale-identity', () => pending(f, changed));
  }
  const prepared = pending(f);
  assert.equal(prepared.status, 'prepared');
  f.game.mount(HUB);
  advance(f.game);
  assertRejection(f, 'interrupted', () => complete(f, prepared.offer));
  f.game.mount(SILT);
  advance(f.game);
  assertRejection(f, 'stale-identity', () => pending(f));
  assertRejection(f, 'commissioning-ineligible', () => f.owner.commissionNativeEnergyFixture('nominal', f.game.frame));
});

test('B08 duplicate prepare, forged copy, repeated settlement and reopen cannot double credit', t => {
  const f = setup(t);
  const p = pending(f);
  assert.equal(p.status, 'prepared');
  assertRejection(f, 'duplicate-or-stale-step', () => pending(f));
  assertRejection(f, 'duplicate-or-unknown-offer', () => complete(f, { ...p.offer }));
  assert.equal(complete(f, p.offer).status, 'settled');
  assertRejection(f, 'duplicate-or-unknown-offer', () => complete(f, p.offer));
  assertRejection(f, 'commissioning-ineligible', () => f.owner.commissionNativeEnergyFixture('nominal', f.game.frame));
  assert.equal(meter(f).settlements, 1);
});

test('B09 geometry and world-context changes veto an already prepared offer atomically', t => {
  const f = setup(t);
  const p = pending(f);
  assert.equal(p.status, 'prepared');
  const site = f.owner.sites.find(s => s.id === 'silt_porosity_shelf');
  site.group.position.z -= 0.01;
  assertRejection(f, 'open-contact', () => complete(f, p.offer));
  site.group.position.z += 0.01;
  advance(f.game);
  const q = pending(f);
  assert.equal(q.status, 'prepared');
  f.game.frame.statusPage = { open: true };
  assertRejection(f, 'interrupted', () => complete(f, q.offer));
  f.game.frame.statusPage.open = false;
  advance(f.game);
  assert.equal(verifyTransfer(f).after.settlements, 1);
});

test('B10 physical settlement leaves actual F1 delivery, imprint and physiological reserve matched', () => {
  function trial(commission) {
    const circuit = makeCircuit();
    const owner = circuit.territory();
    circuit.firstDelivery();
    if (commission) assert.equal(owner.commissionNativeEnergyFixture('nominal', circuit.frame).status, 'commissioned');
    const samples = [];
    for (let i = 0; i < 4; i++) {
      const [sample] = circuit.tick(0.44, { step: H });
      assert.ok(sample.flow.result?.acceptedCurrent01 > 0);
      if (commission) verifyTransfer({ owner, game: { frame: circuit.frame } });
      const { acceptedCurrent01, pressure01, resistance01 } = sample.flow.result;
      samples.push({ acceptedCurrent01, pressure01, resistance01, imprint: circuit.imprint,
        reserve: circuit.radial.reserve01, debit: sample.receipt.actualDebit,
        chemistry: structuredClone(circuit.frame.chemObjectState), receipts: circuit.ledger.snapshot() });
    }
    return samples;
  }
  assert.deepEqual(trial(true), trial(false));
});
test('B11 equal potential has matched live contact and no physical settlement', t => {
  const nominal = setup(t);
  const reference = verifyTransfer(nominal);
  const equal = setup(t, 'equal-potential');
  assert.deepEqual(equal.commissioned.geometry, nominal.commissioned.geometry);
  const before = meter(equal);
  assert.deepEqual(before, reference.before);
  const traces = [];
  for (let i = 0; i < 4; i++) {
    const row = pending(equal);
    assert.deepEqual([row.status, row.reason], ['rejected', 'equal-potential']);
    assert.deepEqual([row.sourcePotential, row.receiverPotential, row.drive, row.totalResistance], [1, 1, 0, 1]);
    assert.deepEqual([row.seconds, row.rate, row.requestedTransfer, row.debit, row.acceptedDelivery, row.loss],
      [H, 0, 0, 0, 0, 0]);
    assert.deepEqual(row.geometry, reference.geometry);
    assert.deepEqual(meter(equal), before);
    assertRejection(equal, 'duplicate-or-stale-step', () => pending(equal));
    traces.push({ ...row, before, after: meter(equal) });
    advance(equal.game);
  }
  assertRejection(equal, 'duplicate-or-unknown-offer', () => complete(equal, {}));
  t.diagnostic('EQUAL-POTENTIAL ' + JSON.stringify({ reference, traces }));
});

test('B12 varied resistance changes only the bulk parameter and balances both meters', t => {
  const nominal = setup(t);
  const reference = [];
  for (let i = 0; i < 4; i++) {
    reference.push(verifyTransfer(nominal));
    advance(nominal.game);
  }
  const varied = setup(t, 'varied-resistance');
  assert.deepEqual(varied.commissioned.geometry, nominal.commissioned.geometry);
  assert.deepEqual(meter(varied), reference[0].before);
  const traces = [];
  for (const nominalStep of reference) {
    const before = meter(varied);
    const prepared = pending(varied);
    assert.equal(prepared.status, 'prepared');
    assert.deepEqual(meter(varied), before);
    const row = complete(varied, prepared.offer);
    assert.equal(row.status, 'settled');
    assert.deepEqual(row.geometry, nominalStep.geometry);
    assert.deepEqual([row.frame, row.substep, row.seconds, row.drive, row.interfaceResistance],
      [nominalStep.frame, nominalStep.substep, H, 2, 0.25]);
    assert.deepEqual([row.bulkResistance, row.totalResistance], [1.75, 2]);
    assert.deepEqual([nominalStep.bulkResistance, nominalStep.totalResistance], [0.75, 1]);
    near(row.rate, 1);
    near(row.coordinate, 0.0125);
    near(row.requestedTransfer, 0.0375);
    near(before.source.energy - row.after.source.energy, 0.0375);
    near(row.after.receiver.energyAccepted - before.receiver.energyAccepted, 0.0125);
    near(row.after.cumulativeLoss - before.cumulativeLoss, 0.025);
    near(row.bulkLoss, 0.021875);
    near(row.interfaceLoss, 0.003125);
    near(row.conservationResidual, 0);
    assert.deepEqual(row.after, meter(varied));
    traces.push(row);
    advance(varied.game);
  }
  assert.equal(new Set(traces.map(x => x.settlementId)).size, 4);
  t.diagnostic('VARIED-RESISTANCE ' + JSON.stringify({ reference, traces, final: meter(varied) }));
});

test('B13 an interrupted varied-resistance offer cannot be replayed', t => {
  const f = setup(t, 'varied-resistance');
  const prepared = pending(f);
  assert.equal(prepared.status, 'prepared');
  assert.equal(f.owner.setNativeEnergyInterlock(false, f.game.frame), true);
  assertRejection(f, 'interrupted', () => complete(f, prepared.offer));
  assert.equal(f.owner.setNativeEnergyInterlock(true, f.game.frame), true);
  assertRejection(f, 'duplicate-or-stale-step', () => pending(f));
  advance(f.game);
  near(complete(f, pending(f).offer).acceptedDelivery, 0.0125);
  assertRejection(f, 'duplicate-or-unknown-offer', () => complete(f, prepared.offer));
});
