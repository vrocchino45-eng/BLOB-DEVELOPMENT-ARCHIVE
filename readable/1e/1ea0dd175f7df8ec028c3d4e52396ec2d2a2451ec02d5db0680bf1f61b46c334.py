from pathlib import Path
import json, hashlib, sys
root=Path(sys.argv[1]); repo=root/'pi08'
frozen=root/'evidence/v16/pi08/FROZEN-POCKET.json'
assert hashlib.sha256(frozen.read_bytes()).hexdigest()==Path(str(frozen)+'.sha256').read_text().strip()
site=json.loads(frozen.read_bytes())['site']
def patch_file(rel, operations):
    path=repo/rel
    original=path.read_bytes()
    nl='\r\n' if b'\r\n' in original else '\n'
    data=original.decode()
    for old,new in operations:
        old=old.replace('\n',nl);new=new.replace('\n',nl)
        assert data.count(old)==1,(rel,old)
        data=data.replace(old,new,1)
    path.write_bytes(data.encode())

recipe='public/data/routes/siltPressureRouteCircuit_HC012A.json'
defn=json.dumps(site, separators=(',', ': '))
patch_file(recipe,[('  "hcCrawlableSurfaceProof": {','  "waitingPocketTrial": '+defn+',\n  "hcCrawlableSurfaceProof": {')])

path='src/contact/SiltTrajectoryMemory.js'
helper=(root/'pocket-geometry.txt').read_text(encoding='utf-8-sig').strip()+'\n\n'
patch_file(path,[('export class SiltTrajectoryMemory {',helper+'export class SiltTrajectoryMemory {'),
('advance(id,dt,nativePoint,resistance=null,contact=null,support=null){','advance(id,dt,nativePoint,resistance=null,contact=null,support=null,pocket=null){'),
('    let normalSupport;\n    const radiusSquared','    let normalSupport;\n    let pocketMotion;\n    let insidePocket = pocket?.inside ?? false;\n    const radiusSquared'),
('      const impact = surface ? this.resolveFreeContact(record, id, surface, contact.step, microstep, step, stepMove) : null;',
'''      const candidate = pocket && !pocketMotion?.separated
        ? resolveWaitingPocket(record.position, nativeVelocity, step, pocket.geometry, insidePocket) : null;
      if (candidate) {
        insidePocket = candidate.inside;
        pocketMotion = { ...candidate, ingress: pocketMotion?.ingress ?? candidate.ingress,
          impacts: [...(pocketMotion?.impacts ?? []), ...(candidate.impact ? [candidate.impact] : [])] };
      }
      const impact = !candidate?.position && surface
        ? this.resolveFreeContact(record, id, surface, contact.step, microstep, step, stepMove) : null;
      if (candidate?.velocity) record.velocity = candidate.velocity;'''),
('      record.position = impact?.position ?? vec(record.position, stepMove);\n      this.history.get(id).travelDistance += impact?.distance ?? length(stepMove);',
'''      const positionBefore = record.position;
      record.position = candidate?.position ?? impact?.position ?? vec(record.position, stepMove);
      this.history.get(id).travelDistance += candidate?.position ? length(subtract(record.position, positionBefore))
        : impact?.distance ?? length(stepMove);'''),
('    return normalSupport ? { ...motion, normalSupport } : motion;',
 '    return pocketMotion ? { ...motion, pocketMotion } : normalSupport ? { ...motion, normalSupport } : motion;')])
path='src/routes/SiltPressureRouteSystem.js'
methods=(root/'pocket-route.txt').read_text(encoding='utf-8-sig').rstrip()+'\n\n'
patch_file(path,[
('    normalSupportExperiment = null, normalSupportStepSeconds = NORMAL_SUPPORT.h, dualNormalSupportExperiment = null }) {',
 '    normalSupportExperiment = null, normalSupportStepSeconds = NORMAL_SUPPORT.h, dualNormalSupportExperiment = null,\n    waitingPocketTrial = null }) {'),
('    this.flowExperiment = flowExperiment;',
 '''    const pocketDefinition = recipeDataSystem?.data?.siltPressureRouteCircuit?.waitingPocketTrial;
    this.waitingPocket = ['supported', 'unsupported'].includes(waitingPocketTrial) && pocketDefinition
      ? { mode: waitingPocketTrial, active: null, lastMotion: null, lastExit: null,
        geometry: { ...pocketDefinition, axis: new THREE.Vector3().fromArray(pocketDefinition.mouthAxis).normalize().toArray() } }
      : null;
    this.flowExperiment = flowExperiment;'''),
('  onRuntimeUnmount(frameState) {\n    if (this.dualNormalSupport) {',
 '  onRuntimeUnmount(frameState) {\n    this.closeWaitingPocket("unmounted", this.readHeldMotionStep(frameState));\n    if (this.dualNormalSupport) {'),
('        this.siltTrajectory.beginHold(best.unit.id, this.siltGrip.position);',
 '''        if (this.waitingPocket?.active?.unitId === best.unit.id) {
          this.closeWaitingPocket('reacquired', this.readHeldMotionStep(frameState));
        }
        this.siltTrajectory.beginHold(best.unit.id, this.siltGrip.position);'''),
('  advanceSiltTrajectories(dt, frameState) {',methods+'  advanceSiltTrajectories(dt, frameState) {'),
('      const motion = this.siltTrajectory.advance(unit.id, dt, nativePoint,\n        resistance?.receiverId === unit.id ? resistance : null, contact, support);\n      resolved.set(unit.id, motion);',
 '''      const pocket = this.advanceWaitingPocket(unit, contact?.step, frameState);
      const motion = this.siltTrajectory.advance(unit.id, dt, nativePoint,
        resistance?.receiverId === unit.id ? resistance : null, contact, support, pocket);
      if (pocket) this.publishWaitingPocketMotion(motion?.pocketMotion, contact.step);
      resolved.set(unit.id, motion);''')])

