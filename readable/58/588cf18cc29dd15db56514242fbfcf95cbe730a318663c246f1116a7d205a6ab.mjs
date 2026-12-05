import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const [root,out,p1]=process.argv.slice(2);
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const suite=path.join(root,'BLOB_BOT_SERIES1');
const deps=read(path.join(suite,'node_modules','playwright','package.json')).version;
assert.equal(deps,read(path.join(suite,'package.json')).devDependencies.playwright);
const row=read(path.join(suite,'plan.json')).cases.find(r=>r.id==='C01'&&r.mode==='browser');
assert.ok(row);
const replay=path.join(out,'browser','C01');
fs.mkdirSync(replay,{recursive:true});

const attempts=[];
let result;
for(let i=1;i<=2;i++){
  const folder=path.join(replay,'attempt-'+i);
  fs.mkdirSync(folder);
  const report=path.join(folder,'case.json');
  console.log(JSON.stringify({scenario:row.id,attempt:i,starting:true}));
  const run=await new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.resolve(suite,row.file)],{
      cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe'],
      env:{...process.env,BLOB_BOT_CASE:row.id,BLOB_BOT_REPORT:report,BLOB_BOT_RUN_DIR:folder}
    });
    const lines=[];
    child.stdout.on('data',chunk=>lines.push(chunk));
    child.stderr.on('data',chunk=>lines.push(chunk));
    child.on('error',reject);
    const timer=setTimeout(()=>child.kill(),420000);
    child.on('close',(exit,signal)=>{
      clearTimeout(timer);
      const log=Buffer.concat(lines).toString('utf8');
      fs.writeFileSync(path.join(folder,'case.log'),log);
      resolve({exit,signal,log});
    });
  });
  attempts.push({attempt:i,exit:run.exit,signal:run.signal,failure:run.exit===0?null:run.log.split(/\r?\n/)[0]});
  if(run.exit===0){result=read(report);break;}
  // Retry only a startup timeout. Retain real assertion failures as blockers.
  assert.match(run.log,/page\.goto: Timeout|browserType\.launch.*Timeout/);
  assert.doesNotMatch(run.log,/AssertionError/);
}
assert.ok(result,'C01 browser replay remained unavailable');
assert.equal(result.status,'PASS');
assert.deepEqual(result.errors,[]);
const {checks,observations,summary}=result.detail;
assert.equal(summary.passed,18);
assert.equal(summary.failed,0);
assert.equal(summary.complete,true);
const {initial,beforeReturn,final}=observations;
const source=beforeReturn.siltCause.records[0],effect=beforeReturn.vascularEffect.records[0];
const grave=beforeReturn.graveMemory,back=final.returnOutcome.records[0];
assert.equal(effect.parentSiltReceiptId,source.id);
assert.equal(grave.lastVascularEffectId,effect.id);
assert.equal(grave.lastParentSiltReceiptId,source.id);
assert.equal(back.parentVascularEffectId,effect.id);
assert.equal(source.materialTransfer,false);
assert.equal(effect.materialTransfer,false);
assert.equal(source.routeCredit,false);
assert.equal(effect.routeCredit,false);
const state={
  checks:checks.map(x=>[x.name,x.status]),summary,
  counts:{initialMass:initial.mass,finalMass:final.siltMass,initialReceipts:initial.host.acceptedTotal,
    host:final.hostCauses,vascular:final.vascularEffects.acceptedTotal,grave:final.graveMemory.receivedTotal,returned:final.returnOutcome.acceptedTotal},
  subject:source.subjectId,releaseVelocity:source.releaseVelocity,sourceCell:source.sourceCellId,
  effectDelta:effect.appliedDelta,memoryPressure:final.graveMemory.memoryPressure,returnCategory:back.category,
  retainedEcho:final.siltEcho,verifiedSameRunLineage:true
};
assert.deepEqual(JSON.parse(JSON.stringify(state)),read(path.join(p1,'receipt-regression.json')).state);
fs.writeFileSync(path.join(out,'receipt-regression.json'),JSON.stringify({scenario:row.id,attempts,matchedCH02P1:true,state},null,2)+'\n');
console.log(JSON.stringify({scenario:row.id,assertions:summary.passed,attempts:attempts.length,counts:state.counts,matchedCH02P1:true}));

