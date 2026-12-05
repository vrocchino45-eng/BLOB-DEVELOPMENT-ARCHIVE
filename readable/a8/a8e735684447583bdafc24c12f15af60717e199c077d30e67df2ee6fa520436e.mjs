
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [base,out]=process.argv.slice(2);
const routePath='src/routes/GraveMemoryRouteSystem.js',testPath='scripts/testCH03GraveRecoilSettling.mjs';
const code=(source,file)=>{
 const url=pathToFileURL(resolve(file)).href;
 const body=source.replace(/from\s+(['"])([^'"]+)\1/g,(_,quote,id)=>'from '+JSON.stringify(id.startsWith('.')?new URL(id,url).href:import.meta.resolve(id)))
  .replaceAll('import.meta.url',JSON.stringify(url));
 return 'data:text/javascript;base64,'+Buffer.from(body).toString('base64');
};
const oldSource=execFileSync('git',['--no-optional-locks','show',base+':'+routePath],{encoding:'utf8'});
const {GraveMemoryRouteSystem:Baseline}=await import(code(oldSource,routePath));
const fixture=readFileSync(testPath,'utf8').split('function recover(')[0];
const {createGraveFixture}=await import(code(fixture,testPath));
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-12,actual+' versus '+expected);
const HOLD={stabilizeHeld:true};
const deep='deep_core',inner='inner_body',membrane='membrane';
const tuneSample=(game,change)=>{
 const sample=game.frame.corePerformance.stabilizeSample;
 game.frame.corePerformance.stabilizeSample=Object.freeze({...sample,...change});
};
const observable=game=>({
 receipt:game.ledger.graveIIResolutionSnapshot(),
 originalCause:game.ledger.snapshot(),
 memory:game.frame.graveVascularEffectMemory,
 reserve:game.radial.reserve01,
 physiology:game.frame.corePerformance,
 recoil:game.grave.residueRecoilRisk,
 trace:game.grave.traceIntegrity,
 returnReady:game.grave.returnFoldReady,
 committed:game.grave.graveMemoryImprintCommitted,
 phase:game.frame.graveMemoryRoute.stage,
 progression:game.frame.returnRegionEngine,
 resonance:game.frame.graveResonanceGameplay,
 routeHistory:game.frame.act1RouteHistory,
 physical:game.frame.physicalFeel
});
const noAction=()=>{};
const scenarios=[
 {id:'deep_knot',gain:.00225},
 {id:'inner_swap_fixed_counts',zones:[inner,deep,membrane]},
 {id:'membrane_swap_fixed_counts',zones:[membrane,deep,inner]},
 {id:'pre_resolution',resolve:false,recoil:.6,trace:.45},
 {id:'missing_authentication',authenticate:false},
 {id:'unearned',earned:false},
 {id:'trace_starts_below_full',trace:.99},
 {id:'unsafe_before_recovery',recoil:.19},
 {id:'clipped',recoil:.025,gain:.00085},
 {id:'fully_clipped',recoil:.001},
 {id:'no_stabilize',input:{}},
 {id:'unread_residue',configure:g=>{g.grave.siltRead=false;}},
 {id:'unsettled_residue',configure:g=>{g.grave.siltStabilized=false;}},
 {id:'not_in_range',configure:g=>{g.playerRoot.position.x+=10;}},
 {id:'return_pending',configure:g=>{g.grave.returnFoldReady=false;}},
 {id:'forming',configure:g=>{g.frame.spatialCoreChemistry.topology.complete=false;}},
 {id:'debug_seeded',configure:g=>{g.frame.coreGrowth.debugCoreWorkRetainedAnatomySeeded=true;}},
 {id:'prior_debug',configure:g=>tuneSample(g,{debugAnatomy:true})},
 {id:'inspection',configure:g=>{g.frame.inspectionCamera={active:true};}},
 {id:'core_work',configure:g=>{g.frame.tightInspectionCamera={coreWorkActive:true};}},
 {id:'modal',configure:g=>{g.frame.statusPage={open:true};}},
 {id:'transition',configure:g=>{g.frame.localCellBoundaryMorph={active:true};}},
 {id:'prior_mount_mismatch',configure:g=>tuneSample(g,{mountSequence:99})},
 {id:'prior_frame_stale',configure:g=>tuneSample(g,{sampledFrame:0})},
 {id:'prior_step_mismatch',configure:g=>tuneSample(g,{sampledSubstep:1})},
 {id:'prior_foreign_host',configure:g=>tuneSample(g,{hostId:'other-host'})},
 {id:'prior_foreign_cell',configure:g=>tuneSample(g,{cellId:'CELL_SIGNAL_CHORUS_NERVE_001'})},
 {id:'receipt_category_mismatch',configure:g=>{g.frame.graveResonanceGameplay.resolutionId='quiet_retention';}}
];
const cases=[];
for(const {id,recoil=.08,trace=1,gain=0,configure=noAction,input=HOLD,...opts} of scenarios){
 const games=[createGraveFixture({Route:Baseline,...opts}),createGraveFixture(opts)];
 const compared=games.map(game=>{
  Object.assign(game.grave,{residueRecoilRisk:recoil,traceIntegrity:trace});
  configure(game);
  game.tick(input);
  return observable(game);
 });
 const [before,after]=compared;
 close(before.recoil-after.recoil,gain);
 const {recoil:stockRecoil,...stockState}=before;
 const {recoil:activeRecoil,...activeState}=after;
 // The physical feel snapshot precedes the recovery writer in the same step.
 assert.deepEqual(activeState,stockState,id);
 cases.push({id,recoilBefore:recoil,traceBefore:trace,baselineRemoved:recoil-stockRecoil,candidateRemoved:recoil-activeRecoil,
  redirected:stockRecoil-activeRecoil,reserve:after.reserve,traceAfter:after.trace,receipts:after.receipt.acceptedTotal});
}
const remount=Route=>{
 const g=createGraveFixture({Route}),origin=g.ledger.graveIIResolutionSnapshot();
 g.mount('CELL_SIGNAL_CHORUS_NERVE_001');
 g.tick();
 g.mount('CELL_GRAVE_MEMORY_RESIDUE_BED_001');
 const steps=[];
 for(let i=0;i<2;i++){
  g.atResidue();
  g.grave.residueRecoilRisk=.08;
  g.tick(HOLD);
  steps.push({removed:.08-g.grave.residueRecoilRisk,mount:g.frame.firstSliceRuntimeMount.mountSequence});
 }
 assert.deepEqual(g.ledger.graveIIResolutionSnapshot(),origin);
 return steps;
};
const baselineRemount=remount(Baseline),candidateRemount=remount(undefined);
close(baselineRemount[0].removed,candidateRemount[0].removed);
close(candidateRemount[1].removed-baselineRemount[1].removed,.00225);
writeFileSync(join(out,'matched-grave-parity.json'),JSON.stringify({base,cases,remount:{baseline:baselineRemount,candidate:candidateRemount}},null,2)+'\n');
console.log(JSON.stringify({cases:cases.length,nativeParity:cases.filter(c=>Math.abs(c.redirected)<1e-12).length,
 eligible:cases.filter(c=>c.redirected>0),remount:{baseline:baselineRemount,candidate:candidateRemount}}));
