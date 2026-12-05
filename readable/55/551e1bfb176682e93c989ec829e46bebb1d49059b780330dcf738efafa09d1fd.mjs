import { createGzip } from 'node:zlib';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Vector3 } from './pi08/node_modules/three/build/three.module.js';
import { SiltPressureRouteSystem } from './pi08/src/routes/SiltPressureRouteSystem.js';
const routeIds = new WeakMap();
let sequence = 0;
const trace = [];
const point = value => value?.toArray ? value.toArray() : value ?? null;
const subjects = ['silt-grain-01', 'silt-grain-02'];
const update = SiltPressureRouteSystem.prototype.update;
function snapshot(route, frame) {
  const { siltGrip, siltTrajectory } = route;
  const coreLocal = route.root.worldToLocal(route.playerRoot.getWorldPosition(new Vector3()));
  return { coreWorld: point(route.playerRoot.getWorldPosition(new Vector3())), coreLocal: point(coreLocal),
    heldId: siltGrip.heldId, heldPosition: siltGrip.position?.slice() ?? null,
    candidateId: frame.siltMaterialAim?.candidateId ?? null, worldAimId: frame.targeting?.targetId ?? frame.targeting?.selectedTargetId ?? null,
    charge: frame.input?.siltLaunchCharge ?? null, release: route.lastMaterialLaunch ?? null,
    totalQ: route.materialIdentity?.totalMass() ?? null,
    specimens: subjects.map(id => {
      const index = route.livingCycle?.units.findIndex(row => row.id === id);
      const unit = route.livingCycle?.units[index];
      if (!unit) return { id };
      const body = route.livingMatterMeshes[index].body;
      const custody = route.materialIdentity.get(id);
      const free = siltTrajectory.free.get(id);
      const hit = siltTrajectory.freeContacts.findLast(row => row.unitId === id
        && row.releaseSequence === free?.freeContact?.releaseSequence);
      return { id, phase: unit.phase, generation: unit.generation, visible: body.visible,
        bodyLocal: point(body.position), bodyWorld: point(route.root.localToWorld(body.position.clone())),
        signedGripMarginLw: siltGrip.range - body.position.distanceTo(coreLocal),
        owner: custody.owner, representation: custody.representation, custodySequence: custody.historySequence,
        seated: route.siltPlateSeat.isSeated(id), free: free ? structuredClone(free) : null, ingress: hit ?? null };
    }) };
}
SiltPressureRouteSystem.prototype.update = function (dt, frame) {
  if (!routeIds.has(this)) routeIds.set(this, ++sequence);
  const before = snapshot(this, frame);
  const result = update.call(this, dt, frame);
  trace.push({ trial: routeIds.get(this), frame: frame.frame,
    substep: frame.runtimeSimulationSubstepIndex, elapsed: frame.runtimeSeconds, dt,
    hostId: frame.activeHostId, cellId: frame.activeCellId, mountCount: this.mountCount,
    mountSequence: frame.firstSliceRuntimeMount?.mountSequence, boundary: this.freeMaterialSurface?.id ?? null,
    input: { stabilize: frame.input?.stabilizeHeld, interact: frame.input?.interactPressed, pulse: frame.input?.pulseHeld },
    before, after: snapshot(this, frame) });
  return result;
};
process.once('beforeExit', async () => {
  const compress = createGzip({ level: 9 });
  const done = pipeline(compress, createWriteStream(process.env.BLOB_W15_V13_HANDLING_TRACE));
  compress.end(JSON.stringify({ revision: '982934a9d2ec076436297a2d67cadd1564f06a09',
    protocol: 'v13 external route observer; v12 mounted fixture', trace }) + '\n');
  await done;
});

