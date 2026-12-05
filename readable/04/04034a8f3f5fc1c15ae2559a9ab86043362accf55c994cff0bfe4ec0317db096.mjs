import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { after, test } from 'node:test';
import { Vector3 } from 'three';

const specPath = process.env.BLOB_PI08_POCKET_SPEC;
assert.ok(specPath, 'Provide the published frozen pocket protocol');
const bytes = readFileSync(specPath);
const SHA = createHash('sha256').update(bytes).digest('hex');
assert.equal(SHA, readFileSync(specPath + '.sha256', 'utf8').trim());
const spec = JSON.parse(bytes);
const trial = spec.trial;
const H = trial.stepTs;
const unitId = trial.specimen;
const center = new Vector3().fromArray(spec.site.center);
const axis = new Vector3().fromArray(spec.site.mouthAxis).normalize();
const vector = values => new Vector3().fromArray(values);
const fixture = new URL('./testPI02DirectedSiltLaunch.mjs', import.meta.url);
const [definitions] = readFileSync(fixture, 'utf8').split("\ntest('keyboard and standard gamepad launch and retrieve");
const withPocket = definitions
  .replace('padMode = false, flowExperiment = false', 'padMode = false, flowExperiment = false, waitingPocketTrial = null')
  .replace('flowExperiment, recipeDataSystem:', 'flowExperiment, waitingPocketTrial, recipeDataSystem:');
assert.notEqual(withPocket, definitions);
const hook = registerHooks({ load(url, context, next) {
  return url === fixture.href ? { format: 'module', shortCircuit: true, source: withPocket + '\nexport {prepare,grainMesh,receipts,tap};' }
    : next(url, context);
} });
let rig;
try { rig = await import(fixture.href); } finally { hook.deregister(); }

const report = { frozenProtocolSHA256: SHA, status: {} };
const boundedStep = game => game.step(H);
const close = (actual, expected, tolerance = trial.accountingTolerance) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, String(actual) + ' versus ' + expected);
const free = game => game.route.siltTrajectory.free.get(unitId);
const readStep = game => game.route.readHeldMotionStep(game.frame);
const readStatus = game => game.frame.siltPressureRoute.materialLaunch;
const coreLocal = game => game.route.root.worldToLocal(game.playerRoot.position.clone());
const regionPoint = (game, local) => game.route.root.localToWorld(local.clone());
const cell = spec.site.cellId;

function driveCore(game, local) {
  const destination = regionPoint(game, local);
  let steps = 0;
  while (game.playerRoot.position.distanceTo(destination) > 1e-12) {
    assert.ok(steps++ < 900);
    game.playerRoot.position.add(destination.clone().sub(game.playerRoot.position).clampLength(0, trial.carryMaxLwPerStep));
    boundedStep(game);
  }
  return steps;
}

function tapGrip(game) {
  game.interact(true);
  boundedStep(game);
  game.interact(false);
  boundedStep(game);
}

function launch(game) {
  game.aim(axis.clone().negate());
  game.pulse(true);
  for (let i = 0; i < trial.chargeSteps; i++) boundedStep(game);
  assert.equal(readStatus(game).ready, true, readStatus(game).rejectionReason);
  game.interact(true);
  boundedStep(game);
  game.interact(false);
  game.pulse(false);
  game.stabilize(false);
  assert.equal(game.route.siltGrip.heldId, null);
  assert.equal(readStatus(game).lastCommitment.unitId, unitId);
  assert.equal(game.route.materialIdentity.get(unitId).owner, 'environment');
  assert.deepEqual(free(game).freeContact.source, { ...readStep(game), generation: 0 });
  const result = readStatus(game).lastCommitment;
  assert.ok(vector(result.releaseDirection).dot(axis.clone().negate()) > .999999);
  return { result, native: structuredClone(free(game)), frame: game.frame.frame };
}

function startup(t, mode) {
  const { game, unit } = rig.prepare(t, { padMode: true, waitingPocketTrial: mode });
  const { route } = game;
  const { axis: normalized, ...authored } = route.waitingPocket.geometry;
  assert.deepEqual(authored, spec.site);
  assert.deepEqual(normalized, axis.toArray());
  assert.equal(route.siltGrip.range, trial.gripRangeLw);
  assert.equal(unit.id, unitId);
  tapGrip(game);
  game.stabilize(false);
  assert.equal(route.siltGrip.heldId, null);
  for (let n = 0; unit.phase !== 'settled'; n++) {
    assert.ok(n < 1400);
    boundedStep(game);
  }
  assert.equal(unit.generation, 0);
  const observed = rig.grainMesh(game, unit).position.clone();
  driveCore(game, observed.add(new Vector3(0, 0, .72)));
  game.stabilize(true);
  game.aimAt(rig.grainMesh(game, unit).position.toArray());
  boundedStep(game);
  assert.equal(game.frame.siltMaterialAim.candidateId, unitId);
  tapGrip(game);
  assert.equal(route.materialIdentity.get(unitId).owner, 'grip');
  const offset = vector(route.siltGrip.position).sub(coreLocal(game));
  const destination = center.clone().addScaledVector(axis, trial.preMouthLeadLw).sub(offset);
  const carrySteps = driveCore(game, destination);
  const desiredRelease = center.clone().addScaledVector(axis, trial.preMouthLeadLw);
  assert.ok(vector(route.siltGrip.position).distanceTo(desiredRelease) <= trial.positionToleranceLw);
  const directed = launch(game);
  assert.equal(route.materialIdentity.totalMass(), 8);
  return { game, unit, directed, destination: destination.toArray(), carrySteps };
}

function observe({ game, unit, directed }, intervals) {
  const { route } = game;
  const initialLedger = rig.receipts(game);
  let before = structuredClone(free(game));
  const rows = [];
  for (let i = 1; i <= intervals; i++) {
    boundedStep(game);
    const record = structuredClone(free(game));
    const support = route.waitingPocket.lastMotion;
    const fresh = support?.step.frame === game.frame.frame ? structuredClone(support) : null;
    const local = vector(record.position).sub(center);
    const nearPocket = local.length() <= spec.site.radius + trial.positionToleranceLw
      && local.dot(axis) <= spec.site.mouthOffset + trial.positionToleranceLw;
    assert.ok(vector(record.position).distanceTo(vector(before.position)) <= route.siltTrajectory.maxSpeed * H + trial.positionToleranceLw);
    assert.equal(unit.generation, 0);
    assert.equal(route.materialIdentity.get(unitId).owner, 'environment');
    assert.equal(route.materialIdentity.totalMass(), 8);
    assert.ok(!route.siltPlateSeat.isSeated(unit.id));
    assert.ok(route.siltTrajectory.freeContacts.every(row => row.receiverId !== spec.site.id));
    for (const impact of fresh?.impacts ?? []) {
      const x = vector(impact.incomingVelocity);
      const y = vector(impact.outgoingVelocity);
      assert.ok(y.clone().sub(x).distanceTo(vector(impact.specificImpulse)) <= trial.accountingTolerance);
      assert.ok(y.lengthSq() <= x.lengthSq() + trial.accountingTolerance);
      close(impact.specificKineticChange, (y.lengthSq() - x.lengthSq()) / 2);
      assert.ok(impact.outwardSpeedRemoved >= 0);
      close(vector(impact.position).distanceTo(center), spec.site.radius);
    }
    rows.push({ interval: i, frame: game.frame.frame, substep: game.frame.runtimeSimulationSubstepIndex,
      hostId: game.frame.activeHostId, cellId: game.frame.activeCellId, mountCount: route.mountCount,
      mountSequence: game.frame.firstSliceRuntimeMount.mountSequence,
      generation: unit.generation, phase: unit.phase, phaseAge: unit.age, custody: route.materialIdentity.get(unitId).owner,
      q: route.materialIdentity.totalMass(), beforePosition: before.position, position: record.position,
      velocity: record.velocity, reachLw: coreLocal(game).distanceTo(vector(record.position)),
      releaseSequence: record.freeContact.releaseSequence, qualifiedGeometryInside: nearPocket, pocket: fresh,
      activeWitness: route.waitingPocket.active ? structuredClone(route.waitingPocket.active) : null });
    before = record;
  }
  assert.deepEqual(rig.receipts(game), initialLedger);
  return { directed, rows, conservedQ: 8, hostReceiptsUnchanged: true };
}

function longestInside(rows) {
  let best = 0, running = 0;
  for (const row of rows) {
    running = row.qualifiedGeometryInside ? running + 1 : 0;
    best = Math.max(best, running);
  }
  return best;
}

function acquireAtStation(game, targetLw) {
  const { route } = game;
  // Approach the current physical grain along a deterministic local ray.
  const endpoint = vector(free(game).position).addScaledVector(axis, targetLw);
  driveCore(game, endpoint);
  const witnessed = vector(free(game).position);
  game.stabilize(true);
  game.aimAt(witnessed.toArray());
  boundedStep(game);
  const distance = coreLocal(game).distanceTo(witnessed);
  const unit = route.livingCycle.units.find(row => row.id === unitId);
  const attempt = { generation: unit.generation, phase: unit.phase, phaseAge: unit.age, aimCandidateId: game.frame.siltMaterialAim.candidateId };
  tapGrip(game);
  return { distance, attempt, afterCustody: route.materialIdentity.get(unitId).owner, step: readStep(game),
    lastExit: structuredClone(route.waitingPocket.lastExit) };
}

test('registered waiting pocket provides continuous passive support against the matched unsupported native launch', t => {
  const supported = startup(t, 'supported');
  const physical = observe(supported, trial.observationAfterRelease);
  const removed = startup(t, 'unsupported');
  const control = observe(removed, trial.observationAfterRelease);
  assert.deepEqual(physical.directed, control.directed);
  assert.deepEqual(supported.destination, removed.destination);
  assert.equal(supported.carrySteps, removed.carrySteps);
  const onset = physical.rows.find(row => row.activeWitness?.ingress);
  const impact = physical.rows.find(row => row.pocket?.impacts.some(hit => vector(hit.specificImpulse).length() > trial.specificImpulseMin));
  const impactWindow = impact ? physical.rows.slice(impact.interval - 1) : [];
  const firstOutside = impactWindow.findIndex(row => !row.qualifiedGeometryInside);
  const supportedFromImpact = firstOutside < 0 ? impactWindow.length : firstOutside;
  const unsupportedInside = longestInside(control.rows);
  report.matched = { physical, control, onset: onset?.interval ?? null,
    firstReaction: impact?.interval ?? null, supportedFromImpact, unsupportedInside };
  if (supported.game.route.waitingPocket.active?.inside) {
    const failed = acquireAtStation(supported.game, trial.outOfRangeDistanceLw);
    report.outOfRange = failed;
    assert.ok(failed.distance > trial.gripRangeLw);
    assert.equal(failed.afterCustody, 'environment');
    const removal = acquireAtStation(supported.game, trial.reacquireDistanceLw);
    report.removal = removal;
    assert.ok(removal.distance <= trial.gripRangeLw);
    assert.equal(removal.afterCustody, 'grip');
    assert.equal(removal.lastExit.reason, 'reacquired');
    assert.equal(supported.game.route.siltTrajectory.free.has(unitId), false);
    assert.equal(supported.game.route.siltTrajectory.held.has(unitId), true);
    assert.equal(supported.game.route.materialIdentity.totalMass(), 8);
  }
  assert.ok(onset && onset.interval <= trial.maxIngressSteps, 'No authentic mouth crossing inside the frozen interval');
  assert.ok(impact, 'The geometric pocket never developed measurable reaction');
  assert.ok(supportedFromImpact >= trial.retentionIntervals, 'Supported retention fell below frozen 1.30 Ts gate');
  assert.ok(unsupportedInside < supportedFromImpact, 'Matched unsupported travel showed no retention benefit');
  assert.equal(report.removal?.afterCustody, 'grip');
  report.status.matched = 'PASS';
});

test('waiting-pocket authorization rejects identity, incompatible material and duplicate occupancy', t => {
  const { game, unit } = startup(t, 'supported');
  const { route, frame } = game;
  const scope = readStep(game);
  const wrong = route.readWaitingPocketAuthorization({ ...unit }, scope, frame);
  assert.equal(wrong, 'invalid-identity');
  const second = route.livingCycle.units.find(row => row.id !== unitId);
  const duplicate = route.readWaitingPocketAuthorization(second, scope, frame);
  assert.equal(duplicate, 'occupied');
  const stale = route.readWaitingPocketAuthorization(unit, { ...scope, mountSequence: scope.mountSequence - 1 }, frame);
  assert.equal(stale, 'stale-mount');
  const unsupported = startup(t, 'unsupported');
  const incompatible = unsupported.game.route.livingCycle.units.find(row => row.phase !== spec.site.phase);
  assert.ok(incompatible);
  const conflict = unsupported.game.route.readWaitingPocketAuthorization(incompatible, readStep(unsupported.game), unsupported.game.frame);
  assert.equal(conflict, 'incompatible-material');
  report.authorization = { wrong, duplicate, stale, conflict, massQ: route.materialIdentity.totalMass() };
  report.status.authorization = 'PASS';
});

test('interruption retires existing witness and a fresh legal release can be admitted', t => {
  const result = startup(t, 'supported');
  const { game } = result;
  const { route, frame } = game;
  observe(result, trial.maxIngressSteps);
  assert.ok(route.waitingPocket.active?.ingress);
  frame.statusPage = { open: true };
  boundedStep(game);
  delete frame.statusPage;
  const interruption = structuredClone(route.waitingPocket.lastExit);
  assert.equal(interruption.reason, 'interrupted');
  boundedStep(game);
  assert.equal(route.waitingPocket.active, null);
  const reacquire = acquireAtStation(game, trial.reacquireDistanceLw);
  assert.equal(reacquire.afterCustody, 'grip');
  const current = coreLocal(game);
  const offset = vector(route.siltGrip.position).sub(current);
  driveCore(game, center.clone().addScaledVector(axis, trial.preMouthLeadLw).sub(offset));
  const recovery = launch(game);
  const renewed = observe({ game, unit: result.unit, directed: recovery }, trial.maxIngressSteps);
  assert.ok(renewed.rows.some(row => row.activeWitness?.ingress));
  assert.notEqual(recovery.native.freeContact.releaseSequence, result.directed.native.freeContact.releaseSequence);
  const beforeMount = route.mountCount;
  game.mount('CELL_SIGNAL_CHORUS_NERVE_001');
  boundedStep(game);
  assert.equal(route.waitingPocket.lastExit.reason, 'unmounted');
  assert.equal(route.waitingPocket.active, null);
  game.mount(cell);
  boundedStep(game);
  assert.ok(route.mountCount > beforeMount);
  assert.equal(route.waitingPocket.active, null);
  assert.equal(route.materialIdentity.totalMass(), 8);
  report.recovery = { interruption, reacquire, recovery, renewed, beforeMount, afterMount: route.mountCount,
    lastExit: structuredClone(route.waitingPocket.lastExit) };
  report.status.interruptionAndMount = 'PASS';
});

after(() => {
  if (process.env.BLOB_PI08_POCKET_REPORT) {
    writeFileSync(process.env.BLOB_PI08_POCKET_REPORT, JSON.stringify(report, null, 2) + '\n');
  }
});
