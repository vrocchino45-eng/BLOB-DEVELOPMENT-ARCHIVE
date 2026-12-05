import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { buildBoundedSimulationSteps } from '../src/core/BoundedSimulationCatchUp.js';

const IDS = ['silt-grain-01', 'silt-grain-02'];
const HOST = 'HOST_ALPHA_WOUNDED_NURSERY';
const CELL = 'CELL_SILT_PRESSURE_ROUTE_001';
const SURFACE = 'SILT_ENTRY_SEDIMENT_SHELF_D11B';
const APPROACH = [-1.1, -0.75, -2.30];
const CARRY = 0.025;
const H = 0.0125;
const PHASES = ['veins', 'garden_transit', 'settled'];
const vector = point => new Vector3().fromArray(point);

const fixture = new URL('./testPI02DirectedSiltLaunch.mjs', import.meta.url);
const [definition] = readFileSync(fixture, 'utf8').split("\ntest('keyboard and standard gamepad launch and retrieve");
const source = definition + '\nexport {prepare,commit,releasePulse,grainMesh,receipts,tap};';
const hook = registerHooks({ load(url, context, next) {
  return url === fixture.href ? { format: 'module', shortCircuit: true, source } : next(url, context);
} });
let rig;
try { rig = await import(fixture.href); } finally { hook.deregister(); }

function acquireFromShelfSide(game, unit) {
  const { route } = game;
  assert.equal(route.siltGrip.heldId, null);
  game.stabilize(true);
  for (let i = 0; i < 35 && route.siltGrip.heldId !== unit.id; i++) {
    const grain = rig.grainMesh(game, unit).position;
    const approach = grain.clone().sub(vector([0.30, 0, 0.69]));
    // The Core approach is positioned while the specimen is free. Native grip
    // must then genuinely acquire the moving unit via its standard pad input.
    game.playerRoot.position.copy(route.root.localToWorld(approach));
    game.aimAt(grain.toArray());
    game.step();
    if (game.frame.siltMaterialAim.candidateId === unit.id) rig.tap(game, 'interact');
  }
  assert.equal(route.siltGrip.heldId, unit.id);
  assert.equal(route.materialIdentity.get(unit.id).owner, 'grip');
}

function carryAndLaunch(game, unit) {
  const { route } = game;
  const destination = route.root.localToWorld(vector(APPROACH));
  let carrySteps = 0;
  let maximumCoreStep = 0;
  let maximumSpecimenStep = 0;
  while (game.playerRoot.position.distanceTo(destination) > 1e-12 && carrySteps < 1400) {
    const previous = game.playerRoot.position.clone();
    const heldBefore = route.siltGrip.position;
    game.playerRoot.position.add(destination.clone().sub(previous).clampLength(0, CARRY));
    maximumCoreStep = Math.max(maximumCoreStep, previous.distanceTo(game.playerRoot.position));
    game.step();
    assert.equal(route.siltGrip.heldId, unit.id);
    maximumSpecimenStep = Math.max(maximumSpecimenStep, vector(route.siltGrip.position).distanceTo(vector(heldBefore)));
    carrySteps++;
  }
  assert.ok(game.playerRoot.position.distanceTo(destination) <= 1e-12);
  assert.ok(maximumCoreStep <= CARRY + 1e-12);
  const shelf = route.territoryExpansion.readFlowPatch(game.frame);
  assert.ok(shelf);
  game.aimAt(route.root.worldToLocal(shelf.center.clone()).toArray());
  game.steps(24);
  game.pulse(true);
  game.steps(48);
  const result = rig.commit(game);
  assert.deepEqual([result.unitId, result.generation, result.hostId, result.cellId], [unit.id, 0, HOST, CELL]);
  const provenance = structuredClone(route.siltTrajectory.free.get(unit.id)?.freeContact);
  assert.equal(provenance.source.generation, 0);
  assert.equal(provenance.source.mountCount, route.mountCount);
  assert.equal(provenance.source.mountSequence, game.frame.firstSliceRuntimeMount.mountSequence);
  assert.equal(route.materialIdentity.get(unit.id).owner, 'environment');
  rig.releasePulse(game);
  game.stabilize(false);
  return { result, provenance, carrySteps, maximumCoreStep, maximumSpecimenStep };
}

function pointGap(position, { center, radii }) {
  const offset = position.map((value, i) => (value - center[i]) / radii[i]);
  const normal = vector(position.map((value, i) => (value - center[i]) / radii[i] ** 2)).normalize().toArray();
  const direction = normal.map((value, i) => value / radii[i]);
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
  const a = dot(direction, direction);
  const b = dot(offset, direction);
  const c = dot(offset, offset) - 1;
  const d = b ** 2 - a * c;
  return b > 0 && d >= 0 ? c / (b + Math.sqrt(d)) : null;
}

function readiness(game) {
  const { route, frame } = game;
  const trajectory = route.siltTrajectory;
  const hits = trajectory.freeContacts;
  return IDS.map(id => {
    const record = trajectory.free.get(id);
    const release = record?.freeContact?.releaseSequence;
    const unit = route.livingCycle.units.find(row => row.id === id);
    const hit = hits.findLast(row => row.unitId === id && row.generation === 0
      && row.releaseSequence === release && row.receiverId === SURFACE && row.hostId === HOST && row.cellId === CELL
      && row.mountCount === route.mountCount && row.mountSequence === frame.firstSliceRuntimeMount.mountSequence);
    const gap = record && pointGap(record.position, route.freeMaterialSurface);
    const custody = route.materialIdentity.get(id);
    const scoped = Boolean(record?.freeContact && unit.generation === 0 && custody.owner === 'environment'
      && custody.representation === 'individual' && !route.siltPlateSeat.isSeated(id));
    const contact = Boolean(scoped && hit && Number.isFinite(gap) && gap >= -1e-7 && gap <= 0.002
      && vector(record.position).distanceTo(vector(hit.contactPosition)) <= 0.15);
    return { id, generation: unit.generation, phase: unit.phase, owner: custody.owner,
      release: release ?? null, gap: gap ?? null, hitFrame: hit?.frame ?? null,
      scoped, contact, fresh: contact && hit.frame === frame.frame };
  });
}

function observeEndpoint(game, match) {
  const { route } = game;
  const surface = route.freeMaterialSurface;
  const record = route.siltTrajectory.free.get(match.id);
  const owner = route.materialIdentity.get(match.id);
  const position = record ? [...record.position] : null;
  const velocity = record ? [...record.velocity] : null;
  const offset = position ? vector(position).sub(vector(surface.center)) : null;
  const normalizedRadius = offset ? Math.hypot(...offset.toArray().map((value, i) => value / surface.radii[i])) : null;
  const gradient = offset ? vector(offset.toArray().map((value, i) => value / surface.radii[i] ** 2)) : null;
  const normal = gradient?.lengthSq() ? gradient.normalize() : null;
  const normalVelocity = normal && velocity ? vector(velocity).dot(normal) : null;
  const tangentVelocity = normal && velocity ? vector(velocity).addScaledVector(normal, -normalVelocity).toArray() : null;
  const hit = route.siltTrajectory.freeContacts.findLast(row => row.unitId === match.id && row.frame === match.hitFrame
    && row.releaseSequence === match.release);
  const patchDistance = hit && position ? vector(position).distanceTo(vector(hit.contactPosition)) : null;
  let eligibilityReason = 'within-v10-contact-envelope';
  if (!match.scoped) eligibilityReason = record?.freeContact ? 'scope-or-custody-invalid' : 'no-authenticated-release';
  else if (!hit) eligibilityReason = 'no-authenticated-ingress';
  else if (match.gap === null) eligibilityReason = 'local-normal-ray-has-no-admissible-root';
  else if (match.gap < -1e-7) eligibilityReason = 'penetration-outside-envelope';
  else if (match.gap > 0.002) eligibilityReason = 'gap-outside-envelope';
  else if (patchDistance > 0.15) eligibilityReason = 'outside-original-ingress-patch';
  assert.equal(eligibilityReason === 'within-v10-contact-envelope', match.contact);
  const support = route.normalSupportExperiment;
  return { id: match.id, generation: match.generation, phase: match.phase, custody: owner.owner,
    representation: owner.representation, custodySequence: owner.historySequence, releaseSequence: match.release,
    releaseStep: record?.freeContact?.source ?? null, ingressFrame: match.hitFrame, position, velocity,
    signedNormalGap: match.gap,
    signedCenterRayDistance: normalizedRadius > 0 ? offset.length() * (1 - 1 / normalizedRadius) : null,
    normal: normal?.toArray() ?? null, normalVelocity, tangentVelocity, patchDistance,
    scopedRelease: match.scoped, geometricallyEligible: match.contact, eligibilityReason, freshIngress: match.fresh,
    support: { configured: Boolean(support), pending: support?.pending?.unitId === match.id,
      settlement: support?.result?.settlement?.unitId === match.id ? support.result.settlement.id : null } };
}

function measureStep(game, before, dt, matches) {
  const { frame, route } = game;
  const after = matches.map(item => observeEndpoint(game, item));
  const endpoints = after.map((end, i) => {
    const start = before[i];
    const displacement = start.position && end.position && start.releaseSequence === end.releaseSequence
      ? vector(end.position).sub(vector(start.position)) : null;
    const normalDisplacement = displacement && start.normal ? displacement.dot(vector(start.normal)) : null;
    return { before: start, after: end, displacement: displacement?.toArray() ?? null, normalDisplacement,
      tangentDisplacement: normalDisplacement !== null
        ? displacement.clone().addScaledVector(vector(start.normal), -normalDisplacement).toArray() : null };
  });
  return { hostId: frame.activeHostId, cellId: frame.activeCellId, mountCount: route.mountCount,
    mountSequence: frame.firstSliceRuntimeMount.mountSequence, boundaryId: route.freeMaterialSurface.id,
    frame: frame.frame, substep: frame.runtimeSimulationSubstepIndex, endSimulationSeconds: frame.runtimeSeconds,
    seconds: dt, endpoints };
}

const diagnostics = [];

for (const order of [IDS, [...IDS].reverse()]) {
  test('natural directed release pair in order ' + order.join(' then '), t => {
    const { game, unit } = rig.prepare(t, { padMode: true, flowExperiment: true });
    const { route } = game;
    assert.equal(unit.id, IDS[0]);
    assert.equal(route.freeMaterialSurface.id, SURFACE);
    assert.equal(route.normalSupportExperiment, null);
    rig.tap(game, 'interact');
    assert.equal(route.siltGrip.heldId, null);
    game.stabilize(false);
    const samples = [];
    const synchronized = [];
    const advance = route.advanceSiltTrajectories;
    t.mock.method(route, 'advanceSiltTrajectories', function (dt, state) {
      const before = readiness(game).map(item => observeEndpoint(game, item));
      advance.call(this, dt, state);
      const endpoints = readiness(game);
      samples.push({ frame: state.frame, dt, endpoints });
      synchronized.push(measureStep(game, before, dt, endpoints));
    });
    const launches = order.map(id => {
      const specimen = route.livingCycle.units.find(row => row.id === id);
      for (let i = 0; i < 1200 && !PHASES.includes(specimen.phase); i++) game.step();
      assert.ok(PHASES.includes(specimen.phase));
      assert.equal(specimen.generation, 0);
      acquireFromShelfSide(game, specimen);
      return carryAndLaunch(game, specimen);
    });
    assert.notEqual(launches[0].provenance.releaseSequence, launches[1].provenance.releaseSequence);
    const afterRelease = rig.receipts(game);
    const planned = buildBoundedSimulationSteps(H);
    assert.deepEqual(planned.steps, [H]);
    assert.equal(planned.droppedSeconds, 0);
    for (let i = 0; i < 120; i++) game.step(planned.steps[0], 0, planned.substepCount);
    assert.deepEqual(rig.receipts(game), afterRelease);
    assert.equal(route.materialIdentity.totalMass(), 8);
    const scoped = samples.filter(row => row.endpoints.every(endpoint => endpoint.scoped));
    assert.equal(scoped.length, 122);
    const both = scoped.filter(row => row.endpoints.every(endpoint => endpoint.contact));
    const actualIngress = route.siltTrajectory.freeContacts.filter(hit => IDS.includes(hit.unitId));
    diagnostics.push({ order, boundary: structuredClone(route.freeMaterialSurface), launches, actualIngress,
      bothScopedSamples: scoped.length, simultaneousEligibleSamples: both.length, inventoryQ: 8, samples: synchronized });
    const near = IDS.map(id => {
      const measurements = scoped.map(row => ({ frame: row.frame, endpoint: row.endpoints.find(item => item.id === id) }))
        .filter(row => Number.isFinite(row.endpoint.gap));
      return measurements.reduce((best, item) => !best || Math.abs(item.endpoint.gap) < Math.abs(best.endpoint.gap) ? item : best, null);
    });
    t.diagnostic('SIMULTANEOUS-GATE ' + JSON.stringify({ order, launches, actualIngress,
      sharedMountScopedSamples: scoped.length, coincidentGeometricEligibility: both,
      freshIngressTogether: both.filter(row => row.endpoints.every(endpoint => endpoint.fresh)),
      closestAfterBothRelease: near, final: scoped.at(-1), inventoryQ: 8,
      loadedSupportIntervals: 0, attachmentSettlements: 0 }));
    // This is a mounted eligibility gate. A positive result requires separate
    // live dual support settlement and cannot be converted into attachment.
    assert.equal(both.length, 0, 'The frozen native pair now reaches simultaneous eligibility. Qualify dual support before attachment.');
  });
}
test.after(() => {
  const output = process.env.BLOB_PI08_SYNCHRONIZED_REPORT;
  if (output) writeFileSync(output, JSON.stringify({ protocol: 'w15-v11-pi08-contact-observation-1', diagnostics }) + '\n');
});
