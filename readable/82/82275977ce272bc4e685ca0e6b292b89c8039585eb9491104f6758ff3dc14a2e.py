from pathlib import Path
import json,sys
p=Path(sys.argv[1])/'pi08'
def replace(rel,operations):
 f=p/rel
 content=f.read_bytes()
 nl='\r\n' if content.count(b'\r\n') > content.count(b'\n') / 2 else '\n'
 data=content.decode()
 for old,new in operations:
  old=old.replace('\n',nl)
  assert data.count(old)==1,(rel,old)
  data=data.replace(old,new.replace('\n',nl))
 f.write_bytes(data.encode())
replace('scripts/testPI08WaitingSite.mjs',[
('  const distance = coreLocal(game).distanceTo(witnessed);\n  tapGrip(game);\n  return { distance, afterCustody:',
 '''  const distance = coreLocal(game).distanceTo(witnessed);
  const unit = route.livingCycle.units.find(row => row.id === unitId);
  const attempt = { generation: unit.generation, phase: unit.phase, phaseAge: unit.age, aimCandidateId: game.frame.siltMaterialAim.candidateId };
  tapGrip(game);
  return { distance, attempt, afterCustody:'''),
('const report = { frozenProtocolSHA256: SHA, status: {}, receiptsUnchangedDuringFreeObservation: false };',
 'const report = { frozenProtocolSHA256: SHA, status: {} };'),
('  const supportedFromImpact = impact ? longestInside(physical.rows.slice(impact.interval - 1)) : 0;',
 '''  const impactWindow = impact ? physical.rows.slice(impact.interval - 1) : [];
  const firstOutside = impactWindow.findIndex(row => !row.qualifiedGeometryInside);
  const supportedFromImpact = firstOutside < 0 ? impactWindow.length : firstOutside;'''),
('  assert.ok(onset && onset.interval <= trial.maxIngressSteps,','  assert.ok(onset && onset.interval <= trial.maxIngressSteps,')])
replace('src/routes/SiltPressureRouteSystem.js',[
("    const record = this.siltTrajectory.free.get(unit.id)?.freeContact;\n    const origin = record?.source;",
 '''    const motion = this.siltTrajectory.free.get(unit.id);
    const record = motion?.freeContact;
    const origin = record?.source;'''),
("    if (step.frame !== origin.frame || step.substep !== origin.substep) return 'unauthenticated-release';\n    return 'eligible';",
 '''    if (step.frame !== origin.frame || step.substep !== origin.substep) return 'unauthenticated-release';
    const offset = new THREE.Vector3().fromArray(motion.position).sub(new THREE.Vector3().fromArray(pocket.geometry.center));
    if (offset.length() > pocket.geometry.boundRadius
      || offset.dot(new THREE.Vector3().fromArray(pocket.geometry.axis)) < pocket.geometry.mouthOffset) return 'outside-approach';
    return 'eligible';'''),
("      if (pocket) this.publishWaitingPocketMotion(motion?.pocketMotion, contact.step);",
 '''      if (pocket) {
        this.publishWaitingPocketMotion(motion?.pocketMotion, contact.step);
        if (this.waitingPocket.active && !this.waitingPocket.active.ingress && motion) {
          const distanceFromSite = new THREE.Vector3().fromArray(motion.position)
            .distanceTo(new THREE.Vector3().fromArray(pocket.geometry.center));
          if (distanceFromSite > pocket.geometry.boundRadius) this.closeWaitingPocket('missed-mouth', contact.step);
        }
      }''')])


