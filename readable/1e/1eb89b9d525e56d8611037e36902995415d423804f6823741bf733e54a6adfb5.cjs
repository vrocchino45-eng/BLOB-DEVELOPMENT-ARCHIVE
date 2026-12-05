const fs=require('fs'),p=require('path'),a=require('assert/strict'),cp=require('child_process'),c=require('crypto');
const e=p.join(__dirname,'evidence'), prev='E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence';
const file=(...x)=>p.join(e,...x),read=(...x)=>JSON.parse(fs.readFileSync(file(...x)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const put=(path,value)=>fs.writeFileSync(file(path),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const m=read('CI07-tooling-manifest.json'), source=read('IN03-C1-manifest.json');
const rd=read('CI07-final-deterministic-hosted.json'), rb=read('CI07-final-chromium-hosted.json');
for(const x of [rd,rb]){
 a.equal(x.source,m.commit);a.equal(x.run.conclusion,'success');a.equal(x.artifacts.length,1);
}
function unpack(r,name,binary=false){
 const artifact=r.artifacts[0],location=file(artifact.filename);
 a.equal(sha(fs.readFileSync(location)),artifact.sha256);
 const listing=cp.execFileSync('tar',['-tf',location],{encoding:'utf8'}).split(/\r?\n/);
 const row=listing.find(x=>x===name||x.endsWith('/'+name));a.ok(row,name);
 const bytes=cp.execFileSync('tar',['-xOf',location,row],{maxBuffer:80e6});
 return binary?bytes:JSON.parse(bytes);
}
const local=read('CI07-local-final','summary.json'), host=unpack(rd,'summary.json');
for(const s of [local,host]){a.equal(s.source,m.commit);a.equal(s.verdict,'PASS');}
a.deepEqual(host.cases,local.cases);
a.deepEqual(host.buildFiles,local.buildFiles);
a.equal(host.buildFiles.length,541);
const dist=file('IN03-production');
for(const item of host.buildFiles)a.equal(sha(fs.readFileSync(p.join(dist,item.path))),item.sha256,item.path);
const boot=fs.readdirSync(p.join(dist,'assets')).filter(x=>/^index-.*\.js$/.test(x));
a.ok(boot.length);
for(const asset of boot)a.doesNotMatch(fs.readFileSync(p.join(dist,'assets',asset),'utf8'),/\.get\(["']silt(?:Pair|Restitution)["']\)/);
const before=JSON.parse(fs.readFileSync(p.join(prev,'CI06-verified.json')));
const counts=Object.fromEntries(host.cases.filter(x=>x.passed>0).map(x=>[x.id,x.passed]));
a.deepEqual(counts,{...before.counts,'ui04-receiver-presentation':4,'director-revision-6':6});
a.equal(host.cases.filter(x=>x.id!=='production-build'&&x.verdict==='PASS'&&x.passed===0).length,9);
const exceptions=host.cases.filter(x=>x.verdict==='BASELINE_EXCEPTION').map(x=>[x.id,x.expected]);
a.deepEqual(exceptions,before.cases.filter(x=>x.verdict==='BASELINE_EXCEPTION').map(x=>[x.id,x.expected]));
const fixed=unpack(rd,'mounted.json');
a.deepEqual(fixed,JSON.parse(fs.readFileSync(p.join(prev,'PI04-legacy-mounted.json'))));
const mounted=unpack(rd,'pi05-mounted.json'), prior=JSON.parse(fs.readFileSync(p.join(prev,'PI05-mounted.json')));
a.deepEqual(mounted.mounted,read('IN03-PI05-mounted.json').mounted);
a.deepEqual(mounted.mounted,prior.mounted);
a.deepEqual(mounted.mounted,read('CI07-local-final','pi05-mounted.json').mounted);
const c01Local=read('CI07-C01-local','summary.json'), c01Linux=unpack(rb,'CI07_CHROMIUM_RESULTS/summary.json');
for(const s of [c01Local,c01Linux]){
 a.equal(s.verdict,'PASS');a.equal(s.assertions,18);a.equal(s.timeoutSeconds,240);
 a.equal(s.playwright,'1.62.1');a.equal(s.chromium,'151.0.7922.34');a.equal(s.chromiumRevision,'1234');
}
a.equal(c01Local.source,source.candidate);a.equal(c01Linux.source,m.commit);
const browser=unpack(rb,'CI07_MOUNTED_RESULTS/summary.json'), exact=read('in03-browser','summary.json');
a.equal(browser.commit,m.commit);a.equal(exact.commit,source.candidate);
for(const b of [browser,exact]){
 a.equal(b.status,'PASS');a.equal(b.revision,6);a.equal(b.chromium,'151.0.7922.34');
 a.deepEqual(b.cases.map(x=>x.events.length),[1,1,1,1,1,1,0,0,1]);
 a.deepEqual(b.cases.map(x=>x.retrievals.length),[2,2,2,2,2,2,0,0,2]);
 a.ok(b.cases.every(x=>x.inventoryQ===8&&x.receiptParityAtContact));
 a.deepEqual(b.cases.slice(0,6).map(x=>x.events[0].restitution),[0,.5,1,0,.5,1]);
 a.equal(b.cases.at(-1).events[0].restitution,undefined);
}
const shelfLinux=unpack(rb,'CI07_SHELF_RESULTS/UI04-browser.json'), shelfLocal=read('in03-shelf-witness','UI04-browser.json');
for(const shelf of [shelfLocal,shelfLinux]){
 a.equal(shelf.verdict,'PASS');a.equal(shelf.chromium,'151.0.7922.34');
 a.equal(shelf.active.model.actualRecipient,shelf.active.owner.receiverId);
 a.equal(shelf.active.model.current01,shelf.active.owner.acceptedCurrent01);
 a.equal(shelf.active.model.pressure01,shelf.active.owner.pressure01);
 a.equal(shelf.active.frame,shelf.active.owner.frame);
 a.equal(shelf.active.step,shelf.active.owner.substep);
 a.ok(shelf.active.tape.length>1&&shelf.active.tape.every(x=>x.step===1/60));
}
const revision=read('Director-revision-6-admission.json');
a.equal(revision.source.commit,source.candidate);a.equal(revision.source.fingerprint,m.fingerprint);
a.equal(sha(fs.readFileSync(file('Director-revision-6-admission.json'))),m.admissionSHA256);
a.equal(revision.scenarios.length,6);
const initial=read('CI07-chromium-hosted.json');
a.equal(initial.run.conclusion,'failure');
put('CI07-verified.json',{verdict:'PASS',source:source.candidate,tooling:m.commit,fingerprint:m.fingerprint,
 counts,pinnedC01:{local:c01Local,hosted:c01Linux},supplemental:9,exceptions,
 build:{matchingFiles:541,platforms:[local.platform,host.platform],exactCandidateMatches:true,productionSelectorsCompiledOut:true},
 mounted:{browserCases:browser.cases.map(x=>x.events.length),legacyPI04Exact:true,PI05ExistingMountedExact:true},
 shelf:{exactCandidate:'PASS',hosted:'PASS'},hosted:{
  deterministic:{run:rd.run,artifact:rd.artifacts[0]},chromium:{run:rb.run,artifact:rb.artifacts[0]}},
 initialBrowserAttempt:{run:initial.run.url,classification:'Shelf replay harness timed out before accepted delivery',
 correction:'Use a bounded normalized input tape through native tick. Gameplay, browser build, timeout and assertions retained.'}});
put('CI07-hosted-mounted.json',browser);
put('CI07-hosted-shelf.json',shelfLinux);
fs.writeFileSync(file('CI07-hosted-shelf.png'),unpack(rb,'CI07_SHELF_RESULTS/UI04-accepted.png',true),{flag:'wx'});
console.log(JSON.stringify({counts,supplemental:9,c01:18,build:541,hosted:[rd.run.url,rb.run.url]}));
