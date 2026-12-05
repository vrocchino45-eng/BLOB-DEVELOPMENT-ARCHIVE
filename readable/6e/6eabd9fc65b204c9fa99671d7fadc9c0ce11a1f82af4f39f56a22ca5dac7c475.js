import { resolveSiltPairImpact, siltPairFixture, siltPairIds } from './SiltPairMomentum.js';
import { HC031W2A4_MAX_STEP_SECONDS } from '../core/BoundedSimulationCatchUp.js';

/**
 * LS1D1D2O1 — bounded route-local kinematic history for individual Silt grains.
 *
 * The native LS1B cycle remains the ecology clock and phase authority. A
 * released (unseated) grain keeps its last world-local position and a bounded
 * directional drift; the native point is a spring attractor, NEVER a teleport.
 * This module owns released trajectories, including explicitly authored free contact.
 */
const finite3 = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const vec = (a,b) => a.map((n,i)=>n+b[i]);
const subtract = (a,b)=>a.map((n,i)=>n-b[i]);
const length = a=>Math.hypot(...a);
const scale = (a,s)=>a.map(n=>n*s);
const limit = (v,max) => {const n=length(v);return n>max ? scale(v,max/n):v;};
const round = n=>Number(n.toFixed(4));
const roundVec = a => a.map(round);
const pulseImpulse = displacement => Math.min(1.35, 0.55 + displacement * 2.1);

const CONTACT_EPSILON = 1e-7;
const MAX_MICROSTEP_SECONDS = 0.025;
const CONTACT_HISTORY_LIMIT = 32;
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);

function sweepIngress(position, move, { center, radii }) {
  const offset = subtract(position, center).map((n, i) => n / radii[i]);
  const travel = move.map((n, i) => n / radii[i]);
  const a = dot(travel, travel);
  const b = dot(offset, travel);
  const c = dot(offset, offset) - 1;
  const discriminant = b * b - a * c;
  if (c < -CONTACT_EPSILON || a === 0 || b >= 0 || discriminant <= 0) return null;
  const fraction = Math.max(0, (-b - Math.sqrt(discriminant)) / a);
  if (fraction > 1) return null;
  const point = vec(position, scale(move, fraction));
  const gradient = subtract(point, center).map((n, i) => n / radii[i] ** 2);
  return { fraction, point, normal: scale(gradient, 1 / length(gradient)) };
}

// The near root is the signed travel from a point to the authored ellipsoid
// along its outward normal. The stable form avoids subtracting close roots.
function ellipsoidNormalTravel(point, normal, center, radii) {
  const offset = subtract(point, center).map((n, i) => n / radii[i]);
  const axis = normal.map((n, i) => n / radii[i]);
  const a = dot(axis, axis);
  const b = dot(offset, axis);
  const c = dot(offset, offset) - 1;
  const discriminant = b * b - a * c;
  return b > 0 && discriminant >= 0 ? -c / (b + Math.sqrt(discriminant)) : null;
}

function ellipsoidNormal(point, center, radii) {
  const gradient = subtract(point, center).map((n, i) => n / radii[i] ** 2);
  const magnitude = length(gradient);
  return magnitude > 0 && Number.isFinite(magnitude) ? scale(gradient, 1 / magnitude) : null;
}

// One opt-in, open spherical cup. The grain follows a swept line to the wall
// and then moves along the sphere at its post-impact tangential speed.
function resolveWaitingPocket(position, velocity, dt, geometry, inside) {
  const { center, axis, radius, mouthOffset } = geometry;
  const start = subtract(position, center);
  const axial = dot(start, axis);
  const axialSpeed = dot(velocity, axis);
  let entry = null;
  let relative = start;
  let seconds = dt;

  if (!inside) {
    if (axial < mouthOffset || axialSpeed >= 0) return null;
    const entryTime = (mouthOffset - axial) / axialSpeed;
    if (entryTime < 0 || entryTime > dt) return null;
    relative = vec(start, scale(velocity, entryTime));
    if (dot(relative, relative) >= radius ** 2) return null;
    entry = vec(center, relative);
    seconds -= entryTime;
  }
  const c = dot(relative, relative) - radius ** 2;
  if (c > CONTACT_EPSILON) return { inside: false, ingress: entry, separated: true };
  const a = dot(velocity, velocity);
  const b = dot(relative, velocity);
  const root = Math.sqrt(Math.max(0, b ** 2 - a * Math.min(c, 0)));
  const hitTime = a > 0 ? (b > 0 ? -Math.min(c, 0) / (b + root) : (root - b) / a) : Infinity;
  const exitTime = axialSpeed > 0 ? Math.max(0, (mouthOffset - dot(relative, axis)) / axialSpeed) : Infinity;
  const unconstrainedEnd = vec(position, scale(velocity, dt));
  if (exitTime <= Math.min(hitTime, seconds)) {
    return { inside: false, ingress: entry, separated: true, position: unconstrainedEnd, velocity };
  }
  if (hitTime > seconds) {
    return { inside: true, ingress: entry, position: unconstrainedEnd, velocity };
  }

  const hit = vec(relative, scale(velocity, hitTime));
  const n = scale(hit, 1 / length(hit));
  const outward = Math.max(0, dot(velocity, n));
  const tangent = subtract(velocity, scale(n, outward));
  const speed = length(tangent);
  const remaining = seconds - hitTime;
  const angle = speed * remaining / radius;
  const direction = speed ? scale(tangent, 1 / speed) : [0, 0, 0];
  const normalProjection = dot(n, axis);
  const tangentProjection = dot(direction, axis);
  const axialAmplitude = Math.hypot(normalProjection, tangentProjection);
  // First outward crossing of the mouth on the circular arc.
  let exitAngle = Infinity;
  if (angle > 0 && radius * axialAmplitude > mouthOffset) {
    const peak = Math.atan2(tangentProjection, normalProjection);
    exitAngle = peak - Math.acos(mouthOffset / (radius * axialAmplitude));
    if (exitAngle < -1e-12) exitAngle += 2 * Math.PI;
    exitAngle = Math.max(0, exitAngle);
  }
  const separated = exitAngle <= angle;
  const endAngle = separated ? exitAngle : angle;
  const endNormal = vec(scale(n, Math.cos(endAngle)), scale(direction, Math.sin(endAngle)));
  const exitVelocity = scale(vec(scale(n, -Math.sin(endAngle)), scale(direction, Math.cos(endAngle))), speed);
  const arcEnd = vec(center, scale(endNormal, radius));
  const end = separated ? vec(arcEnd, scale(exitVelocity, remaining - endAngle * radius / speed)) : arcEnd;
  const impulse = subtract(exitVelocity, velocity);
  return { inside: !separated, ingress: entry, separated, position: end, velocity: exitVelocity,
    impact: { position: vec(center, hit), normal: scale(n, -1), incomingVelocity: velocity,
      outgoingVelocity: exitVelocity, specificImpulse: impulse, outwardSpeedRemoved: outward,
      specificKineticChange: (dot(exitVelocity, exitVelocity) - a) / 2,
      arcLength: endAngle * radius } };
}

export class SiltTrajectoryMemory {
  constructor({ maxUnits=8, spring=0.44, drag=0.74, maxSpeed=2.1, maxAcceleration=1.8, pairExperiment=null }={}) {
    this.maxUnits=maxUnits;
    this.spring=spring;
    this.drag=drag;
    this.maxSpeed=maxSpeed;
    this.maxAcceleration=maxAcceleration;
    this.held=new Map();
    this.free=new Map();
    this.history=new Map();
    this.releases=0;
    this.reacquisitions=0;
    this.sequence=0;
    this.lastEvent='none';
    this.freeContacts = [];
    this.pairFixture = siltPairFixture(pairExperiment);
    this.pairLatch = null;
    this.pairContacts = this.pairFixture ? [] : null;
  }
  beginHold(id, position) {
    if(typeof id!=='string'||!finite3(position)) return false;
    if(!this.history.has(id)) {
      if(this.history.size>=this.maxUnits)return false;
      this.history.set(id,{releases:0,travelDistance:0,maxNativeDeviation:0});
    }
    if(this.free.delete(id)) this.reacquisitions++;
    if (this.pairLatch && siltPairIds.includes(id)) this.clearPairContact();
    this.held.set(id,{position:[...position],velocity:[0,0,0],pulse:[0,0,0],pulseAge:Infinity});
    return true;
  }
  sampleHeld(id, position, dt, {pulseDirection=null, pulseDisplacement=0, braced=false}={}) {
    const track=this.held.get(id);
    if(!track||!finite3(position)) return;
    const step=Number.isFinite(dt) ? Math.max(0,Math.min(dt,0.1)) : 0;
    if(step>0.0001){
      const movement=limit(scale(subtract(position,track.position),1/step),this.maxSpeed);
      track.velocity=vec(scale(track.velocity,0.78),scale(movement,0.22));
      track.pulseAge+=step;
    }
    if(!braced&&pulseDisplacement>0.001&&finite3(pulseDirection)&&length(pulseDirection)>.001){
      // A Pulse *already accepted* by the grip supplies directional release
      // memory. It does not impart a force to any other gameplay subsystem.
      track.pulse=scale(limit(pulseDirection,1),pulseImpulse(pulseDisplacement));
      track.pulseAge=0;
    }
    track.position=[...position];
  }
  cancelHold(id){ this.held.delete(id); }
  release(id, position, {reason='deliberate-release', releaseContext=null, directedPulse=null, freeContactSource=null}={}) {
    if(typeof id!=='string'||!finite3(position)||!this.history.has(id)||!this.held.has(id))return null;
    if(!this.free.has(id)&&this.free.size>=this.maxUnits)return null;
    if (directedPulse && (!finite3(directedPulse.direction) || Math.abs(length(directedPulse.direction) - 1) > 1e-6
      || !Number.isFinite(directedPulse.displacement) || directedPulse.displacement < 0)) return null;

    const track=this.held.get(id);
    const recentPulse=track.pulseAge<5
      ? scale(track.pulse,Math.exp(-Math.max(0,track.pulseAge)*0.25)) : [0,0,0];
    // An explicit launch supplies the one Pulse impulse for this release.
    const impulse = directedPulse ? scale(directedPulse.direction, pulseImpulse(directedPulse.displacement)) : recentPulse;
    const velocity=limit(vec(track.velocity,impulse),this.maxSpeed);
    this.held.delete(id);
    // No duplicated records: one unit has exactly one trajectory authority.
    const record = {position:[...position],velocity,seconds:0,nearNative:false,nativeError:null,releaseReason:reason};
    if (releaseContext && reason === 'deliberate-release') record.releaseContext = releaseContext;
    if (directedPulse && freeContactSource) {
      record.freeContact = { source: { ...freeContactSource }, releaseSequence: this.sequence + 1,
        step: freeContactSource, touching: false };
    }
    this.free.set(id, record);
    this.history.get(id).releases++;
    this.releases++;this.sequence++;this.lastEvent='released';
    return {outcome:'released-with-trajectory',unitId:id,
      position:roundVec(position),velocity:roundVec(velocity),reason,
      noMaterialTransfer:true,progressionCredit:false};
  }
  readCurrentReleasePosition(id, generation, mountCount) {
    const record = this.free.get(id);
    const context = record?.releaseContext;
    return context && context.generation === generation && context.mountCount === mountCount
      ? [...record.position] : null;
  }

  resolveFreeContact(record, unitId, surface, step, microstep, dt, move) {
    const { center, radii } = surface;
    const contact = record.freeContact;
    const offset = subtract(record.position, center).map((n, i) => n / radii[i]);
    if (dot(offset, offset) > 1 + 8 * CONTACT_EPSILON) contact.touching = false;
    const impact = sweepIngress(record.position, move, surface);
    if (!impact) return null;
    const incomingVelocity = record.velocity;
    const inwardSpeed = -dot(incomingVelocity, impact.normal);
    if (inwardSpeed <= CONTACT_EPSILON) return null;
    record.velocity = vec(incomingVelocity, scale(impact.normal, inwardSpeed));
    if (!contact.touching) {
      const deduplicationId = [step.hostId, step.cellId, step.mountSequence, step.mountCount, step.frame,
        step.substep, microstep, unitId, step.generation, contact.releaseSequence, surface.id].join(':');
      this.freeContacts.push({ unitId, ...step, releaseSequence: contact.releaseSequence,
        receiverId: surface.id, microstep, contactPosition: impact.point, normal: impact.normal,
        incomingVelocity, inwardSpeedRemoved: inwardSpeed, response: 'accepted-stop-inward',
        deduplicationId });
      if (this.freeContacts.length > CONTACT_HISTORY_LIMIT) this.freeContacts.shift();
    }
    contact.touching = true;
    const along = scale(record.velocity, dt * (1 - impact.fraction));
    return { position: vec(vec(impact.point, scale(impact.normal, CONTACT_EPSILON)), along),
      distance: length(move) * impact.fraction + length(along) };
  }


  nativeVelocity(record, nativePoint, resistance, radiusSquared, step) {
    const delta=subtract(nativePoint,record.position);
    const accel=limit(subtract(scale(delta,this.spring),scale(record.velocity,this.drag)),this.maxAcceleration);
    let velocity=limit(vec(record.velocity,scale(accel,step)),this.maxSpeed);
    if (resistance) {
      const offset = subtract(record.position, resistance.center);
      const separationSquared = offset[0] ** 2 + offset[1] ** 2 + offset[2] ** 2;
      if (separationSquared < radiusSquared) {
        // Extra drag falls to zero at the boundary. A positive scalar
        // preserves heading and leaves the native spring and speed cap intact.
        const rate = resistance.rate * (1 - separationSquared / radiusSquared);
        velocity = scale(velocity, Math.exp(-rate * step));
      }
    }
    return velocity;
  }

  clearPairContact() {
    this.pairLatch = null;
  }

  pairMember(entry, id) {
    const record = this.free.get(id);
    const { contact, phase, custody, seated } = entry ?? {};
    const step = contact?.step;
    const source = record?.freeContact?.source;
    const previous = record?.freeContact?.step;
    if (entry?.id !== id || !record || this.held.has(id) || seated || custody !== 'environment'
      || !this.pairFixture.phases.includes(phase) || !finite3(record.position) || !finite3(record.velocity)
      || !finite3(entry.nativePoint) || !step || !source || !previous
      || step.hostId !== this.pairFixture.hostId || step.cellId !== this.pairFixture.cellId
      || !['frame', 'substep', 'mountCount', 'mountSequence', 'generation'].every(k => Number.isSafeInteger(step[k]) && step[k] >= 0)
      || !['hostId', 'cellId', 'mountCount', 'mountSequence', 'generation'].every(k => step[k] === source[k])) return null;
    const releaseSequence = record.freeContact.releaseSequence;
    if (!Number.isSafeInteger(releaseSequence) || releaseSequence < 1) return null;
    const after = (a, b) => a.frame > b.frame || (a.frame === b.frame && a.substep > b.substep);
    const releaseStep = record.seconds === 0 && step.frame === source.frame && step.substep === source.substep;
    if (!releaseStep && (!after(step, source) || !after(step, previous))) return null;
    const { resistance } = entry;
    return { ...entry, record, step, source, releaseSequence, mass: this.pairFixture.masses[id],
      radius: this.pairFixture.radii[id], radiusSquared: resistance ? resistance.radius ** 2 : 0 };
  }

  advancePair(dt, entries, rigidFrame) {
    const fixture = this.pairFixture;
    if (!fixture || rigidFrame !== true || !Number.isFinite(dt) || dt <= 1e-8 || dt > HC031W2A4_MAX_STEP_SECONDS
      || !Array.isArray(entries) || entries.length !== siltPairIds.length) return null;
    const members = siltPairIds.map(id => this.pairMember(entries.find(entry => entry.id === id), id));
    if (members.some(member => !member)) return null;
    const [a, b] = members;
    if (!['frame', 'substep', 'mountCount', 'mountSequence'].every(k => a.step[k] === b.step[k])
      || a.releaseSequence === b.releaseSequence) return null;
    const key = JSON.stringify([fixture.id, a.step.hostId, a.step.cellId, a.step.mountSequence, a.step.mountCount,
      ...members.map(member => [member.id, member.step.generation, member.releaseSequence])]);
    if (this.pairLatch?.key !== key) this.pairLatch = { key, armed: true };
    for (const member of members) member.record.freeContact.step = member.step;

    let left = dt;
    let microstep = 0;
    while (left > 1e-8) {
      const seconds = Math.min(left, MAX_MICROSTEP_SECONDS);
      left -= seconds;
      const native = members.map(member => this.predictPairMember(member, seconds));
      const separation = length(subtract(native[0].position, native[1].position));
      if (separation > a.radius + b.radius + fixture.separationMargin) this.pairLatch.armed = true;
      const candidate = this.pairLatch.armed && resolveSiltPairImpact(native[0], native[1], seconds, fixture.restitution, fixture.friction);
      const impact = candidate && candidate.velocities.every(v => length(v) <= this.maxSpeed)
        && !native.some((body, index) => this.fixedSurfacePrecedes(body, members[index].contact.surface, seconds, candidate.time));
      if (impact) {
        this.applyPairContact(members, native, candidate, seconds, microstep);
      } else {
        for (const [index, member] of members.entries()) {
          member.record.velocity = native[index].velocity;
          this.advancePairMember(member, seconds, microstep);
        }
      }
      for (const member of members) member.record.seconds += seconds;
      microstep++;
    }
    return new Map(members.map(member => [member.id, this.finishAdvance(member.id, member.record, member.nativePoint)]));
  }

  predictPairMember(member, seconds) {
    const { record, nativePoint, resistance, radiusSquared, mass, radius } = member;
    return { position: record.position, beforeNativeVelocity: record.velocity, mass, radius,
      velocity: this.nativeVelocity(record, nativePoint, resistance, radiusSquared, seconds) };
  }

  fixedSurfacePrecedes(body, surface, seconds, time) {
    if (!surface) return false;
    const hit = sweepIngress(body.position, scale(body.velocity, seconds), surface);
    return Boolean(hit && -dot(body.velocity, hit.normal) > CONTACT_EPSILON
      && hit.fraction * seconds <= time + this.pairFixture.fixedSurfaceWindow);
  }

  advancePairMember(member, seconds, microstep, travelBefore = 0) {
    const { record, contact, step, id } = member;
    const move = scale(record.velocity, seconds);
    const fixed = contact.surface ? this.resolveFreeContact(record, id, contact.surface, step, microstep, seconds, move) : null;
    record.position = fixed?.position ?? vec(record.position, move);
    this.history.get(id).travelDistance += travelBefore + (fixed?.distance ?? length(move));
  }

  applyPairContact(members, native, result, seconds, microstep) {
    // The entire pair was validated before either position or velocity changes.
    for (const [i, { record }] of members.entries()) {
      record.position = result.positions[i];
      record.velocity = result.velocities[i];
    }
    const { step, radius } = members[0];
    this.pairLatch.armed = false;
    const event = {
      ...step, microstep, microstepSeconds: seconds, contactSeconds: result.time,
      fixture: this.pairFixture.id, revision: this.pairFixture.revision,
      ...(this.pairFixture.restitution === undefined ? {} : { restitution: this.pairFixture.restitution,
        restitutionAdmissionRevision: this.pairFixture.restitutionAdmissionRevision }),
      ...(result.friction ? { impactFriction: result.friction, frictionAdmissionRevision: this.pairFixture.frictionAdmissionRevision } : {}),
      id: [this.pairLatch.key, step.frame, step.substep, microstep].join(':'),
      kind: 'accepted-silt-pair', actualRecipientIds: members.map(member => member.id),
      normal: result.normal, point: vec(result.positions[0], scale(result.normal, radius)),
      impulse: result.impulse, momentumBefore: result.momentumBefore, momentumAfter: result.momentumAfter,
      kineticEnergyBefore: result.energyBefore, kineticEnergyAfter: result.energyAfter,
      kineticEnergyLost: Math.max(0, result.energyBefore - result.energyAfter),
      units: members.map(({ id, step, mass, radius, releaseSequence, source }, i) => ({
        id, generation: step.generation, releaseSequence, releaseFrame: source.frame, releaseSubstep: source.substep,
        mass, radius, startingPosition: [...native[i].position], contactPosition: [...result.positions[i]],
        beforeNativeVelocity: [...native[i].beforeNativeVelocity], incomingVelocity: [...native[i].velocity],
        outgoingVelocity: [...result.velocities[i]]
      })),
      inventoryTransferred: false, progressionCredit: false, hostReceipt: false
    };
    this.pairContacts.push(event);
    if (this.pairContacts.length > CONTACT_HISTORY_LIMIT) this.pairContacts.shift();
    // Remaining travel keeps the original PI03 owner and native step length.
    for (const [i, member] of members.entries()) {
      this.advancePairMember(member, seconds - result.time, microstep, length(native[i].velocity) * result.time);
    }
  }

  resolveNormalSupport(record, unitId, surface, step, seconds, nativeVelocity, support) {
    const { config, mode, request, last, confirmBoundary } = support;
    const freeContact = record.freeContact;
    if (!surface || !freeContact || Math.abs(seconds - config.h) > config.stepError
      || unitId !== config.unitId || step.generation !== config.generation
      || request.releaseSequence !== freeContact.releaseSequence) return { reason: 'unsupported-contact' };
    const scopeFields = ['hostId', 'cellId', 'mountCount', 'mountSequence', 'generation'];
    const ingress = this.freeContacts.findLast(row => row.unitId === unitId
      && row.receiverId === surface.id && row.releaseSequence === freeContact.releaseSequence
      && scopeFields.every(key => row[key] === step[key] && row[key] === freeContact.source[key]));
    const predecessor = last ?? ingress;
    const consecutive = predecessor && ((step.frame === predecessor.frame && step.substep === predecessor.substep + 1)
      || (step.frame === predecessor.frame + 1 && step.substep === 0));
    if (!ingress || !consecutive || (last && last.releaseSequence !== freeContact.releaseSequence)
      || length(subtract(record.position, ingress.contactPosition)) > config.patchDistance) {
      return { reason: 'unsupported-contact' };
    }
    const { center, radii } = surface;
    const start = record.position;
    const normal = ellipsoidNormal(start, center, radii);
    if (!normal || !finite3(request.normal) || length(subtract(normal, request.normal)) > config.normalError) {
      return { reason: 'invalid-normal' };
    }
    const startReach = ellipsoidNormalTravel(start, normal, center, radii);
    const startGap = startReach === null ? null : -startReach;
    // A consecutive free-control step may start inside the one omitted surface.
    // This exception follows an accepted free step and never admits a support reaction.
    const continuingFreeControl = mode === 'free-control' && last?.mode === mode;
    if (startGap === null || startGap > config.gap || (!continuingFreeControl && startGap < -config.penetration)) {
      return { reason: 'unsupported-contact' };
    }

    const { mass } = config;
    const appliedForce = scale(normal, request.force);
    const appliedImpulse = scale(appliedForce, seconds);
    const trialVelocity = vec(nativeVelocity, scale(appliedImpulse, 1 / mass));
    const trialEnd = vec(start, scale(trialVelocity, seconds));
    // Keeping the tangential trial untouched, solve the ellipsoid along this
    // one normal. Use the required normal velocity change to measure impulse.
    const travel = ellipsoidNormalTravel(trialEnd, normal, center, radii);
    if (travel === null || (mode === 'free-control' && travel <= 0)) return { reason: 'unsupported-contact' };
    const correction = mode === 'supported' ? Math.max(0, travel) / seconds : 0;
    const outgoingVelocity = vec(trialVelocity, scale(normal, correction));
    const reactionImpulse = scale(subtract(outgoingVelocity, trialVelocity), mass);
    const displacement = scale(outgoingVelocity, seconds);
    const end = vec(start, displacement);
    const endNormal = ellipsoidNormal(end, center, radii);
    const endOffset = subtract(end, center).map((n, i) => n / radii[i]);
    const endLevel = dot(endOffset, endOffset);
    const normalCosine = endNormal ? dot(normal, endNormal) : null;
    if (mode === 'supported' && (normalCosine === null || normalCosine < config.normalCosine)) {
      return { reason: 'normal-sweep-out-of-range', measuredCosine: normalCosine, minimumCosine: config.normalCosine,
        startGap, trialNormalTravel: travel, normal, endNormal };
    }
    if (length(subtract(end, ingress.contactPosition)) > config.patchDistance || length(outgoingVelocity) > this.maxSpeed
      || (mode === 'supported' && endLevel < 1 - config.surfaceError)
      || (correction > 0 && Math.abs(endLevel - 1) > config.surfaceError)
      || (mode === 'supported' && request.force < 0 && length(reactionImpulse) <= config.balanceError)) {
      return { reason: 'unsupported-contact' };
    }

    const velocityBefore = record.velocity;
    const nativeImpulse = scale(subtract(nativeVelocity, velocityBefore), mass);
    const momentumChange = scale(subtract(outgoingVelocity, velocityBefore), mass);
    const momentumResidual = subtract(momentumChange, vec(vec(nativeImpulse, appliedImpulse), reactionImpulse));
    const reactionForce = scale(reactionImpulse, 1 / seconds);
    const boundaryDisplacement = confirmBoundary();
    if (!boundaryDisplacement) return { reason: 'interrupted' };

    // The stationary boundary datum is checked twice by the route. Keep
    // specimen work and discrete integration adjustment separately observable.
    const supportWork = dot(reactionForce, boundaryDisplacement);
    const specimenReactionWork = dot(reactionForce, displacement);
    const appliedWork = dot(appliedForce, displacement);
    const kineticChange = mass / 2 * (dot(outgoingVelocity, outgoingVelocity) - dot(velocityBefore, velocityBefore));
    const midpoint = scale(vec(velocityBefore, outgoingVelocity), 0.5);
    const nativeMidpointWork = dot(nativeImpulse, midpoint);
    const rawWorkDifference = kineticChange - nativeMidpointWork - appliedWork - supportWork;
    const discreteWorkAdjustment = dot(vec(appliedImpulse, reactionImpulse), midpoint) - appliedWork - supportWork;
    const workResidual = rawWorkDifference - discreteWorkAdjustment;
    if (length(momentumResidual) > config.balanceError || Math.abs(workResidual) > config.balanceError
      || Math.abs(rawWorkDifference) > config.rawWorkError) return { reason: 'mechanical-accounting' };

    return { reason: 'settled', settlement: {
      fixture: config.revision, mode, ...step, microstep: 0, receiverId: surface.id,
      unitId, releaseSequence: freeContact.releaseSequence, ingressId: ingress.deduplicationId,
      id: [config.revision, ...scopeFields.map(key => step[key]), unitId, freeContact.releaseSequence,
        step.frame, step.substep, 0, surface.id].join(':'),
      seconds, mass, normal, startGap, endLevel, appliedForce, appliedImpulse, reactionForce, reactionImpulse,
      startPosition: [...start], endPosition: end, velocityBefore: [...velocityBefore], nativeVelocity,
      trialVelocity, outgoingVelocity, nativeImpulse, momentumChange, momentumResidual,
      displacement, boundaryDisplacement, appliedWork, supportWork, specimenReactionWork,
      kineticChange, nativeMidpointWork, rawWorkDifference, discreteWorkAdjustment, workResidual
    } };
  }

  advanceDualNormalSupport(seconds, entries) {
    if (seconds !== 0.0125 || !Array.isArray(entries) || entries.length !== 2
      || new Set(entries.map(entry => entry.id)).size !== 2 || this.pairFixture) return { reason: 'invalid-dual-request' };
    const members = [];
    for (const { id, contact, support, resistance, nativePoint } of entries) {
      const record = this.free.get(id);
      const previous = record?.freeContact?.step;
      const { step, surface } = contact ?? {};
      if (!record || !previous || !step || !surface || !support || !finite3(nativePoint)) {
        return { reason: 'unsupported-contact' };
      }
      const sameScope = ['hostId', 'cellId', 'mountCount', 'mountSequence', 'generation']
        .every(key => previous[key] === step[key]);
      const later = step.frame > previous.frame || (step.frame === previous.frame && step.substep > previous.substep);
      if (!sameScope || !later) return { reason: 'stale-or-duplicate-endpoint' };
      if (members.length) {
        const first = members[0];
        if (first.surface !== surface || first.support.mode !== support.mode
          || !['hostId', 'cellId', 'mountCount', 'mountSequence', 'frame', 'substep'].every(key => first.step[key] === step[key])) {
          return { reason: 'incompatible-dual-scope' };
        }
      }
      const native = this.nativeVelocity(record, nativePoint, resistance, resistance ? resistance.radius ** 2 : 0, seconds);
      const result = this.resolveNormalSupport(record, id, surface, step, seconds, native, support);
      if (!result.settlement) return { reason: result.reason, rejectedUnitId: id };
      members.push({ id, record, step, surface, nativePoint, support, settlement: result.settlement });
    }
    const [a, b] = members;
    const sum = key => vec(a.settlement[key], b.settlement[key]);
    const momentumChange = sum('momentumChange');
    const appliedImpulse = sum('appliedImpulse');
    const nativeImpulse = sum('nativeImpulse');
    const reactionImpulse = sum('reactionImpulse');
    const momentumResidual = subtract(momentumChange, vec(vec(nativeImpulse, appliedImpulse), reactionImpulse));
    const sumScalar = key => a.settlement[key] + b.settlement[key];
    const appliedWork = sumScalar('appliedWork');
    const supportWork = sumScalar('supportWork');
    const kineticChange = sumScalar('kineticChange');
    const nativeMidpointWork = sumScalar('nativeMidpointWork');
    const discreteWorkAdjustment = sumScalar('discreteWorkAdjustment');
    const workResidual = kineticChange - nativeMidpointWork - appliedWork - supportWork - discreteWorkAdjustment;
    if (length(momentumResidual) > a.support.config.balanceError || Math.abs(workResidual) > a.support.config.balanceError) {
      return { reason: 'dual-mechanical-accounting' };
    }
    // Recheck both contacts after both solves. Neither trajectory has changed.
    if (members.some(member => !member.support.confirmBoundary())) return { reason: 'interrupted' };
    const motions = new Map();
    for (const { id, record, step, nativePoint, settlement } of members) {
      record.freeContact.step = step;
      record.position = settlement.endPosition;
      record.velocity = settlement.outgoingVelocity;
      record.seconds += seconds;
      this.history.get(id).travelDistance += length(settlement.displacement);
      motions.set(id, this.finishAdvance(id, record, nativePoint));
    }
    return { reason: 'settled', settlements: members.map(member => member.settlement), motions,
      combined: { seconds, momentumChange, nativeImpulse, appliedImpulse, reactionImpulse, momentumResidual,
        appliedWork, supportWork, kineticChange, nativeMidpointWork, discreteWorkAdjustment, workResidual } };
  }

  advance(id,dt,nativePoint,resistance=null,contact=null,support=null,pocket=null){
    const record=this.free.get(id);
    if(!record||!finite3(nativePoint))return null;
    // World-space simulation, never an offset drawn from a changing phase.
    // When LS1B changes phase, its native target changes, but the *grain* does
    // not jump. Apply bounded acceleration and a speed limit for any dt.
    let left=Number.isFinite(dt)?Math.max(0,Math.min(dt,0.25)):0;
    let surface = null;
    if (contact && record.freeContact && left > 0) {
      const { step } = contact;
      const { source, step: previous } = record.freeContact;
      if (step.hostId === source.hostId && step.cellId === source.cellId && step.generation === source.generation) {
        const sameMount = step.mountCount === previous.mountCount && step.mountSequence === previous.mountSequence;
        const freshMount = step.mountCount > previous.mountCount && step.mountSequence > previous.mountSequence;
        const newerStep = step.frame > previous.frame || (step.frame === previous.frame && step.substep > previous.substep);
        const releaseStep = sameMount && record.seconds === 0 && step.frame === source.frame && step.substep === source.substep;
        if (!(newerStep && (sameMount || freshMount)) && !releaseStep) {
          return { position: [...record.position], velocity: [...record.velocity], nativeError: record.nativeError,
            seconds: record.seconds, nearNative: record.nearNative };
        }
        record.freeContact.step = step;
        surface = contact.surface;
      }
    }
    let microstep = 0;
    let normalSupport;
    let pocketMotion;
    let insidePocket = pocket?.inside ?? false;
    const radiusSquared = resistance ? resistance.radius ** 2 : 0;
    while(left>1e-8){
      const step=Math.min(left,MAX_MICROSTEP_SECONDS);left-=step;
      const nativeVelocity = this.nativeVelocity(record, nativePoint, resistance, radiusSquared, step);
      if (support && microstep === 0) {
        normalSupport = this.resolveNormalSupport(record, id, surface, contact?.step, step, nativeVelocity, support);
        const settled = normalSupport.settlement;
        if (settled) {
          record.position = settled.endPosition;
          record.velocity = settled.outgoingVelocity;
          this.history.get(id).travelDistance += length(settled.displacement);
          record.seconds += step;
          microstep++;
          continue;
        }
      }
      record.velocity = nativeVelocity;
      const stepMove=scale(record.velocity,step);
      const candidate = pocket && !pocketMotion?.separated
        ? resolveWaitingPocket(record.position, nativeVelocity, step, pocket.geometry, insidePocket) : null;
      if (candidate) {
        insidePocket = candidate.inside;
        pocketMotion = { ...candidate, ingress: pocketMotion?.ingress ?? candidate.ingress,
          impacts: [...(pocketMotion?.impacts ?? []), ...(candidate.impact ? [candidate.impact] : [])] };
      }
      const impact = !candidate?.position && surface
        ? this.resolveFreeContact(record, id, surface, contact.step, microstep, step, stepMove) : null;
      if (candidate?.velocity) record.velocity = candidate.velocity;
      const positionBefore = record.position;
      record.position = candidate?.position ?? impact?.position ?? vec(record.position, stepMove);
      this.history.get(id).travelDistance += candidate?.position ? length(subtract(record.position, positionBefore))
        : impact?.distance ?? length(stepMove);
      microstep++;
      record.seconds+=step;
    }
    const motion = this.finishAdvance(id, record, nativePoint);
    return pocketMotion ? { ...motion, pocketMotion } : normalSupport ? { ...motion, normalSupport } : motion;
  }
  finishAdvance(id, record, nativePoint) {
    const distance=length(subtract(nativePoint,record.position));
    record.nativeError=distance;
    this.history.get(id).maxNativeDeviation=Math.max(distance,this.history.get(id).maxNativeDeviation);
    if(distance<0.22&&!record.nearNative){
      record.nearNative=true;this.sequence++;this.lastEvent='near-native-path';
    }else if(distance>0.32){ record.nearNative=false; }
    return {position:[...record.position],velocity:[...record.velocity],
      nativeError:distance,seconds:record.seconds,nearNative:record.nearNative};
  }
  has(id){return this.free.has(id);}
  get(id){const v=this.free.get(id);return v ? {position:[...v.position],velocity:[...v.velocity]}:null;}
  snapshot(){
    return {pass:'LS1D1D2O1',mode:'native-path-attractor-not-reset',
      maxUnits:this.maxUnits,freeCount:this.free.size,heldSampleCount:this.held.size,
      releases:this.releases,reacquisitions:this.reacquisitions,sequence:this.sequence,
      lastEvent:this.lastEvent,
      ...(this.freeContacts.length ? { freeMaterialContacts: this.freeContacts.slice() } : {}),
      ...(this.pairFixture ? { materialPairExperiment: { fixture: this.pairFixture.id,
        revision: this.pairFixture.revision, contacts: this.pairContacts.slice() } } : {}),
      histories:[...this.history.entries()].map(([unitId,h])=>({unitId,
        releases:h.releases,travelDistance:round(h.travelDistance),
        maxNativeDeviation:round(h.maxNativeDeviation)})),
      units:[...this.free.entries()].map(([unitId,s])=>({
        unitId,position:roundVec(s.position),velocity:roundVec(s.velocity),
        seconds:round(s.seconds),nearNative:s.nearNative,
        nativeError:s.nativeError===null?null:round(s.nativeError),releaseReason:s.releaseReason
      })),materialTransfer:false,chemistryTransfer:false,progressionCredit:false,
      persistsBeyondRegion:false};
  }
}
