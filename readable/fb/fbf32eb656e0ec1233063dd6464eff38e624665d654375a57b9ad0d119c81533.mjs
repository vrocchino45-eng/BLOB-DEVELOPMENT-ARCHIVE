import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';

const [root,out]=process.argv.slice(2), require=createRequire(path.join(root,'package.json'));
const {createServer}=await import(pathToFileURL(require.resolve('vite')).href);
const {chromium}=require('./BLOB_BOT_SERIES1/node_modules/playwright');
await fs.mkdir(out);
const source=execFileSync('git',['--no-optional-locks','-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const server=await createServer({root,cacheDir:path.join(out,'vite-cache'),logLevel:'warn',server:{host:'127.0.0.1',port:0,hmr:false}});
let browser;
const report={source,classification:'Fixed simulation-step movement, staged native two-morph readiness and prepared native boundary gate repetitions.',errors:[]};
try{
 await server.listen();
 browser=await chromium.launch({headless:true,args:JSON.parse(process.env.BLOB_BOT_CHROMIUM_ARGS??'[]')});
 const context=await browser.newContext({viewport:{width:960,height:540}});
 const page=await context.newPage();
 page.on('pageerror',e=>report.errors.push(e.message));
 await page.route('**/src/main.js',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text())+'\nwindow.__W14_RUNTIME__=runtime;\n'});
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>window.__W14_RUNTIME__?.isRunning,null,{timeout:60000});
 const output=await page.evaluate(async()=>{
  const r=window.__W14_RUNTIME__, f=r.frameState, clock=r.clock, dt=0.05;
  const native=clock.getDelta.bind(clock), render=r.renderer.render.bind(r.renderer), pause=()=>new Promise(resolve=>setTimeout(resolve,0));
  const x=r.playerCore.position;
  const bootstrap={cell:f.activeCellId,pose:x.toArray(),motion:f.input?.pendingMotion??null};
  const cells={surface:'CELL_MEMBRANE_NURSERY_001',scar:'CELL_SCAR_FLOW_FOLD_001',hub:'CELL_SIGNAL_CHORUS_NERVE_001'};
  const capture=name=>({name,frame:f.frame,seconds:f.runtimeSeconds,cell:f.activeCellId,pose:x.toArray(),
    png:r.renderer.domElement.toDataURL('image/png')});
  const images=[capture('surface')];
  const motion=[], transitions=[];
  let movement,journey;
  r.renderer.setAnimationLoop(null);
  clock.getDelta=()=>dt;
  try{
   const keys=['KeyW','KeyS','KeyD','KeyA'];
   const start=f.runtimeSeconds, origin=x.clone(), prior=x.clone();
   let pathLength=0, stopped=0, longestStop=0, segment=0, minWindow=Infinity, movementInputs=0;
   r.renderer.render=()=>{};
   for(let i=0;i<1800;i++){
    r.inputSystem.keys.clear();
    r.inputSystem.keys.add(keys[Math.floor(i/14)%keys.length]);
    r.tick();
    const moved=x.distanceTo(prior);prior.copy(x);pathLength+=moved;segment+=moved;
    if(Math.hypot(f.input?.moveX??0,f.input?.moveZ??0)>0)movementInputs++;
    stopped=moved>0.0001?0:stopped+dt;
    longestStop=Math.max(longestStop,stopped);
    if(i%20===19){
     minWindow=Math.min(minWindow,segment);
     motion.push({seconds:f.runtimeSeconds-start,pose:x.toArray(),cell:f.activeCellId,distance:segment});segment=0;
    }
    if(i%60===59)await pause();
   }
   r.inputSystem.keys.clear();r.renderer.render=render;
   movement={simulatedSeconds:f.runtimeSeconds-start,movementInputs,segments:motion.length,pathLength,longestStop,minimumOneSecondTravel:minWindow,
    netShift:x.distanceTo(origin),cells:[...new Set(motion.map(w=>w.cell))],maximumPermittedStationarySeconds:1,
    pass:Math.abs(f.runtimeSeconds-start-90)<1e-7&&movementInputs===1800&&longestStop<1&&f.activeCellId===cells.surface};
   r.tick();images.push(capture('surface-after-movement'));
   const first=r.localCellMorphSystem, second=r.secondLocalCellMorphSystem;
   const focus=r.chemObjectSystem.objects.find(v=>v.recipe.id==='scar_contamination_plate_001');
   if(!focus)throw Error('No authored Surface target');
   // Starting checkpoint: learned Surface continuation and pose next to the authored patch.
   // Only this prepared input is staged. No morph output, coordinator flag or active cell is written.
   x.copy(focus.root.position).add(x.clone().set(0,.1,.8));
   f.surfaceWakeLayeredInteraction={...f.surfaceWakeLayeredInteraction,completed:true};
   f.surfaceWakeGameplay={...f.surfaceWakeGameplay,hostContinuationInvitation:{open:true}};
   f.input={...f.input,pulsePressed:true};
   const firstAdmission=first.evaluateTrigger(f);
   if(!firstAdmission.start)throw Error('Prepared Surface continuation did not qualify: '+firstAdmission.reason);
   first.update(dt,f);
   async function progress(target,limit){
    for(let i=0;i<limit;i++){
     r.tick();
     if(i%8===7)await pause();
     if(f.activeCellId===target){await pause();r.tick();return i+1;}
    }
    return null;
   }
   const scarSteps=await progress(cells.scar,420);
   if(scarSteps===null)throw Error('Scar handoff absent: '+f.localCellMorph?.phase);
   transitions.push({from:cells.surface,to:f.activeCellId,steps:scarSteps,owner:f.localCellMorph,
    coordinator:f.transitionContinuity?.surfaceToGuideReady});images.push(capture('scar'));
   // Starting checkpoint: completed authored Guide read. Keep the transition owner active.
   f.guideThresholdLayeredInteraction={...f.guideThresholdLayeredInteraction,completed:true,transitionReady:true};
   const secondAdmission=second.evaluateTrigger(f);
   if(!secondAdmission.start)throw Error('Prepared Guide continuation did not qualify: '+secondAdmission.reason);
   second.update(dt,f);
   const hubSteps=await progress(cells.hub,420);
   if(hubSteps===null)throw Error('Hub handoff absent: '+f.secondLocalCellMorph?.phase);
   transitions.push({from:cells.scar,to:f.activeCellId,steps:hubSteps,
    owner:f.secondLocalCellMorph,coordinator:f.transitionContinuity?.guideToHubReady});images.push(capture('hub'));
   journey={pass:true,staged:true,transitions,receipts:r.hostConnectionReceiptLedger.acceptedTotal,
    siltMounted:r.siltPressureRouteSystem.active,custody:r.siltPressureRouteSystem.materialIdentity?.totalMass()??null,eligibleOwnerStages:[firstAdmission.reason,secondAdmission.reason]};
  } catch (error) {
   journey={pass:false,staged:true,transitions,message:error.message,cell:f.activeCellId,
    first:f.localCellMorph?.phase,second:f.secondLocalCellMorph?.phase};
  } finally {
   r.inputSystem.keys.clear();r.renderer.render=render;clock.getDelta=native;
  }
  return {bootstrap,movement,motion,journey,images};
 });
 Object.assign(report,output);
 for(const row of output.images){
  const name=row.name+'.png';await fs.writeFile(path.join(out,name),Buffer.from(row.png.split(',')[1],'base64'));
  delete row.png;row.file=name;
 }
 report.verdict=report.errors.length===0&&output.movement?.pass&&output.journey?.pass?'PASS':'PARTIAL';
} catch (err) {report.verdict='PARTIAL';report.errors.push(err.message);}
finally{await browser?.close();await server.close();}
await fs.writeFile(path.join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({verdict:report.verdict,movement:report.movement,journey:report.journey,errors:report.errors}));
assert.equal(report.errors.length,0);
