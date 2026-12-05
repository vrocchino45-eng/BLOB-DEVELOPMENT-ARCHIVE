import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';

const [root,out]=process.argv.slice(2);
const require=createRequire(path.join(root,'package.json'));
const {createServer}=await import(pathToFileURL(require.resolve('vite')).href);
const {chromium}=require('./BLOB_BOT_SERIES1/node_modules/playwright');
const scenario=JSON.parse(await fs.readFile(path.join(root,'BLOB_BOT_SERIES1/director/scenarios/balanced.json')));
const source=execFileSync('git',['--no-optional-locks','-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
await fs.mkdir(out);
const server=await createServer({root,cacheDir:path.join(out,'vite-cache'),logLevel:'warn',server:{host:'127.0.0.1',port:0,hmr:false}});
const result={source,scope:'Staged initial native Shelf pose and anatomy. Ordinary controller routing, motion and ownership after staging. Diagnostic fixed clock and deferred intermediate draws.',cases:[]};
let browser;
try{
 await server.listen();
 browser=await chromium.launch({headless:true,args:JSON.parse(process.env.BLOB_BOT_CHROMIUM_ARGS??'[]')});
 result.chromium=browser.version();
 let sameWarmup=null;
 for(const profile of ['neutral-flow','outward-correct-release','matched-native','matched-lock']){
  const context=await browser.newContext({viewport:{width:960,height:540}});
  try{
   const page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>{
    const pad=window.__CX15_PAD__={axes:[0,0,0,0],values:Array(17).fill(0)};
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[
     {id:'CX01 standard pad',mapping:'standard',index:0,connected:true,axes:pad.axes,
      buttons:pad.values.map(value=>({value,pressed:value>.5,touched:value>0}))}
    ]});
   });
   await page.route('**/src/main.js',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:(await response.text())+'\nwindow.__CX15_RUNTIME__=runtime;\n'});
   });
   await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?flow=1',{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>window.__CX15_RUNTIME__?.isRunning,null,{timeout:90000});
   await page.keyboard.press('Shift+Digit6');
   await page.waitForFunction(()=>window.__CX15_RUNTIME__?.siltPressureRouteSystem?.active,null,{timeout:60000});
   if(!await page.evaluate(()=>window.__CX15_RUNTIME__.frameState.coreGrowth?.debugCoreWorkRetainedAnatomySeeded))await page.keyboard.press('p');
   await page.waitForFunction(()=>window.__CX15_RUNTIME__.frameState.spatialCoreChemistry?.retainedPieceCount===3,null,{timeout:45000});
   const report=await page.evaluate(async ({scenario,profile,sameWarmup})=>{
    const r=window.__CX15_RUNTIME__,f=r.frameState, pad=window.__CX15_PAD__, route=r.siltPressureRouteSystem;
    const {stageShelf,sample,retained}=await import('/BLOB_BOT_SERIES1/director/shelf-stage.mjs');
    const clock=r.clock.getDelta,nativeRender=r.renderer.render;
    r.renderer.setAnimationLoop(null);
    const initial=stageShelf(r,scenario), center=r.playerCore.position.clone().fromArray(initial.patch.center);
    const {createIntentLock}=await import('/BLOB_BOT_SERIES1/director/experiments/cx02/intent-lock.mjs');
    const {readFlowStep,readFlowAim,siltFlowUnavailableReason}=await import('/src/interaction/SiltFlowContract.js');
    const trace=[], shots=[], layer=createIntentLock({enabled:profile==='matched-lock'});
    const owner=r.coreFlowSystem, nativeUpdate=owner.update;
    let stepIndex=-1, observed;
    owner.update=function(dt,frame){
      const input=frame.input, step=readFlowStep(frame), aim=readFlowAim(frame);
      const patch=this.readPatch(frame), prior=frame.coreFlow;
      const body=this.playerRoot.getObjectByName('player_seed_body_frame');
      const bodyPoint=body?.position.clone().set(0,0,-.43);
      const origin=bodyPoint&&body.localToWorld(bodyPoint.clone());
      const forward=bodyPoint&&body.localToWorld(bodyPoint.clone().setZ(-1.43)).sub(origin).normalize();
      const alignment=patch&&forward?forward.dot(patch.center.clone().sub(origin).normalize()):null;
      const raw=input?.flowDemand01??0, action=input?.flowActionSequence??0;
      const decision=stepIndex>=0&&step?layer.advance({step,endpoint:{targetId:aim?.targetId,receiverId:patch?.id},
        established:prior?.result?.acceptedCurrent01>0,demand:raw,action,physicalReleased:pad.values[7]===0,
        unavailable:siltFlowUnavailableReason(frame)!==null,priorReason:prior?.reason,
        competition:Boolean(frame.siltMaterialAim?.heldId||frame.siltMaterialAim?.candidateId||frame.hubRouteCommit?.available),
        lockEdge:stepIndex===0}):null;
      if(decision&&decision.demand!==raw)frame.input={...input,flowDemand01:decision.demand};
      try{nativeUpdate.call(this,dt,frame);}finally{frame.input=input;}
      observed={step,raw,action,alignment,origin:origin?.toArray(),forward:forward?.toArray(),
        target:aim?.targetId,receiver:patch?.id,attention:aim?.attentionSequence,cameraYaw:r.cameraYaw,decision};
    };
    const movement=r.playerMovementController;
    const grain=()=>route.livingMatterMeshes.map(row=>({id:row.unitId,visible:row.body.visible,
      world:row.body.getWorldPosition(center.clone()).toArray()}));
    const snap=(label,step)=>{
     const s=sample(r);
     return {...s,label,index:step,relative:s.pose.map((n,i)=>n-initial.patch.center[i]),
      velocity:movement.velocity.toArray(),environmentAcceleration:movement.environmentFlowAcceleration.toArray(),
      desiredAcceleration:movement.desiredMoveAcceleration.toArray(),fluidSlip:movement.fluidSlip.toArray(),
      inputResolved:{x:f.input?.moveX,z:f.input?.moveZ,y:f.input?.moveY,boost:f.input?.boostHeld,look:f.input?.cameraLookX,
       absorb:f.input?.absorbHeld,flow:f.input?.flowDemand01,stabilize:f.input?.stabilizeHeld},grain:grain()};
    };
    const take=(label)=>{
     nativeRender.call(r.renderer,r.scene,r.renderCamera??r.camera);
     shots.push({label,frame:f.frame,data:r.renderer.domElement.toDataURL('image/png')});
    };
    let qualifySteps=0,baseline,after;
    try{
     r.renderer.render=()=>{};
     r.clock.getDelta=()=>1/60;
     r.tick();pad.values[6]=scenario.input.stabilize;
     for(let i=0;i<45&&!(f.targeting?.targetId==='silt_porosity_shelf'&&f.targeting?.attentionActive);i++)r.tick();
     if(!(f.targeting?.targetId==='silt_porosity_shelf'&&f.targeting?.attentionActive))throw Error('Canonical Shelf acquisition absent');
     if(profile==='neutral-no-flow'){
      for(;qualifySteps<sameWarmup;qualifySteps++)r.tick();
     } else {
      pad.values[7]=scenario.input.demand;
      for(;qualifySteps<132&&!(f.coreFlow?.result?.acceptedCurrent01>0);qualifySteps++)r.tick();
      if(!(f.coreFlow?.result?.acceptedCurrent01>0))throw Error('Initial receiver current absent: '+f.coreFlow?.reason);
     }
     baseline={state:snap('baseline',-1),retained:retained(r)};
     take('baseline');
     for(let i=0;i<120;i++){
      if(profile==='outward-correct-release'){
       pad.axes[0]=i<14?0.42:i>=30&&i<42?-0.42:0;
      }
      if(profile==='camera-look-only')pad.axes[2]=i<40?0.48:0;
      if(i===108){pad.values[7]=0;pad.values[6]=0;}
      if(profile.startsWith('matched-')){
       pad.axes[0]=i<14?.42:i>=30&&i<42?-.42:0;
       pad.axes[2]=i>=70&&i<85?.48:0;
       if(i===1||i===64)pad.values[7]=0;
       if(i===2||i===65)pad.values[7]=scenario.input.demand;
      }
      stepIndex=i;
      r.tick();
      trace.push({...snap(i<108?'held-window':'released',i),observation:observed});
      if(i===29||i===60||i===107||i===119)take('step-'+(i+1));
     }
     after=retained(r);
    } finally {r.clock.getDelta=clock;r.renderer.render=nativeRender;owner.update=nativeUpdate;}
    return {profile,initial,baseline,trace,after,qualifySteps,shots};
   },{scenario,profile,sameWarmup});
   if(profile==='neutral-flow')sameWarmup=report.qualifySteps;
   assert.ok(sameWarmup>0);
   assert.equal(report.baseline.retained.material.mass,8);
   assert.equal(report.after.material.mass,8);
   assert.deepEqual(report.after.receipts,report.baseline.retained.receipts);
   assert.deepEqual(report.after.progression,report.baseline.retained.progression);
   const identity=records=>records.map(({id,generation})=>[id,generation]);
   assert.deepEqual(identity(report.after.material.records),identity(report.baseline.retained.material.records));
   assert.deepEqual(errors,[]);
   for(const shot of report.shots){
    const file=profile+'-'+shot.label+'.png';
    await fs.writeFile(path.join(out,file),Buffer.from(shot.data.split(',')[1],'base64'));delete shot.data;shot.file=file;
   }
   result.cases.push(report);console.log(profile,'mounted trace',report.trace.length);
  } finally {await context.close();}
 }
 result.verdict='OBSERVED';
} catch(err) {result.verdict='PARTIAL';result.error=String(err);process.exitCode=1;}
finally{await browser?.close();await server.close();}
await fs.writeFile(path.join(out,'summary.json'),JSON.stringify(result,null,2)+'\n');
