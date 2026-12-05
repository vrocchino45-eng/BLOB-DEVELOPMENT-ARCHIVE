
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [base,out]=process.argv.slice(2);
const routePath='src/routes/GraveMemoryRouteSystem.js';
const c2Path='scripts/testB5GraveCoreFeedback.mjs';
const recoveryPath='scripts/testCH03GraveRecoilSettling.mjs';
const text=file=>readFileSync(file,'utf8');
const asModule=(source,file)=>{
 const fileURL=pathToFileURL(resolve(file)).href;
 const rewritten=source.replace(/from\s+(['"])([^'"]+)\1/g,(_,quote,id)=>
   'from '+JSON.stringify(id.startsWith('.')?new URL(id,fileURL).href:import.meta.resolve(id)))
  .replaceAll('import.meta.url',JSON.stringify(fileURL));
 return 'data:text/javascript;base64,'+Buffer.from(rewritten).toString('base64');
};
const oldCode=execFileSync('git',['--no-optional-locks','show',base+':'+routePath],{encoding:'utf8'});
const {GraveMemoryRouteSystem:Baseline}=await import(asModule(oldCode,routePath));
const {prepareRecovery}=await import(asModule(text(c2Path).split("test('An authenticated release")[0]
  +'\nexport {prepareRecovery};',c2Path));
const fixture=text(recoveryPath).split('function recover(')[0];
assert.ok(fixture.includes('authenticate = true, earned = true'));
assert.ok(fixture.includes('const ledger = new HostConnectionReceiptLedger();'));
const {createGraveFixture}=await import(asModule(fixture
 .replace('authenticate = true, earned = true','authenticate = true, earned = true, receiptLedger')
 .replace('const ledger = new HostConnectionReceiptLedger();','const ledger = receiptLedger ?? new HostConnectionReceiptLedger();'),recoveryPath));
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-12,actual+' versus '+expected);

function measure(Route,earned){
 const seed=prepareRecovery({release:true});
 const silt=seed.ledger.snapshot();
 const vascular=seed.ledger.vascularEffectSnapshot();
 assert.equal(silt.acceptedTotal,1);
 assert.equal(vascular.acceptedTotal,1);
 assert.equal(seed.silt.materialIdentity.totalMass(),8);
 const game=createGraveFixture({Route,earned,receiptLedger:seed.ledger});
 const published=game.ledger.graveIIResolutionSnapshot();
 const resolution=published.records.at(-1);
 assert.equal(published.acceptedTotal,1);
 assert.equal(resolution.sourceSystem,'GraveResonanceGameplaySystem');
 assert.equal(resolution.resolutionId,'shared_memory');
 assert.equal(resolution.inheritedVascularMemory,true);
 assert.equal(resolution.parentVascularEffectId,vascular.records.at(-1).id);
 assert.equal(vascular.records.at(-1).parentSiltReceiptId,silt.records.at(-1).id);
 assert.equal(game.frame.graveResonanceGameplay.completed,true);
 assert.equal(game.grave.returnFoldReady,true);

 const recoilBefore=0.08,traceBefore=1,step=0.05;
 Object.assign(game.grave,{residueRecoilRisk:recoilBefore,traceIntegrity:traceBefore});
 const reserveBefore=game.radial.reserve01;
 const {recoveryPerSecond:recoilRate,traceRecoveryPerSecond:traceRate}=game.grave.recipe.interaction;
 game.tick({stabilizeHeld:true});
 const core=game.frame.coreGraveRecovery;
 const memory=game.frame.graveVascularEffectMemory;
 close(memory.memoryPressure,0.1752);
 close(core.worldMultiplier,1.02628);
 assert.equal(core.coreMultiplier,earned?1.15:1);
 assert.equal(core.multiplier,Math.max(core.worldMultiplier,core.coreMultiplier));
 assert.equal(core.source,earned?'earned_grave_core':'authenticated_vascular_memory');
 assert.equal(memory.recoveryCoupling.witness===null,earned);
 if(!earned){
  const witness=memory.recoveryCoupling.witness;
  close(witness.recoilReduction,step*recoilRate*(core.worldMultiplier-1));
  assert.equal(witness.traceRecovery,0);
  assert.equal(witness.vascularEffectId,vascular.records.at(-1).id);
 }
 assert.deepEqual(game.ledger.graveIIResolutionSnapshot(),published);
 assert.deepEqual(game.ledger.snapshot(),silt);
 assert.deepEqual(game.ledger.vascularEffectSnapshot(),vascular);
 assert.equal(game.grave.returnFoldReady,true);
 const traceAfter=game.grave.traceIntegrity;
 const traceNativeApplied=Math.min(1,traceBefore+step*traceRate*core.multiplier)-traceBefore;
 assert.equal(traceAfter,1);
 assert.equal(traceNativeApplied,0);
 const reserveAfter=game.radial.reserve01;
 return {step,recoilRate,traceRate,traceBefore,traceAfter,traceNativeApplied,reserveBefore,reserveAfter,
  reserveSpent:reserveBefore-reserveAfter,recoilRemoved:recoilBefore-game.grave.residueRecoilRisk,
  coreMultiplier:core.coreMultiplier,worldMultiplier:core.worldMultiplier,appliedMultiplier:core.multiplier,
  earnedDominates:core.coreMultiplier>core.worldMultiplier,allocatedEarnedTrace:step*traceRate*(core.coreMultiplier-1),
  rootMemory:memory.memoryPressure,physiology:game.frame.corePerformance,worldWitness:memory.recoveryCoupling.witness,
  progression:game.frame.returnRegionEngine,history:game.frame.act1RouteHistory,nodes:game.frame.graveResonanceGameplay,
  returnReady:game.grave.returnFoldReady,receipt:resolution,material:seed.silt.materialIdentity.totalMass()};
}
const checks=[];
for(const earned of [true,false]){
 const before=measure(Baseline,earned),after=measure(undefined,earned);
 const {recoilRemoved:native,...nativeState}=before;
 const {recoilRemoved:total,...currentState}=after;
 assert.deepEqual(currentState,nativeState);
 close(native,before.step*before.recoilRate*before.appliedMultiplier);
 const delta=total-native;
 if(earned){
  close(native,.02415);
  close(delta,.00225);
  close(delta,before.allocatedEarnedTrace);
  close(total,.02640);
  close(after.reserveAfter,.5992625814728121);
  assert.equal(after.earnedDominates,true);
  assert.ok(total<=after.step*(after.recoilRate+after.traceRate)*after.appliedMultiplier);
 }else{
  close(native,.02155188);
  assert.equal(total,native);
  assert.equal(after.earnedDominates,false);
 }
 checks.push({earned,baseline:before,candidate:after,additionalSettling:delta,exactReserveAndWitnessParity:true,
  exactResolutionAndProgressionParity:true});
}
const evidence={base,checks};
writeFileSync(join(out,'authenticated-recovery-proof.json'),JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(checks.map(({earned,baseline,candidate,additionalSettling})=>({
 earned,world:candidate.worldMultiplier,core:candidate.coreMultiplier,native:baseline.recoilRemoved,total:candidate.recoilRemoved,
 additionalSettling,trace:candidate.traceAfter,reserve:candidate.reserveAfter,witness:candidate.worldWitness!==null,receipt:candidate.receipt.id,
 parent:candidate.receipt.parentVascularEffectId
}))));
