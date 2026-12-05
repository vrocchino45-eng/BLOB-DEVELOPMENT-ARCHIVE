import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const [evidenceV2, originalArchive, out] = process.argv.slice(2);
const read = file => JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const evidenceIndex = read(path.join(evidenceV2,'index.json'));
const pin = name => {
 const file = path.join(evidenceV2,name);
 assert.equal(hash(file),evidenceIndex.documents.find(item=>item.name===name).sha256,name);
 return file;
};
const sourcePin = pin('lab/pi07-supported/PI06-authenticated-source.json');
const source = read(sourcePin);
const specimen = source.mounted.find(item=>item.id==='pi06:mu0-e05-one-to-three');
assert.equal(specimen.miss,false);
assert.equal(specimen.events.length,1);
assert.equal(specimen.inventoryQ,8);
assert.equal(specimen.beforeAndAfterReceiptHashEqual,true);
assert.equal(specimen.remountNoNewImpact,true);
const [impact] = specimen.events;
assert.equal(impact.kind,'accepted-silt-pair');
assert.equal(impact.inventoryTransferred,false);
assert.equal(impact.progressionCredit,false);
assert.equal(impact.hostReceipt,false);
assert.equal(impact.units.length,2);
assert.ok(impact.impulse>0);
assert.ok(impact.impactFriction.slipAfter>0);
for(const [i,stamp] of specimen.initial.entries()){
 const unit=impact.units[i];
 assert.equal(stamp.id,unit.id);
 assert.equal(stamp.scope.generation,unit.generation);
 assert.equal(stamp.release,unit.releaseSequence);
 assert.equal(stamp.scope.frame,unit.releaseFrame);
 assert.equal(stamp.scope.substep,unit.releaseSubstep);
 for(const key of ['hostId','cellId','mountCount','mountSequence'])assert.equal(stamp.scope[key],impact[key]);
 assert.ok(impact.frame>unit.releaseFrame);
}
assert.notEqual(impact.units[0].releaseSequence,impact.units[1].releaseSequence);
const replayPin=pin('results/CX02-comparison.json'), replay=read(replayPin);
const [accepted,rejected]=replay.repro;
assert.equal(accepted.step,18);
assert.equal(accepted.reason,'current_accepted');
assert.ok(accepted.acceptedCurrent01>0 && accepted.actualFlowDebit>0);
assert.equal(accepted.acceptedPressure01,Math.min(.22,accepted.acceptedCurrent01*.7));
assert.equal(rejected.step,19);
assert.equal(rejected.reason,'align_core');
assert.equal(rejected.acceptedCurrent01,0);
assert.equal(rejected.actualFlowDebit,0);
for(const key of ['action','receiver','target'])assert.equal(accepted.observation[key],rejected.observation[key]);
const stages=read(pin('results/MP10-stage-verification.json')).stages;
const mp=read(path.join(originalArchive,'MP10-final-manifest.json'));
assert.equal(stages.length,8);
assert.equal(mp.stages.length,8);
for(const [i,stage] of mp.stages.entries()){
 for(const key of ['name','sha256','classification'])assert.equal(stage[key],stages[i][key]);
 assert.equal(hash(path.join(originalArchive,stage.file)),stage.sha256,stage.name);
}
const report={verdict:'PASS_RETAINED_OBSERVATIONS',baseline:evidenceIndex.baseline,
 pair:{source:source.source,sourceSHA256:hash(sourcePin),case:specimen.id,identity:impact.units.map(
  ({id,generation,releaseSequence,releaseFrame,releaseSubstep,mass})=>({id,generation,releaseSequence,releaseFrame,releaseSubstep,mass})),
  scope:Object.fromEntries(['hostId','cellId','mountSequence','mountCount','frame','substep','microstep'].map(k=>[k,impact[k]])),
  normal:impact.normal,impulse:impact.impulse,impulseUnits:'Mr·Lw/Ts',slipAfter:impact.impactFriction.slipAfter,
  receiptHashEqual:true,remountNoNewImpact:true,Q:8,transfer:false,progressionCredit:false,hostReceipt:false,
  sustainedSupport:'unverified. Archive is an impulse record'},
 shelf:{source:replay.summary.source,sourceSHA256:hash(replayPin),receiver:accepted.observation.receiver,
  scenarios:[accepted,rejected].map(({step,reason,acceptedCurrent01,acceptedPressure01,actualFlowDebit})=>(
   {step,reason,acceptedCurrent01,acceptedPressure01,actualFlowDebit})),physicalEnergyUnits:'unverified. Normalized gameplay observation'},
 mp10:{stages,verified:8,physicalController:'pending Director scheduling',runSheetMinutes:23,capMinutes:25}};
fs.writeFileSync(out, JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({verdict:report.verdict,pair:report.pair.case,shelf:report.shelf.scenarios,mp10:report.mp10.verified}));
