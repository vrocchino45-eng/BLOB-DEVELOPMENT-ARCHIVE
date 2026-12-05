const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","evProm":"6af248e189942b9cace5123ee4f0c54ec9fa736b","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('node:fs'),p=require('node:path'),c=require('node:crypto'),cp=require('node:child_process'),a=require('node:assert/strict');
const f=(...path)=>p.join(q.e,...path),read=(...x)=>JSON.parse(fs.readFileSync(f(...x))),sha=x=>c.createHash('sha256').update(x).digest('hex');
const pin=read('CI06-tooling-manifest.json'), pi=read('PI05-I1-manifest.json');
a.equal(pin.source,pi.candidate);
const nd=read('CI06-deterministic-hosted.json'),cb=read('CI06-chromium-hosted.json');
for(const hosted of [nd,cb]){
 a.equal(hosted.run.conclusion,'success');a.equal(hosted.source,pin.commit);a.equal(hosted.artifacts.length,1);
}
function unpack(hosted,filename) {
 const [asset]=hosted.artifacts, zip=f(asset.filename);
 a.equal(sha(fs.readFileSync(zip)),asset.sha256);
 const rows=cp.execFileSync('tar',['-tf',zip],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
 const file=rows.find(key=>key===filename||key.endsWith('/'+filename));
 a.ok(file,filename+' '+JSON.stringify(rows));
 return JSON.parse(cp.execFileSync('tar',['-xOf',zip,file],{maxBuffer:64e6}));
}
const local=read('CI06-local','summary.json'), hosted=unpack(nd,'summary.json');
const held=unpack(nd,'pi05-mounted.json'), prior=unpack(nd,'mounted.json');
const linux=unpack(cb,'CI06_CHROMIUM_RESULTS/summary.json'), localBrowser=read('CI06-C01-local','summary.json');
const played=unpack(cb,'CI06_MOUNTED_RESULTS/summary.json');
for(const s of [local,hosted]){a.equal(s.verdict,'PASS');a.equal(s.source,pin.commit);}
a.deepEqual(hosted.cases,local.cases);
a.deepEqual(hosted.buildFiles,local.buildFiles);a.equal(hosted.buildFiles.length,541);
a.deepEqual(held.mounted,read('PI05-mounted.json').mounted);
a.deepEqual(held,read('CI06-local','pi05-mounted.json'));
a.deepEqual(prior,read('PI04-legacy-mounted.json'));
a.deepEqual(hosted.cases.filter(x=>x.verdict==='BASELINE_EXCEPTION').map(x=>x.expected),["Cannot read properties of undefined (reading 'observe')","ERR_UNSUPPORTED_RESOLVE_REQUEST"]);
a.equal(hosted.cases.filter(x=>x.id!=='production-build'&&x.verdict==='PASS'&&x.passed===0).length,9);
const counts=Object.fromEntries(hosted.cases.filter(x=>x.passed>0).map(x=>[x.id,x.passed]));
a.deepEqual(counts,{'launch-focused':11,'pi03-contact':9,'director-compatibility':9,maintained:245,'pi04-runtime':15,'ui03-owner-traces':5,
 'director-revision-3':3,'director-revision-4':5,'conservation-accounting':4,'nf06-geometry':8,'pi05-restitution':19,'director-revision-5':4,'nf02-pi04-analytical':16});
for(const summary of [linux,localBrowser]){
 a.equal(summary.verdict,'PASS');a.equal(summary.assertions,18);a.equal(summary.playwright,'1.62.1');
 a.equal(summary.chromium,'151.0.7922.34');a.equal(summary.chromiumRevision,'1234');a.equal(summary.timeoutSeconds,240);
}
a.equal(localBrowser.source,pi.candidate);a.equal(linux.source,pin.commit);a.equal(played.commit,pin.commit);
const windows=read('pi05-browser','summary.json');
for(const s of [played,windows]) {
 a.equal(s.status,'PASS');a.equal(s.chromium,'151.0.7922.34');
 a.deepEqual(s.cases.map(x=>x.events.length),[1,1,1,1,1,1,0,0,1]);
 a.deepEqual(s.cases.map(x=>x.retrievals.length),[2,2,2,2,2,2,0,0,2]);
 a.ok(s.cases.every(x=>x.inventoryQ===8&&x.receiptParityAtContact));
 a.deepEqual(s.cases.slice(0,6).map(x=>x.events[0].restitution),[0,.5,1,0,.5,1]);
 a.equal(s.cases.at(-1).events[0].restitution,undefined);
}
const verified={verdict:'PASS',source:pi.candidate,tooling:pin.commit,counts,cases:hosted.cases,build:{matchingFiles:541,platforms:[local.platform,hosted.platform]},
 c01:{local:localBrowser,hosted:linux},mounted:{exactNodeAcrossPlatforms:true,legacyPI04ExactTrace:true,browserContacts:played.cases.map(x=>x.events.length)},
 hosted:{deterministic:{run:nd.run,artifact:nd.artifacts[0]},chromium:{run:cb.run,artifact:cb.artifacts[0]}}};
fs.writeFileSync(f('CI06-verified.json'),JSON.stringify(verified,null,2)+'\n',{flag:'wx'});
fs.writeFileSync(f('CI06-hosted-browser.json'),JSON.stringify(played,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({counts,outputs:541,deterministic:nd.run.url,chromium:cb.run.url}));
