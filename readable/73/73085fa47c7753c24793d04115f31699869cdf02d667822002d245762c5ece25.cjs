const fs=require('fs'),p=require('path'),a=require('assert/strict'),cp=require('child_process'),c=require('crypto');
const root=__dirname.replaceAll('\\','/'), e=p.join(root,'evidence'),prev=root.replace('WAVE-13','WAVE-12')+'/evidence';
const file=(...x)=>p.join(e,...x), read=(...x)=>JSON.parse(fs.readFileSync(file(...x)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const put=(n,x)=>fs.writeFileSync(file(n),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
const m=read('CI08-tooling-manifest.json'), base=read('IN04-C1-manifest.json');
const prior=JSON.parse(fs.readFileSync(p.join(prev,'CI07-verified.json')));
const n=read('CI08-deterministic-hosted.json'), b=read('CI08-chromium-hosted.json');
for(const x of [n,b]){a.equal(x.source,m.commit);a.equal(x.run.conclusion,'success');a.equal(x.artifacts.length,1);}
function unpack(run,name,binary=false){
 const art=run.artifacts[0],zip=file(art.filename);
 a.equal(sha(fs.readFileSync(zip)),art.sha256);a.equal(fs.statSync(zip).size,art.bytes);
 const rows=cp.execFileSync('tar',['-tf',zip],{encoding:'utf8'}).split(/\r?\n/);
 const row=rows.find(x=>x===name||x.endsWith('/'+name));a.ok(row,name);
 const bytes=cp.execFileSync('tar',['-xOf',zip,row],{maxBuffer:90e6});
 return binary?bytes:JSON.parse(bytes);
}
const local=read('CI08-local','summary.json'), linux=unpack(n,'summary.json');
for(const x of [local,linux]){a.equal(x.verdict,'PASS');a.equal(x.source,m.commit);}
a.deepEqual(linux.cases,local.cases);
a.deepEqual(linux.buildFiles,local.buildFiles);a.equal(linux.buildFiles.length,541);
const dist=file('IN04-production');
for(const row of linux.buildFiles)a.equal(sha(fs.readFileSync(p.join(dist,row.path))),row.sha256,row.path);
const boot=fs.readdirSync(p.join(dist,'assets')).filter(n=>/^index-.*\.js$/.test(n));
a.ok(boot.length);
for(const n of boot)a.doesNotMatch(fs.readFileSync(p.join(dist,'assets',n),'utf8'),/\.(get|has)\(["']silt(?:Pair|Restitution|Friction)["']\)/);
const counts=Object.fromEntries(linux.cases.filter(x=>x.passed).map(x=>[x.id,x.passed]));
a.deepEqual(counts,{...prior.counts,'pi06-tangential-impact':20,'director-revision-7':6});
a.equal(Object.values(counts).reduce((x,y)=>x+y,0),389);
a.equal(linux.cases.filter(x=>x.id!=='production-build'&&x.verdict==='PASS'&&x.passed===0).length,9);
const exceptions=linux.cases.filter(c=>c.verdict==='BASELINE_EXCEPTION').map(c=>[c.id,c.expected]);
a.deepEqual(exceptions,prior.exceptions);
a.deepEqual(unpack(n,'mounted.json'),read('PI04-on-PI06.json'));
a.deepEqual(unpack(n,'pi05-mounted.json').mounted,read('PI05-on-PI06.json').mounted);
const mounted=unpack(n,'pi06-mounted.json');
a.deepEqual(mounted.mounted,read('PI06-mounted.json').mounted);
a.deepEqual(mounted.mounted,read('PI06-on-IN04.json').mounted);
a.deepEqual(mounted,read('CI08-local','pi06-mounted.json'));
a.equal(mounted.mounted.filter(x=>x.retrievals?.length===2&&x.inventoryQ===8).length,12);
const winC01=read('CI08-C01-retry','summary.json'), linuxC01=unpack(b,'CI08_CHROMIUM_RESULTS/summary.json');
for(const c of [winC01,linuxC01]){
 a.equal(c.verdict,'PASS');a.equal(c.assertions,18);a.equal(c.timeoutSeconds,240);
 a.equal(c.chromiumRevision,'1234');a.equal(c.chromium,'151.0.7922.34');a.equal(c.playwright,'1.62.1');
}
a.equal(winC01.source,base.candidate);a.equal(linuxC01.source,m.commit);
const pi6=unpack(b,'CI08_MOUNTED_RESULTS/summary.json'), browser=read('pi06-browser','summary.json');
a.equal(pi6.commit,m.commit);a.equal(browser.commit,base.candidate);
for(const x of [pi6,browser]){
 a.equal(x.status,'PASS');a.equal(x.revision,7);a.equal(x.chromium,'151.0.7922.34');
 a.deepEqual(x.cases.map(c=>c.events.length),[1,1,1,1,1,1,1,1,0,0,1,1]);
 a.deepEqual(x.cases.map(c=>c.retrievals.length),[2,2,2,2,2,2,2,2,0,0,2,2]);
 a.ok(x.cases.every(c=>c.receiptParityAtContact&&c.inventoryQ===8));
 a.deepEqual(x.cases.slice(0,8).map(c=>c.events[0].impactFriction.coefficient),[0,0,.1,.1,.3,.3,1,1]);
 a.ok(x.cases.slice(6,8).every(c=>c.events[0].impactFriction.slipAfter<=1e-12));
 a.ok(x.cases.slice(-2).every(c=>c.events[0].impactFriction===undefined));
 a.equal(x.cases.at(-2).events[0].fixture,'equal');
 a.equal(x.cases.at(-1).events[0].fixture,'pi05:e05-equal');
}
for(const [i,case0] of browser.cases.entries()){
 const case1=pi6.cases[i];
 a.equal(case0.mode,case1.mode);a.equal(case0.miss,case1.miss);
 for(const [j,event] of case0.events.entries()){
  const other=case1.events[j];
  for(const k of ['impulse','kineticEnergyBefore','kineticEnergyAfter','kineticEnergyLost'])
   a.ok(Math.abs(event[k]-other[k])<=1e-10,k);
  if(event.impactFriction)for(const k of ['magnitude','slipBefore','slipAfter','normalEnergyLost','tangentialEnergyLost'])
   a.ok(Math.abs(event.impactFriction[k]-other.impactFriction[k])<=1e-10,k);
 }
}
const legacy=unpack(b,'CI08_LEGACY_RESULTS/summary.json');
a.equal(legacy.status,'PASS');a.equal(legacy.commit,m.commit);a.equal(legacy.replay,'revision-6-controls');
a.deepEqual(legacy.cases.map(c=>c.events.length),[1,1,1,1,1,1,0,0,1]);
a.ok(legacy.cases.every(c=>c.inventoryQ===8&&c.receiptParityAtContact&&c.events.every(e=>e.impactFriction===undefined)));
const shelf=unpack(b,'CI08_SHELF_RESULTS/UI04-browser.json');
a.equal(shelf.verdict,'PASS');a.equal(shelf.chromium,'151.0.7922.34');
a.equal(shelf.active.model.actualRecipient,shelf.active.owner.receiverId);a.equal(shelf.active.frame,shelf.active.owner.frame);
a.equal(shelf.active.step,shelf.active.owner.substep);a.equal(shelf.active.model.current01,shelf.active.owner.acceptedCurrent01);
a.match(shelf.active.text,/current (accepted|limited)/i);
const parity=read('IN04-parity.json');a.equal(parity.verdict,'PASS');a.equal(parity.exact,true);a.equal(parity.ui04,45);
const ordinary=['ordinary-in03-browser','ordinary-in04-browser'].map(x=>read(x,'summary.json'));
a.deepEqual(ordinary.map(x=>x.commit),[base.base,base.candidate]);
for(const r of ordinary){a.equal(r.status,'PASS');a.equal(r.cases[0].inventoryQ,8);a.equal(r.cases[0].events.length,0);}
const trace=x=>x.cases[0].timeline.map(t=>t.units.map(u=>[u.position,u.velocity]));
a.deepEqual(trace(ordinary[0]),trace(ordinary[1]));
const admission=read('Director-revision-7-admission.json');a.equal(admission.revision,7);
a.equal(sha(fs.readFileSync(file('Director-revision-7-admission.json'))),m.admissionSHA256);
a.equal(admission.source.fingerprint,m.fingerprint);
const qualify={
 verdict:'PASS',candidate:base.candidate,tooling:m.commit,fingerprint:m.fingerprint,counts,previousCategorized:363,
 supplemental:9,ui04:45,exceptions,build:{matchingFiles:541,platforms:[local.platform,linux.platform],candidateBytesMatch:true,selectorsCompiledOut:true},
 c01:{local:winC01,hosted:linuxC01},mounted:{PI04Exact:true,PI05Exact:true,PI06Exact:true,
  windowCases:12,chromium:8,bothIdentitiesRecovered:true},
 ordinary:{browserPhysicalTimelineExact:true,deterministicOwnerEquality:true},shelf:'PASS',
 hosted:{deterministic:{run:n.run,artifact:n.artifacts[0]},chromium:{run:b.run,artifact:b.artifacts[0]}}
};
put('CI08-verified.json',qualify);
put('CI08-hosted-impact.json',pi6);put('CI08-hosted-legacy.json',legacy);put('CI08-hosted-shelf.json',shelf);
fs.writeFileSync(file('CI08-hosted-shelf.png'),unpack(b,'CI08_SHELF_RESULTS/UI04-accepted.png',true),{flag:'wx'});
console.log(JSON.stringify({counts,supplemental:9,ui04:45,c01:18,outputs:541,hosted:[n.run.url,b.run.url]}));
