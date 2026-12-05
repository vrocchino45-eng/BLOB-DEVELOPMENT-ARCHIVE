import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const [root,out,old]=process.argv.slice(2);
const read=name=>JSON.parse(fs.readFileSync(path.join(out,name),'utf8'));
const git=(...args)=>execFileSync('git',['--no-optional-locks','-C',root,...args],{windowsHide:true,maxBuffer:24e6});
const g=(...args)=>git(...args).toString('utf8').trimEnd();
const sha=x=>createHash('sha256').update(x).digest('hex');
const candidate=read('UI03-source-candidate.json');
assert.equal(g('rev-parse','HEAD'),candidate.checkpoint);
assert.equal(g('rev-parse','HEAD^'),candidate.authoritativeParent);
assert.equal(g('branch','--show-current'),'candidate/ui03-readmission');
assert.equal(g('diff','--cached','--name-only'),'');
for(const f of candidate.files)assert.equal(sha(git('cat-file','blob','HEAD:'+f.path)),f.sha256);
const gates=read('ui03-gates/gates.json');
assert.equal(gates.find(x=>x.log==='maintained.tap').pass,245);
assert.ok(gates.every(x=>x.verdict!=='FAIL'));
for(const [name,count] of [['UI03-focused.tap',5],['PI03-ui03.tap',9],['UI03-rev3-contract.tap',3]])
 assert.match(fs.readFileSync(path.join(out,name),'utf8'),new RegExp('^# pass '+count+'$','m'));
const browser=read('ui03-browser/UI03-browser.json');assert.equal(browser.verdict,'PASS');
const headed=read('ui03-rev3-headed/headed-handoff.json');
assert.equal(headed.build.commit,candidate.checkpoint);
assert.ok(headed.scenarioRevisions.every(x=>x.revision===3));
const mapping=read('ui03-rev3-headed/capture-mapping.json');
assert.ok(mapping.mp4.actions.find(row=>row.name==='accepted_current')?.consequence?.acceptedCurrent01>0);
function dist(directory){
 return fs.readdirSync(directory,{recursive:true,withFileTypes:true}).filter(e=>e.isFile())
  .map(e=>[path.relative(directory,path.join(e.parentPath,e.name)),sha(fs.readFileSync(path.join(e.parentPath,e.name)))]).sort();
}
const builds=dist(path.join(out,'ui03-dist'));assert.deepEqual(builds,dist(path.join(old,'ui03-dist')));
const tooling='BLOB_BOT_SERIES1/director/';
const files=['scenario-contract.mjs','handoff.mjs','ui03-readmission.test.mjs',
 'scenarios/ui03-revision-3/deep.json','scenarios/ui03-revision-3/balanced.json','scenarios/ui03-revision-3/membrane.json'].map(n=>tooling+n).sort();
assert.deepEqual(g('status','--porcelain','-uall').split(/\r?\n/).map(row=>row.slice(3)).sort(),files);
git('add','--',...files);git('diff','--cached','--check');
git('commit','-m','test(director): explicitly admit UI03 to revision three scenarios');
const devHead=g('rev-parse','HEAD');
assert.equal(g('status','--porcelain','-uall'),'');
const {readBuildIdentity,buildCompatibility}=await import(pathToFileURL(path.join(root,tooling,'build-compatibility.mjs')).href);
const {ACTIVE_CHECKPOINT,UI03_CHECKPOINT,loadScenario}=await import(pathToFileURL(path.join(root,tooling,'scenario-contract.mjs')).href);
assert.equal(UI03_CHECKPOINT,candidate.checkpoint);
const identity=readBuildIdentity(root,UI03_CHECKPOINT);
assert.equal(identity.toolingRevision,headed.build.toolingRevision);
assert.equal(identity.gameplayFingerprint,headed.build.gameplayFingerprint);
assert.equal(buildCompatibility(identity,UI03_CHECKPOINT).status,'PASS');
const stock=readBuildIdentity(root,ACTIVE_CHECKPOINT);
assert.equal(buildCompatibility(stock,ACTIVE_CHECKPOINT).code,'GAMEPLAY_FINGERPRINT_MISMATCH');
for(const layout of ['balanced','membrane','deep']){
 const result=await loadScenario(path.join(root,tooling,'scenarios/ui03-revision-3',layout+'.json'),identity);
 assert.equal(result.status,'PASS');assert.equal(result.scenario.revision,3);
}
const patch=git('diff','--binary','HEAD^','HEAD');
fs.writeFileSync(path.join(out,'UI03-rev3-readmission.patch'),patch);
git('branch','integration/ui03-p1',candidate.checkpoint);
assert.equal(g('rev-parse','refs/heads/integration/ui03-p1'),candidate.checkpoint);
const result={verdict:'PROMOTED_LOCAL_UI03_SOURCE',promotion:'integration/ui03-p1',sourceCheckpoint:candidate.checkpoint,
  parent:candidate.authoritativeParent,source:candidate.files,expectedSourcePatch:candidate.patch,
  devBranch:'candidate/ui03-readmission',devHead,readmissionPatchSHA256:sha(patch),readmissionFiles:files.map(path=>({
    path,sha256:sha(git('cat-file','blob',devHead+':'+path))})),identity,
  headedToolingByteParity:true,productionFilesByteIdenticalToWave07Candidate:builds.length,
  stockRevision:2,stockGate:'GAMEPLAY_FINGERPRINT_MISMATCH',readmissionRevision:3,
  scope:'Only local presentation source promotion and separate explicit tooling candidate. IN01 baseline is unaffected.'};
fs.writeFileSync(path.join(out,'UI03-P1-promotion.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));