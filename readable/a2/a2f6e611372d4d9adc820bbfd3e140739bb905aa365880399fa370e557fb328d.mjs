import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { Vector3 } from 'three';

import { buildBoundedSimulationSteps } from '../src/core/BoundedSimulationCatchUp.js';

const H = 0.0125;
const V7_INTERVAL = 0.025;
const WINDOW_INTERVALS = 4;
const EPS = 1e-10;
const UNIT = 'silt-grain-01';
const RECEIVER = 'SILT_ENTRY_SEDIMENT_SHELF_D11B';
const vector = a => new Vector3().fromArray(a);
const magnitude = a => Math.hypot(...a);
const near = (actual, expected, tolerance = EPS) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} versus ${expected}`);
};

// Reuse PI03's mounted PI02 input fixture, adding only the constructor option.
// The pinned tests, authored boundary and production owner order are unchanged.
const fixture = new URL('./testPI02DirectedSiltLaunch.mjs', import.meta.url);
const [definition] = readFileSync(fixture, 'utf8').split("\ntest('keyboard and standard gamepad launch and retrieve");
const source = definition
  .replace('padMode = false, flowExperiment = false', 'padMode = false, flowExperiment = false, normalSupportExperiment = null, normalSupportStepSeconds = undefined')
  .replace('flowExperiment, recipeDataSystem:', 'flowExperiment, normalSupportExperiment, normalSupportStepSeconds, recipeDataSystem:')
  + '\nexport {prepare,commit,releasePulse,grainMesh,receipts,acquire,tap};';
assert.notEqual(source, definition + '\nexport {prepare,commit,releasePulse,grainMesh,receipts,acquire,tap};');
const hook = registerHooks({ load(url, ctx, next) {
  return url === fixture.href ? { format: 'module', shortCircuit: true, source } : next(url, ctx);
} });
let rig;
try { rig = await import(fixture.href); } finally { hook.deregister(); }

function mountScenario(t, mode = 'supported', awaitIngress = true, interval = H) {
  const { game, unit } = rig.prepare(t, { padMode: true, flowExperiment: true,
    normalSupportExperiment: mode, normalSupportStepSeconds: interval });
  const { route } = game;
  assert.equal(route.normalSupportExperiment.mode, mode);
  assert.deepEqual([unit.id, unit.generation], [UNIT, 0]);

  // Exact mounted PI03 Shelf approach, launch, and input release.
  rig.tap(game, 'interact');
  assert.equal(route.siltGrip.heldId, null);
  const offset = new Vector3(0.30, 0, 0.69);
  for (let i = 0; i < 35 && route.siltGrip.heldId !== unit.id; i++) {
    const grain = rig.grainMesh(game, unit).position;
    game.playerRoot.position.copy(route.root.localToWorld(grain.clone().sub(offset)));
    game.aimAt(grain.toArray());
    game.step();
    if (game.frame.siltMaterialAim.candidateId === unit.id) rig.tap(game, 'interact');
  }
  assert.equal(route.siltGrip.heldId, UNIT);
  const shelf = route.territoryExpansion.readFlowPatch(game.frame);
  game.playerRoot.position.copy(route.root.localToWorld(new Vector3(-1.10, -0.75, -2.30)));
  game.aimAt(route.root.worldToLocal(shelf.center.clone()).toArray());
  game.steps(24);
  assert.equal(game.frame.targeting.targetId, 'silt_porosity_shelf');
  game.pulse(true);
  game.steps(48);
  const launch = rig.commit(game);
  assert.equal(launch.intendedTargetId, 'silt_porosity_shelf');
  assert.equal(launch.actualRecipientId, null);
  rig.releasePulse(game);
  const hits = () => route.siltTrajectory.snapshot().freeMaterialContacts ?? [];
  if (awaitIngress) {
    for (let i = 0; i < 100 && !hits().length; i++) game.step();
    assert.equal(hits().length, 1);
    const [hit] = hits();
    assert.deepEqual([launch.frame, hit.frame, hit.substep, hit.microstep, hit.receiverId, hit.unitId, hit.generation],
      [252, 265, 0, 0, RECEIVER, UNIT, 0]);
    near(hit.inwardSpeedRemoved, 0.9430031034975261);
    assert.equal(hit.response, 'accepted-stop-inward');
  } else {
    assert.equal(hits().length, 0);
  }
  assert.equal(route.materialIdentity.totalMass(), 8);
  assert.equal(route.materialIdentity.get(UNIT).owner, 'environment');
  return { game, unit, route, hits, launch, interval };
}

function scopeRequest({ game, route }, force = -4, changes = {}) {
  const { frame } = game;
  const { center, radii } = route.freeMaterialSurface;
  const { position } = route.siltTrajectory.get(UNIT);
  const normal = vector(position.map((point, i) => (point - center[i]) / radii[i] ** 2)).normalize().toArray();
  return { hostId: frame.activeHostId, cellId: frame.activeCellId, mountCount: route.mountCount,
    mountSequence: frame.firstSliceRuntimeMount.mountSequence, frame: frame.frame + 1, substep: 0,
    unitId: UNIT, generation: 0, receiverId: RECEIVER,
    releaseSequence: route.siltTrajectory.free.get(UNIT).freeContact.releaseSequence,
    force, normal, ...changes };
}

function exercise(scenario, request) {
  assert.equal(scenario.route.requestNormalSupportInterval(request), true);
  const plan = buildBoundedSimulationSteps(scenario.interval);
  assert.deepEqual(plan.steps, [scenario.interval]);
  assert.equal(plan.droppedSeconds, 0);
  scenario.game.step(plan.steps[0], 0, plan.substepCount);
  assert.equal(scenario.game.frame.runtimeSimulationSubstepSeconds, scenario.interval);
  return scenario.route.normalSupportExperiment.result;
}

function verify(scenario, result, signedLoad) {
  assert.equal(result.reason, 'settled', JSON.stringify(result));
  const { settlement: s } = result;
  const { route } = scenario;
  const { center, radii } = route.freeMaterialSurface;
  assert.equal(s.seconds, scenario.interval);
  assert.deepEqual([s.substep, s.microstep], [0, 0]);
  near(vector(s.appliedImpulse).distanceTo(vector(s.appliedForce).multiplyScalar(s.seconds)), 0);
  assert.equal(s.mass, 1);
  assert.equal(s.ingressId, scenario.hits()[0].deduplicationId);
  near(vector(s.appliedForce).dot(vector(s.normal)), signedLoad);
  assert.deepEqual(route.siltTrajectory.get(UNIT), { position: s.endPosition, velocity: s.outgoingVelocity });
  near(vector(s.endPosition).sub(vector(s.startPosition)).distanceTo(vector(s.displacement)), 0);
  near(vector(s.outgoingVelocity).sub(vector(s.velocityBefore)).multiplyScalar(s.mass)
    .distanceTo(vector(s.nativeImpulse).add(vector(s.appliedImpulse)).add(vector(s.reactionImpulse))), 0);
  near(magnitude(s.momentumResidual), 0);
  near(vector(s.reactionImpulse).distanceTo(vector(s.outgoingVelocity).sub(vector(s.trialVelocity)).multiplyScalar(s.mass)), 0);
  near(vector(s.reactionForce).multiplyScalar(s.seconds).distanceTo(vector(s.reactionImpulse)), 0);
  const level = s.endPosition.reduce((sum, value, i) => sum + ((value - center[i]) / radii[i]) ** 2, 0);
  near(level, s.endLevel);
  const endNormal = vector(s.endPosition.map((point, i) => (point - center[i]) / radii[i] ** 2)).normalize();
  const sweepCosine = vector(s.normal).dot(endNormal);
  if (s.mode === 'supported') {
    assert.ok(level >= 1 - 1e-9);
    assert.ok(sweepCosine >= 0.995, `normal sweep cosine ${sweepCosine}`);
  }
  near(vector(s.reactionImpulse).cross(vector(s.normal)).length(), 0);
  if (magnitude(s.reactionImpulse) > EPS) near(level, 1, 1e-9);
  near(s.appliedWork, vector(s.appliedForce).dot(vector(s.displacement)));
  assert.deepEqual(s.boundaryDisplacement, [0, 0, 0]);
  near(s.supportWork, 0);
  near(s.kineticChange, s.nativeMidpointWork + s.appliedWork + s.supportWork + s.discreteWorkAdjustment);
  near(s.workResidual, 0);
  assert.ok(Math.abs(s.rawWorkDifference) <= 0.015);
  return { ...s, sweepCosine };
}

function auditCumulative(steps) {
  const first = steps[0];
  const last = steps.at(-1);
  const sumVector = key => steps.reduce((total, step) => total.add(vector(step[key])), new Vector3());
  const sum = key => steps.reduce((total, step) => total + step[key], 0);
  const impulse = sumVector('nativeImpulse').add(sumVector('appliedImpulse')).add(sumVector('reactionImpulse'));
  const deltaP = vector(last.outgoingVelocity).sub(vector(first.velocityBefore)).multiplyScalar(first.mass);
  const deltaX = vector(last.endPosition).sub(vector(first.startPosition));
  const deltaK = first.mass / 2 * (vector(last.outgoingVelocity).lengthSq() - vector(first.velocityBefore).lengthSq());
  const workResidual = deltaK - sum('nativeMidpointWork') - sum('appliedWork') - sum('supportWork') - sum('discreteWorkAdjustment');
  near(deltaP.distanceTo(impulse), 0);
  near(deltaX.distanceTo(sumVector('displacement')), 0);
  near(deltaK, sum('kineticChange'));
  near(workResidual, 0);
  return { seconds: sum('seconds'), momentumChange: deltaP.toArray(), displacement: deltaX.toArray(),
    nativeImpulse: sumVector('nativeImpulse').toArray(), appliedImpulse: sumVector('appliedImpulse').toArray(),
    reactionImpulse: sumVector('reactionImpulse').toArray(), momentumResidual: deltaP.clone().sub(impulse).toArray(),
    appliedWork: sum('appliedWork'), supportWork: sum('supportWork'), specimenReactionWork: sum('specimenReactionWork'),
    kineticChange: deltaK, nativeMidpointWork: sum('nativeMidpointWork'),
    discreteWorkAdjustment: sum('discreteWorkAdjustment'), rawWorkDifference: sum('rawWorkDifference'), workResidual };
}

function baseline(scenario) {
  const { game, route } = scenario;
  return { ledger: rig.receipts(game), identity: structuredClone(route.materialIdentity.get(UNIT)),
    chemistry: structuredClone(game.frame.chemObjectState),
    progress: [route.completed, route.pressureRead, route.ribsReleased, route.safeMatterAbsorbed],
    imprint: route.territoryExpansion.flowPatch.site.imprint, inventory: route.materialIdentity.totalMass() };
}

function runWindow(scenario, onStep = () => {}) {
  const steps = [];
  for (let i = 0; i < WINDOW_INTERVALS; i++) {
    const trace = verify(scenario, exercise(scenario, scopeRequest(scenario)), -4);
    const previous = steps.at(-1);
    if (previous) {
      assert.equal(trace.frame, previous.frame + 1);
      assert.deepEqual(trace.startPosition, previous.endPosition);
      assert.deepEqual(trace.velocityBefore, previous.outgoingVelocity);
    }
    steps.push(trace);
    onStep(trace);
  }
  assert.equal(new Set(steps.map(step => step.id)).size, WINDOW_INTERVALS);
  return steps;
}

test('original 25 ms mounted support still rejects the exact v7 normal sweep', t => {
  const scenario = mountScenario(t, 'supported', true, V7_INTERVAL);
  const before = baseline(scenario);
  const result = exercise(scenario, scopeRequest(scenario));
  assert.equal(result.reason, 'normal-sweep-out-of-range');
  assert.equal(result.measuredCosine, 0.9927299101697695);
  assert.equal(result.minimumCosine, 0.995);
  assert.equal(scenario.game.frame.frame, 266);
  assert.equal(scenario.route.normalSupportExperiment.next, 0);
  assert.equal(scenario.route.normalSupportExperiment.last, null);
  assert.equal(result.settlement, undefined);
  assert.deepEqual(baseline(scenario), before);
  t.diagnostic('LEGACY ' + JSON.stringify(result));
});

test('mounted 50 ms support and free-load control settle matched four-interval windows', t => {
  const free = mountScenario(t, 'free-control');
  const freeBefore = baseline(free);
  const freeTrace = runWindow(free, s => {
    const loadDelta = vector(s.outgoingVelocity).sub(vector(s.nativeVelocity));
    near(loadDelta.distanceTo(vector(s.normal).multiplyScalar(-4 * H)), 0);
    near(vector(s.displacement).sub(vector(s.nativeVelocity).multiplyScalar(H)).dot(vector(s.normal)), -4 * H ** 2);
    assert.equal(magnitude(s.reactionImpulse), 0);
    assert.ok(s.endLevel < 1);
  });
  const freeTotal = auditCumulative(freeTrace);
  near(freeTotal.seconds, 0.05);
  assert.equal(free.hits().length, 1);
  assert.equal(free.route.requestNormalSupportInterval(scopeRequest(free)), false);
  assert.deepEqual(baseline(free), freeBefore);
  t.diagnostic('FREE-WINDOW ' + JSON.stringify({ intervals: freeTrace, totals: freeTotal }));

  const supported = mountScenario(t);
  const before = baseline(supported);
  const supportedTrace = runWindow(supported, s => {
    assert.ok(magnitude(s.reactionForce) > 0);
    near(s.endLevel, 1, 1e-9);
    t.diagnostic('SUPPORTED-INTERVAL ' + JSON.stringify(s));
  });
  const supportedTotal = auditCumulative(supportedTrace);
  const first = supportedTrace[0];
  for (const field of ['startPosition', 'velocityBefore', 'nativeVelocity', 'trialVelocity', 'normal', 'appliedForce']) {
    assert.deepEqual(first[field], freeTrace[0][field], field);
  }
  near(supportedTotal.seconds, freeTotal.seconds);
  assert.ok(vector(freeTotal.displacement).dot(vector(first.normal))
    < vector(supportedTotal.displacement).dot(vector(first.normal)) - 1e-4);
  assert.ok(vector(supportedTrace.at(-1).outgoingVelocity).dot(vector(first.normal))
    > vector(freeTrace.at(-1).outgoingVelocity).dot(vector(first.normal)));
  assert.deepEqual(baseline(supported), before);
  assert.equal(supported.hits().length, 1);
  t.diagnostic('SUPPORT-TOTALS ' + JSON.stringify(supportedTotal));
});

test('bounded load change, unload and mounted release recovery follow the qualified window', t => {
  const scenario = mountScenario(t);
  const { route, game, unit } = scenario;
  const before = baseline(scenario);
  const window = runWindow(scenario);
  const changed = verify(scenario, exercise(scenario, scopeRequest(scenario, -5)), -5);
  near(magnitude(changed.appliedImpulse), 0.0625);
  assert.ok(magnitude(changed.reactionImpulse) > 0);
  assert.deepEqual(changed.startPosition, window.at(-1).endPosition);
  const unloaded = verify(scenario, exercise(scenario, scopeRequest(scenario, 0)), 0);
  assert.equal(magnitude(unloaded.appliedImpulse), 0);
  near(unloaded.appliedWork, 0);
  assert.deepEqual(unloaded.startPosition, changed.endPosition);
  assert.equal(route.requestNormalSupportInterval({}), false);
  assert.deepEqual(baseline(scenario), before);
  const beforeExit = route.siltTrajectory.get(UNIT);
  game.mount('CELL_SIGNAL_CHORUS_NERVE_001');
  game.step();
  game.steps(3);
  assert.deepEqual(route.siltTrajectory.get(UNIT), beforeExit);
  assert.equal(route.requestNormalSupportInterval({}), false);
  game.playerRoot.position.copy(route.entryAnchor);
  game.mount('CELL_SILT_PRESSURE_ROUTE_001');
  game.steps(3);
  assert.notDeepEqual(route.siltTrajectory.get(UNIT), beforeExit);
  rig.acquire(game, unit);
  assert.equal(unit.generation, 0);
  assert.equal(route.materialIdentity.get(UNIT).owner, 'grip');
  assert.equal(route.materialIdentity.totalMass(), before.inventory);
  assert.deepEqual(rig.receipts(game), before.ledger);
  t.diagnostic('DYNAMIC ' + JSON.stringify({ previousReactionForce: window.at(-1).reactionForce, changed, unloaded,
    recovered: { id: unit.id, generation: unit.generation, owner: route.materialIdentity.get(UNIT).owner, inventory: before.inventory },
    unchangedReceipts: true }));
});

function reject(scenario, request, reason) {
  const { route, game } = scenario;
  const { last, next } = route.normalSupportExperiment;
  const identity = structuredClone(route.materialIdentity.get(UNIT));
  const receipts = rig.receipts(game);
  const outcome = exercise(scenario, request);
  assert.deepEqual(outcome, { reason });
  assert.equal(route.normalSupportExperiment.last, last);
  assert.equal(route.normalSupportExperiment.next, next);
  assert.deepEqual(route.materialIdentity.get(UNIT), identity);
  assert.equal(route.materialIdentity.totalMass(), 8);
  assert.deepEqual(rig.receipts(game), receipts);
}

test('unsupported contact', t => {
  const s = mountScenario(t, 'supported', false);
  reject(s, scopeRequest(s), 'unsupported-contact');
});
test('incorrect material generation', t => {
  const s = mountScenario(t);
  reject(s, scopeRequest(s, -4, { generation: 1 }), 'incorrect-material-generation');
});
test('mount mismatch', t => {
  const s = mountScenario(t);
  reject(s, scopeRequest(s, -4, { mountSequence: s.game.frame.firstSliceRuntimeMount.mountSequence + 1 }), 'mount-mismatch');
});
test('invalid normal', t => {
  const s = mountScenario(t);
  reject(s, scopeRequest(s, -4, { normal: [0, 0, 0] }), 'invalid-normal');
});
test('stale interval', t => {
  const s = mountScenario(t);
  reject(s, scopeRequest(s, -4, { frame: s.game.frame.frame }), 'stale-interval');
});
test('duplicate settlement', t => {
  const s = mountScenario(t);
  const request = scopeRequest(s);
  const settled = verify(s, exercise(s, request), -4);
  const before = s.route.siltTrajectory.get(UNIT);
  assert.equal(s.route.requestNormalSupportInterval(request), true);
  s.route.advanceSiltTrajectories(H, s.game.frame);
  assert.deepEqual(s.route.normalSupportExperiment.result, { reason: 'duplicate-settlement' });
  assert.equal(s.route.normalSupportExperiment.last.id, settled.id);
  assert.equal(s.route.normalSupportExperiment.next, 1);
  assert.deepEqual(s.route.siltTrajectory.get(UNIT), before);
  assert.equal(s.route.materialIdentity.totalMass(), 8);
});
test('removed support', t => {
  const s = mountScenario(t);
  runWindow(s);
  const request = scopeRequest(s, -5);
  const before = s.route.siltTrajectory.get(UNIT);
  s.route.freeMaterialSurface = null;
  reject(s, request, 'removed-support');
  assert.notDeepEqual(s.route.siltTrajectory.get(UNIT), before);
  assert.equal(s.route.requestNormalSupportInterval(request), false);
});
test('load outside the authorized direction', t => {
  const s = mountScenario(t);
  reject(s, scopeRequest(s, 4), 'unauthorized-load-direction');
});
test('unsupported load magnitude', t => {
  const s = mountScenario(t);
  reject(s, scopeRequest(s, -6), 'unsupported-load-magnitude');
});
test('interruption during settlement', t => {
  const s = mountScenario(t);
  runWindow(s);
  const { siltTrajectory: trajectory } = s.route;
  const resolve = trajectory.resolveNormalSupport;
  let atCommit = false;
  t.mock.method(trajectory, 'resolveNormalSupport', function (...args) {
    const support = args.at(-1);
    const confirm = support.confirmBoundary;
    support.confirmBoundary = () => {
      atCommit = true;
      s.game.frame.statusPage = { open: true };
      return confirm();
    };
    return resolve.apply(this, args);
  });
  reject(s, scopeRequest(s, -5), 'interrupted');
  assert.equal(atCommit, true);
  assert.equal(s.route.requestNormalSupportInterval({}), false);
});