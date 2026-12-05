import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { Vector3 } from './pi08/node_modules/three/build/three.module.js';
import { buildBoundedSimulationSteps } from './pi08/src/core/BoundedSimulationCatchUp.js';

const here = import.meta.url;
const bytes = source => readFileSync(source);
const digest = content => createHash('sha256').update(content).digest('hex');
const protocolPath = new URL('./evidence/v14/pi08/FROZEN-OBSERVATION.json', here);
const frozen = bytes(protocolPath);
const expectedHash = bytes(new URL(protocolPath.href + '.sha256')).toString().trim();
assert.equal(digest(frozen), expectedHash);
const protocol = JSON.parse(frozen);
assert.equal(digest(bytes(new URL(here))), protocol.observerSHA256);

const source = new URL('./pi08/scripts/testPI08NativeAttachment.mjs', here);
const testBytes = bytes(source);
assert.equal(digest(testBytes), protocol.inheritedPI08TestSHA256);
const hooks = registerHooks({ load(url, context, next) {
  return url === source.href
    ? { format: 'module', shortCircuit: true, source: testBytes.toString('utf8') +
        '\nexport { rig, acquireFromShelfSide, carryAndLaunch, readiness };' }
    : next(url, context);
} });
let helpers;
try { helpers = await import(source.href); } finally { hooks.deregister(); }
const { rig, acquireFromShelfSide, carryAndLaunch, readiness } = helpers;
const H = protocol.clock.stepTs;
const IDs = protocol.specimens.map(row => row.id);
const allowedPhases = ['veins', 'garden_transit', 'settled'];
const vec = position => new Vector3().fromArray(position);

function geometry(position, boundary) {
  const delta = position.map((value, i) => value - boundary.center[i]);
  const offset = delta.map((value, i) => value / boundary.radii[i]);
  const normal = vec(delta.map((value, i) => value / boundary.radii[i] ** 2)).normalize();
  const along = normal.toArray().map((value, i) => value / boundary.radii[i]);
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
  const a = dot(along, along);
  const b = dot(offset, along);
  const c = dot(offset, offset) - 1;
  const discriminant = b * b - a * c;
  return {
    localNormal: normal.lengthSq() ? normal.toArray() : null,
    signedNormalGapLw: b > 0 && discriminant >= 0 ? c / (b + Math.sqrt(discriminant)) : null
  };
}

function measure(game, prior, offsetSteps) {
  const { route, frame } = game;
  const boundary = route.freeMaterialSurface;
  const cameraPosition = game.camera.getWorldPosition(new Vector3());
  const aim = game.camera.getWorldDirection(new Vector3());
  const coreWorld = game.playerRoot.getWorldPosition(new Vector3());
  const coreLocal = route.root.worldToLocal(coreWorld.clone());
  const eligibility = readiness(game);
  const specimens = IDs.map((id, slot) => {
    const index = route.livingCycle.units.findIndex(unit => unit.id === id);
    const unit = route.livingCycle.units[index];
    assert.equal(unit.mass, 1);
    const body = rig.grainMesh(game, unit);
    const record = route.siltTrajectory.free.get(id);
    const shown = body.position.toArray();
    const nativePoint = route.copyNativeGrainPosition(unit, index, new Vector3()).toArray();
    const position = record?.position ?? shown;
    const distanceFromCoreLw = coreLocal.distanceTo(vec(shown));
    const cameraDot = route.root.localToWorld(vec(shown)).sub(cameraPosition).normalize().dot(aim);
    const owner = route.materialIdentity.get(id);
    const seated = route.siltPlateSeat.isSeated(id);
    const endpoint = eligibility[slot];
    assert.equal(endpoint.id, id);
    const matchedIngress = route.siltTrajectory.freeContacts.findLast(hit => hit.unitId === id
      && hit.frame === endpoint.hitFrame && hit.generation === unit.generation && hit.releaseSequence === endpoint.release);
    const freshIngress = Boolean(endpoint.fresh && matchedIngress?.substep === frame.runtimeSimulationSubstepIndex);
    const inGripRange = distanceFromCoreLw <= route.siltGrip.range;
    const reachableByRangeAndPhase = inGripRange && body.visible && allowedPhases.includes(unit.phase)
      && owner.owner === 'environment' && owner.representation === 'individual' && !seated;
    return {
      id, generation: unit.generation, phase: unit.phase, phaseAgeTs: unit.age,
      custody: owner.owner, representation: owner.representation, custodySequence: owner.historySequence,
      visible: body.visible, seated, position, meshPosition: shown, nativeAttractor: nativePoint,
      positionAuthority: record ? 'trajectory' : 'authored-phase',
      velocityLwPerTs: record?.velocity ?? (prior ? position.map((value, i) => (value - prior.specimens[slot].position[i]) / H) : null),
      velocityAuthority: record ? 'trajectory' : prior ? 'measured-phase-displacement' : null,
      ...geometry(position, boundary), distanceFromCoreLw, inGripRange, reachableByRangeAndPhase,
      aimDot: cameraDot, instantaneousGripFilter: reachableByRangeAndPhase && cameraDot >= 0.9,
      launchSequence: record?.freeContact?.releaseSequence ?? null, launchSource: record?.freeContact?.source ?? null,
      ingressFrame: endpoint.hitFrame, ingressDeduplicationId: matchedIngress?.deduplicationId ?? null,
      geometryAndAuthoredIngressEligible: endpoint.contact, freshIngress,
      generation0FirstSupportPrecondition: unit.generation === 0 && freshIngress && Boolean(record?.freeContact)
    };
  });
  return {
    offsetSteps, elapsedTs: frame.runtimeSeconds, elapsedFromOriginTs: offsetSteps * H,
    hostId: frame.activeHostId, cellId: frame.activeCellId, mountCount: route.mountCount,
    mountSequence: frame.firstSliceRuntimeMount.mountSequence, frame: frame.frame,
    substep: frame.runtimeSimulationSubstepIndex, stepTs: frame.runtimeSimulationSubstepSeconds,
    coreLocal: coreLocal.toArray(), coreWorld: coreWorld.toArray(), totalQ: route.materialIdentity.totalMass(),
    livingEventSequence: route.livingCycle.eventSequence, transportBoostTs: route.livingCycle.flowBoost, specimens
  };
}

test('Wave 15 v14 frozen neutral circulation', t => {
  const detected = buildBoundedSimulationSteps(H);
  assert.deepEqual(detected.steps, [H]);
  assert.equal(detected.droppedSeconds, 0);
  const { game } = rig.prepare(t, { padMode: true, flowExperiment: true, dualNormalSupportExperiment: 'supported' });
  const { route, frame } = game;
  const dual = route.dualNormalSupport;
  assert.ok(dual);
  rig.tap(game, 'interact');
  assert.equal(route.siltGrip.heldId, null);
  game.stabilize(false);
  const directed = route.livingCycle.units.find(unit => unit.id === protocol.initial.directedSpecimen);
  for (let i = 0; i < 1200 && !allowedPhases.includes(directed.phase); i++) game.step();
  assert.equal(directed.generation, 0);
  acquireFromShelfSide(game, directed);
  const launch = carryAndLaunch(game, directed);
  for (let i = 0; i < 120 && !route.siltTrajectory.freeContacts.some(hit => hit.unitId === directed.id); i++) game.step();
  const ingress = route.siltTrajectory.freeContacts.find(hit => hit.unitId === directed.id);
  assert.equal(launch.result.frame, protocol.initial.releaseFrame);
  assert.equal(launch.provenance.releaseSequence, protocol.initial.releaseSequence);
  assert.equal(ingress.frame, protocol.initial.firstIngressFrame);
  assert.equal(frame.frame, ingress.frame);
  assert.equal(route.freeMaterialSurface.id, protocol.boundary);
  const receiptsBefore = rig.receipts(game);
  const origin = measure(game, null, 0);
  assert.deepEqual(origin.coreLocal, protocol.initial.coreLocal);
  assert.ok(Math.abs(origin.specimens[0].distanceFromCoreLw - protocol.initial.otherGripDistanceLw) <= 1e-12);
  assert.equal(origin.specimens[0].custody, 'environment');
  assert.equal(origin.specimens[1].generation0FirstSupportPrecondition, true);
  const motionRows = [origin];
  const ingressEvents = new Map();
  for (const row of route.siltTrajectory.freeContacts) ingressEvents.set(row.deduplicationId, row);
  for (let i = 1; i <= protocol.clock.steps; i++) {
    game.step(detected.steps[0], 0, detected.substepCount);
    const current = measure(game, motionRows.at(-1), i);
    assert.equal(current.totalQ, 8);
    assert.equal(current.hostId, protocol.initial.hostId);
    assert.equal(current.cellId, protocol.initial.cellId);
    assert.equal(current.mountCount, origin.mountCount);
    assert.equal(current.mountSequence, origin.mountSequence);
    assert.deepEqual(current.coreLocal, origin.coreLocal);
    assert.equal(current.frame, origin.frame + i);
    assert.equal(current.stepTs, H);
    assert.ok(!frame.input.stabilizeHeld && !frame.input.absorbHeld && !frame.input.pulseHeld && !frame.input.pulsePressed && !frame.input.interactPressed);
    assert.equal(route.siltGrip.heldId, null);
    assert.equal(dual.next, 0);
    assert.equal(dual.pending, null);
    assert.ok(current.specimens.every(item => item.custody === 'environment' && item.representation === 'individual' && !item.seated));
    for (const row of route.siltTrajectory.freeContacts) ingressEvents.set(row.deduplicationId, row);
    motionRows.push(current);
  }
  assert.ok(Math.abs(frame.runtimeSeconds - origin.elapsedTs - protocol.clock.durationTs) < 1e-8);
  assert.deepEqual(rig.receipts(game), receiptsBefore);
  assert.equal(route.siltTrajectory.releases, protocol.initial.totalTrajectoryReleases);
  assert.equal(route.livingCycle.units.length, 8);
  const payload = { protocolSHA256: expectedHash, source: protocol.source, launch, ingress,
    hostReceiptsUnchanged: true, massQ: 8, completedSteps: protocol.clock.steps,
    armedSupportIntervals: 0, nativeLoadedIntervals: 0,
    ingressEvents: [...ingressEvents.values()], motionRows };
  const output = new URL('./evidence/v14/pi08/CIRCULATION-TRACE.json.gz', here);
  writeFileSync(output, gzipSync(JSON.stringify(payload) + '\n', { level: 9 }));
  t.diagnostic(JSON.stringify({ protocolSHA256: expectedHash, completedSteps: payload.completedSteps,
    observedSeconds: frame.runtimeSeconds - origin.elapsedTs, directedSpecimen: directed.id,
    contactRows: payload.ingressEvents.length, q: payload.massQ, receiptsUnchanged: true }));
});
