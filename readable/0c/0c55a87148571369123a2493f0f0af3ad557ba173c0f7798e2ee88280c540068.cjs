const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...x)=>p.join(q.e,...x), read=(...x)=>JSON.parse(fs.readFileSync(e(...x)));
const prior=(...x)=>JSON.parse(fs.readFileSync(p.join(q.prev,'evidence',...x)));
const sha=x=>c.createHash('sha256').update(x).digest('hex'), put=(n,x)=>fs.writeFileSync(e(n),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
const m=read('CI09-publication.json'), candidate=read('IN05-C1-manifest.json');
const n=read('CI09-deterministic-attempt-1.json'), b=read('CI09-chromium-attempt-1.json');
const old=prior('CI08-verified.json');
for(const hosted of [n,b]){a.equal(hosted.source,m.commit);a.equal(hosted.run.conclusion,'success');a.equal(hosted.artifacts.length,1);}
function bytes(job,name){
 const art=job.artifacts[0], zip=e('hosted-archive',job.archive,art.filename);
 a.equal(sha(fs.readFileSync(zip)),art.sha256);
 const path=art.listing.find(row=>row===name||row.endsWith('/'+name));a.ok(path,name);
 return cp.execFileSync('tar',['-xOf',zip,path],{windowsHide:true,maxBuffer:60e6});
}
const parse=(job,name)=>JSON.parse(bytes(job,name));
const linux=parse(n,'summary.json');a.equal(linux.verdict,'PASS');a.equal(linux.source,m.commit);
const counts=Object.fromEntries(linux.cases.filter(x=>x.passed).map(x=>[x.id,x.passed]));
a.deepEqual(counts,old.counts);a.equal(Object.values(counts).reduce((a,b)=>a+b),389);
const supplemental=linux.cases.filter(x=>x.id!=='production-build'&&x.verdict==='PASS'&&x.passed===0).length;
a.equal(supplemental,9);
const exceptions=linux.cases.filter(c=>c.verdict==='BASELINE_EXCEPTION').map(c=>[c.id,c.expected]);a.deepEqual(exceptions,old.exceptions);
a.equal(linux.buildFiles.length,541);a.deepEqual(linux.buildFiles,prior('CI08-local','summary.json').buildFiles);
a.match(bytes(n,'FL-I01.log').toString(),/^# pass 12$/m);a.match(bytes(n,'UI04.log').toString(),/^# pass 45$/m);
a.deepEqual(parse(n,'FL-I01.json'),read('FL-I01-IN05-measurements.json'));
a.deepEqual(parse(n,'mounted.json'),prior('PI04-on-PI06.json'));
a.deepEqual(parse(n,'pi05-mounted.json').mounted,prior('PI05-on-PI06.json').mounted);
a.deepEqual(parse(n,'pi06-mounted.json').mounted,prior('PI06-on-IN04.json').mounted);
const c01=parse(b,'CI09_CHROMIUM_RESULTS/summary.json');
const pinC01=c=>{
 a.equal(c.verdict,'PASS');a.equal(c.assertions,18);a.equal(c.timeoutSeconds,240);
 a.equal(c.chromiumRevision,'1234');a.equal(c.chromium,'151.0.7922.34');a.equal(c.playwright,'1.62.1');
};
pinC01(c01);a.equal(c01.source,m.commit);
const hostedPI06=parse(b,'CI09_MOUNTED_RESULTS/summary.json'), prePI06=prior('CI08-hosted-impact.json');
a.equal(hostedPI06.commit,m.commit);a.equal(hostedPI06.status,'PASS');a.equal(hostedPI06.revision,7);
a.deepEqual(hostedPI06.cases.map(x=>x.events.length),[1,1,1,1,1,1,1,1,0,0,1,1]);
a.ok(hostedPI06.cases.every(x=>x.inventoryQ===8&&x.receiptParityAtContact));
for(const [i,x] of hostedPI06.cases.entries()){
 const old=prePI06.cases[i];
 a.equal(x.mode,old.mode);a.equal(x.miss,old.miss);a.equal(x.retrievals.length,old.retrievals.length);
 for(const [j,event] of x.events.entries()){
  const expected=old.events[j];
  for(const k of ['impulse','kineticEnergyBefore','kineticEnergyAfter','kineticEnergyLost'])
   a.ok(Math.abs(event[k]-expected[k])<=1e-10,k);
  if(event.impactFriction)for(const k of ['magnitude','slipBefore','slipAfter','normalEnergyLost','tangentialEnergyLost'])
   a.ok(Math.abs(event.impactFriction[k]-expected.impactFriction[k])<=1e-10,k);
 }
}
const legacy=parse(b,'CI09_LEGACY_RESULTS/summary.json');
a.equal(legacy.status,'PASS');a.equal(legacy.commit,m.commit);
a.deepEqual(legacy.cases.map(x=>x.events.length),[1,1,1,1,1,1,0,0,1]);
a.ok(legacy.cases.every(x=>x.inventoryQ===8&&x.receiptParityAtContact&&x.events.every(y=>!y.impactFriction)));
const shelf=parse(b,'CI09_SHELF_RESULTS/UI04-browser.json');
a.equal(shelf.verdict,'PASS');a.equal(shelf.active.model.actualRecipient,shelf.active.owner.receiverId);
a.equal(shelf.active.model.current01,shelf.active.owner.acceptedCurrent01);
a.match(shelf.active.text,/current (accepted|limited)/i);
const hosted={verdict:'PASS',source:m.commit,candidate:m.source,counts,supplemental,ui04:45,flow:12,exceptions,c01,
 mounted:{pi04:true,pi05:true,pi06:true,legacyBrowserCases:9,pi06BrowserCases:12,shelf:'PASS'},buildFiles:linux.buildFiles.length,
 hosted:{deterministic:n,chromium:b}};
if(process.argv.includes('--hosted-only')){
 put('CI09-hosted-verified.json',hosted);
 put('CI09-hosted-impact.json',hostedPI06);put('CI09-hosted-legacy.json',legacy);put('CI09-hosted-shelf.json',shelf);
 fs.writeFileSync(e('CI09-hosted-shelf.png'),bytes(b,'CI09_SHELF_RESULTS/UI04-accepted.png'),{flag:'wx'});
 console.log(JSON.stringify({hosted:'PASS',checks:389,build:541,c01:18}));process.exit(0);
}
const win=read('CI09-local','summary.json'), winDir=process.argv[2]??'CI09-C01-local', winC01=read(winDir,'summary.json');
a.equal(win.verdict,'PASS');a.equal(win.source,m.commit);
a.deepEqual(win.cases,linux.cases);a.deepEqual(win.buildFiles,linux.buildFiles);
for(const x of ['mounted.json','pi05-mounted.json','pi06-mounted.json'])
 a.deepEqual(parse(n,x),read('CI09-local',x));
a.match(fs.readFileSync(e('CI09-local-UI04.tap'),'utf8'),/^# pass 45\r?$/m);
pinC01(winC01);a.equal(winC01.source,candidate.candidate);
for(const x of linux.buildFiles) {
 const path=e('IN05-production',x.path), data=fs.readFileSync(path);
 a.equal(sha(data),x.sha256,x.path);
 if(/\.(js|html)$/.test(x.path)){
  a.doesNotMatch(data.toString(),/\.(get|has)\(["']silt(?:Pair|Restitution|Friction)["']\)/);
  a.ok(!data.includes('fl-i01-pathway'));
 }
}
const [govern,isolated]=['ordinary-in04','ordinary-in05'].map(n=>read(n,'summary.json'));
a.deepEqual([govern.commit,isolated.commit],[q.base,candidate.candidate]);
const relative=report=>report.cases[0].timeline.map(r=>r.units.map(u=>[u.position,u.velocity]));
for(const x of [govern,isolated]){
 a.equal(x.status,'PASS');a.equal(x.cases[0].inventoryQ,8);a.equal(x.cases[0].events.length,0);
 a.equal(x.cases[0].receiptParityAtContact,true);
}
a.deepEqual(relative(govern),relative(isolated));
const final={...hosted,build:{files:541,windowsLinuxExact:true,exactPromotedOutputs:true,selectorsCompiledOut:true,ordinaryFixtureUnavailable:true},
 c01:{windows:winC01,linux:c01,windowsDirectory:winDir},ordinary:{mountedPhysicsExact:true,receiptsAndEightQ:true},
 scenario:{revision:7,fingerprint:m.scenario.fingerprint,changed:false}};
put('CI09-verified.json',final);
console.log(JSON.stringify({verdict:'PASS',checks:389,supplemental,flow:12,ui04:45,build:541,c01:18}));