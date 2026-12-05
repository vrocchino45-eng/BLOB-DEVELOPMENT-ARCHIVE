const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"fca9ae3af6bdbd7a2ed26984091251308c0f591b","uiSha":"c68944ae723976273d5f2577c4d6c48d529c7362","uiRev":"133c979aa0fd420eeede40d51df55c7bda668663","ci03":"c8c9136f4f4d2387a1f02f71c88908f1c5f4a65b","chromium":"bdbabf733c40fa36cbd44b2e9c7eb3472dd7b97d","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/evidence","uiOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ciOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","pinBrowser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","w7":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence","runtime":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/runtime","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/npm-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/vite-cache","architecture":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/architecture","prevPub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence/wave08-published/fresh-remote/EVIDENCE/director/wave-08/v1","ci04":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04","runtimeHead":"18c891838a1e8710e32c550b936341e42466cbe1","ciFinal":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04-final","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","maint":"2ced7acdb5a3f6a30629c0a824e97890abcc52b8","reg":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","blue":"docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md","ciHead":"e6688a95d3e2bcb04dd098a40743b84764c49307","repoDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/pi04","combined":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/in02","uiWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ui04","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/publication","dHead":"18491dcdd608d5e06868a7da573de106ba25647d","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ci05"};
const fs=require('node:fs'),p=require('node:path'),c=require('node:crypto'),cp=require('node:child_process'),a=require('node:assert/strict');
const file=(...x)=>p.join(q.evidence,...x), read=(...x)=>JSON.parse(fs.readFileSync(file(...x)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const artifacts=Object.fromEntries(['deterministic','chromium'].map(name=>[name,read('CI05-final-'+name+'-hosted.json')]));
const local=read('CI05-local-final','summary.json'), localBrowser=read('CI05-c01-local','summary.json');
const manifest=read('CI05-tooling-manifest.json');a.equal(manifest.parent,q.dHead);
const unpack=(artifact,pattern)=>{
 const filename=file(artifact.filename);
 a.equal(sha(fs.readFileSync(filename)),artifact.sha256);
 const list=cp.execFileSync('tar',['-tf',filename],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
 const current=list.filter(x=>pattern.test(x));a.equal(current.length,1,JSON.stringify(list));
 return JSON.parse(cp.execFileSync('tar',['-xOf',filename,current[0]],{maxBuffer:64e6}));
};
for(const hosted of Object.values(artifacts)){
 a.equal(hosted.source,manifest.commit);a.equal(hosted.run.conclusion,'success');a.equal(hosted.artifacts.length,1);
}
const [d]=artifacts.deterministic.artifacts, [b]=artifacts.chromium.artifacts;
const hosted=unpack(d,/^(?:CI05_RESULTS\/)?summary\.json$/);
const chromium=unpack(b,/CI05_CHROMIUM_RESULTS\/summary\.json$/);
const mountedBrowser=unpack(b,/CI05_MOUNTED_RESULTS\/summary\.json$/);
const mountedNode=unpack(d,/mounted\.json$/);
a.equal(hosted.verdict,'PASS');a.equal(local.verdict,'PASS');a.equal(hosted.source,manifest.commit);a.equal(local.source,manifest.commit);
a.equal(hosted.fingerprintGate.candidate,'GAMEPLAY_FINGERPRINT_MISMATCH');
a.equal(hosted.fingerprintGate.baseline,'COMPATIBLE_GAMEPLAY_DESCENDANT');
const counts=Object.fromEntries(hosted.cases.filter(x=>x.passed>0).map(x=>[x.id,x.passed]));
a.deepEqual(counts,{'launch-focused':11,'pi03-contact':9,'director-compatibility':9,maintained:245,'pi04-runtime':15,'ui03-owner-traces':5,'director-revision-3':3,'director-revision-4':5,'conservation-accounting':4,'nf02-pi04-analytical':16});
a.deepEqual(hosted.cases,local.cases);
a.equal(hosted.cases.filter(x=>!x.passed&&x.verdict==='PASS'&&x.id!=='production-build').length,9);
a.deepEqual(hosted.cases.filter(x=>x.verdict==='BASELINE_EXCEPTION').map(x=>x.expected),
 ["Cannot read properties of undefined (reading 'observe')","ERR_UNSUPPORTED_RESOLVE_REQUEST"]);
a.equal(hosted.buildFiles.length,541);a.deepEqual(hosted.buildFiles,local.buildFiles);
a.deepEqual(mountedNode,read('CI05-local-final','mounted.json'));
a.deepEqual(mountedNode.mounted.map(x=>x.events.length),[1,1,0,2]);
for(const summary of [chromium,localBrowser]){
 a.equal(summary.verdict,'PASS');a.equal(summary.assertions,18);a.equal(summary.timeoutSeconds,240);
 a.equal(summary.playwright,'1.62.1');a.equal(summary.chromium,'151.0.7922.34');a.equal(summary.chromiumRevision,'1234');
}
a.equal(chromium.source,manifest.commit);a.equal(localBrowser.source,q.dHead);a.equal(mountedBrowser.commit,manifest.commit);
const mounted=read('mounted-browser','summary.json');
for(const report of [mounted,mountedBrowser]){
 a.equal(report.status,'PASS');a.equal(report.chromium,'151.0.7922.34');
 a.deepEqual(report.cases.map(x=>x.events.length),[1,1,0,0]);
 a.deepEqual(report.cases.map(x=>x.retrievals.length),[2,2,0,0]);
 a.ok(report.cases.every(x=>x.inventoryQ===8&&x.receiptParityAtContact));
 for(const row of report.cases.filter(x=>x.geometry)){
  a.ok(Math.abs(row.geometry.proxyClearance)<1e-10);a.ok(row.geometry.inferredAtContactVisualClearance<0);
 }
}
const result={verdict:'PASS',source:manifest.commit,combined:q.dHead,counts,cases:hosted.cases,build:{matchedFiles:541,platforms:[local.platform,hosted.platform]},
  mountedNode:{exactLocalParity:true,contacts:mountedNode.mounted.map(x=>x.events.length)},
  chromium:{hosted:chromium,local:localBrowser,contacts:[1,1,0,0],retrieved:[2,2,0,0]},
  deterministic:{run:artifacts.deterministic.run,artifact:d},browser:{run:artifacts.chromium.run,artifact:b}};
fs.writeFileSync(file('CI05-verified.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
fs.writeFileSync(file('CI05-hosted-mounted.json'),JSON.stringify(mountedBrowser,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({verdict:result.verdict,counts,build:result.build,deterministic:result.deterministic.run.url,chromium:result.browser.run.url}));
