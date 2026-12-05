import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { Vector3 } from 'three';

const H = 0.025;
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
  .replace('padMode = false, flowExperiment = false', 'padMode = false, flowExperiment = false, normalSupportExperiment = null')
  .replace('flowExperiment, recipeDataSystem:', 'flowExperiment, normalSupportExperiment, recipeDataSystem:')
  + '\nexport {prepare,commit,releasePulse,grainMesh,receipts,acquire,tap};';
assert.notEqual(source, definition + '\nexport {prepare,commit,releasePulse,grainMesh,receipts,acquire,tap};');
const hook = registerHooks({ load(url, ctx, next) {
  return url === fixture.href ? { format: 'module', shortCircuit: true, source } : next(url, ctx);
} });
let rig;
try { rig = await import(fixture.href); } finally { hook.deregister(); }

function mountScenario(t, mode = 'supported', awaitIngress = true) {
  const { game, unit } = rig.prepare(t, { padMode: true, flowExperiment: true, normalSupportExperiment: mode });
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
  return { game, unit, route, hits, launch };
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
  scenario.game.step(H);
  return scenario.route.normalSupportExperiment.result;
}

function verify(scenario, result, signedLoad) {
  assert.equal(result.reason, 'settled', JSON.stringify(result));
  const { settlement: s } = result;
  const { route } = scenario;
  const { center, radii } = route.freeMaterialSurface;
  assert.equal(s.seconds, H);
  assert.equal(s.mass, 1);
  assert.equal(s.ingressId, scenario.hits()[0].deduplicationId);
  near(vector(s.appliedForce).dot(vector(s.normal)), signedLoad);
  assert.deepEqual(route.siltTrajectory.get(UNIT), { position: s.endPosition, velocity: s.outgoingVelocity });
  near(vector(s.endPosition).sub(vector(s.startPosition)).distanceTo(vector(s.displacement)), 0);
  near(vector(s.outgoingVelocity).sub(vector(s.velocityBefore)).multiplyScalar(s.mass)
    .distanceTo(vector(s.nativeImpulse).add(vector(s.appliedImpulse)).add(vector(s.reactionImpulse))), 0);
  near(magnitude(s.momentumResidual), 0);
  near(vector(s.reactionImpulse).distanceTo(vector(s.outgoingVelocity).sub(vector(s.trialVelocity)).multiplyScalar(s.mass)), 0);
  near(vector(s.reactionForce).multiplyScalar(H).distanceTo(vector(s.reactionImpulse)), 0);
  const level = s.endPosition.reduce((sum, value, i) => sum + ((value - center[i]) / radii[i]) ** 2, 0);
  near(level, s.endLevel);
  if (s.mode === 'supported') assert.ok(level >= 1 - 1e-9);
  if (magnitude(s.reactionImpulse) > EPS) near(level, 1, 1e-9);
  near(s.appliedWork, vector(s.appliedForce).dot(vector(s.displacement)));
  assert.deepEqual(s.boundaryDisplacement, [0, 0, 0]);
  near(s.supportWork, 0);
  near(s.kineticChange, s.nativeMidpointWork + s.appliedWork + s.supportWork + s.discreteWorkAdjustment);
  near(s.workResidual, 0);
  assert.ok(Math.abs(s.rawWorkDifference) <= 0.015);
  return s;
}

test('mounted ingress, two consecutive settlements, load change, unload, interruption and matched free control', t => {
  const supported = mountScenario(t);
  const { route, game, unit } = supported;
  const ledger = rig.receipts(game);
  const identity = structuredClone(route.materialIdentity.get(UNIT));
  const chemistry = structuredClone(game.frame.chemObjectState);
  const progress = [route.completed, route.pressureRead, route.ribsReleased, route.safeMatterAbsorbed];
  const imprint = route.territoryExpansion.flowPatch.site.imprint;
  const supportedSteps = [-4, -4, -5, 0].map(load => {
    return verify(supported, exercise(supported, scopeRequest(supported, load)), load);
  });
  assert.equal(new Set(supportedSteps.map(step => step.id)).size, 4);
  for (let i = 1; i < supportedSteps.length; i++) {
    assert.equal(supportedSteps[i].frame, supportedSteps[i - 1].frame + 1);
    assert.deepEqual(supportedSteps[i].startPosition, supportedSteps[i - 1].endPosition);
  }
  for (const step of supportedSteps.slice(0, 3)) assert.ok(magnitude(step.reactionForce) > 0);
  assert.ok(magnitude(supportedSteps[2].reactionForce) > magnitude(supportedSteps[1].reactionForce) + 0.25);
  assert.equal(magnitude(supportedSteps[3].appliedForce), 0);
  assert.deepEqual(rig.receipts(game), ledger);
  assert.deepEqual(game.frame.chemObjectState, chemistry);
  assert.deepEqual([route.completed, route.pressureRead, route.ribsReleased, route.safeMatterAbsorbed], progress);
  assert.equal(route.territoryExpansion.flowPatch.site.imprint, imprint);
  assert.deepEqual(route.materialIdentity.get(UNIT), identity);
  assert.equal(route.materialIdentity.totalMass(), 8);
  assert.equal(supported.hits().length, 1);

  // Fixture retirement and actual route unmount stop support; the same grain
  // continues through the ordinary trajectory path and can be acquired again.
  const beforeExit = route.siltTrajectory.get(UNIT);
  game.mount('CELL_SIGNAL_CHORUS_NERVE_001');
  game.step();
  game.steps(3);
  assert.deepEqual(route.siltTrajectory.get(UNIT), beforeExit);
  assert.equal(route.requestNormalSupportInterval({}), false);
  const anchor = route.entryAnchor.clone();
  game.playerRoot.position.copy(anchor);
  game.mount('CELL_SILT_PRESSURE_ROUTE_001');
  game.steps(3);
  assert.notDeepEqual(route.siltTrajectory.get(UNIT), beforeExit);
  rig.acquire(game, unit);
  assert.equal(unit.generation, 0);
  assert.equal(route.materialIdentity.get(UNIT).owner, 'grip');
  assert.equal(route.materialIdentity.totalMass(), 8);
  assert.deepEqual(rig.receipts(game), ledger);

  const free = mountScenario(t, 'free-control');
  const freeTrace = verify(free, exercise(free, scopeRequest(free)), -4);
  const first = supportedSteps[0];
  for (const field of ['startPosition', 'velocityBefore', 'nativeVelocity', 'trialVelocity', 'normal', 'appliedForce']) {
    assert.deepEqual(first[field], freeTrace[field], field);
  }
  assert.equal(magnitude(freeTrace.reactionForce), 0);
  assert.ok(freeTrace.endLevel < 1);
  assert.ok(vector(freeTrace.displacement).dot(vector(freeTrace.normal))
    < vector(first.displacement).dot(vector(first.normal)) - 1e-4);
  assert.ok(vector(freeTrace.outgoingVelocity).dot(vector(freeTrace.normal))
    < vector(first.outgoingVelocity).dot(vector(first.normal)) - 0.01);
  assert.equal(free.route.requestNormalSupportInterval(scopeRequest(free)), false);
  t.diagnostic('SETTLEMENT ' + JSON.stringify({ ingress: supported.hits()[0], supported: supportedSteps,
    free: freeTrace, inventory: 8, recoveredOwner: route.materialIdentity.get(UNIT).owner, unchangedReceipts: true }));
});

test('mounted free-load control advances the native specimen by the calibrated load', t => {
  const free = mountScenario(t, 'free-control');
  const trace = verify(free, exercise(free, scopeRequest(free)), -4);
  const delta = vector(trace.outgoingVelocity).sub(vector(trace.nativeVelocity));
  near(delta.dot(vector(trace.normal)), -4 * H);
  near(delta.distanceTo(vector(trace.normal).multiplyScalar(-4 * H)), 0);
  near(vector(trace.displacement).sub(vector(trace.nativeVelocity).multiplyScalar(H))
    .dot(vector(trace.normal)), -4 * H * H);
  assert.equal(magnitude(trace.reactionForce), 0);
  assert.ok(trace.endLevel < 1);
  assert.equal(free.hits().length, 1);
  assert.equal(free.route.requestNormalSupportInterval(scopeRequest(free)), false);
  assert.equal(free.route.materialIdentity.get(UNIT).owner, 'environment');
  assert.equal(free.route.materialIdentity.totalMass(), 8);
  t.diagnostic('FREE-CONTROL ' + JSON.stringify(trace));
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
  assert.equal(s.route.normalSupportExperiment.last, settled);
  assert.equal(s.route.normalSupportExperiment.next, 1);
  assert.deepEqual(s.route.siltTrajectory.get(UNIT), before);
  assert.equal(s.route.materialIdentity.totalMass(), 8);
});
test('removed support', t => {
  const s = mountScenario(t);
  verify(s, exercise(s, scopeRequest(s)), -4);
  const request = scopeRequest(s);
  s.route.freeMaterialSurface = null;
  reject(s, request, 'removed-support');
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
  verify(s, exercise(s, scopeRequest(s)), -4);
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
  reject(s, scopeRequest(s), 'interrupted');
  assert.equal(atCommit, true);
  assert.equal(s.route.requestNormalSupportInterval({}), false);
});