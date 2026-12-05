const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.root,'evidence',...n), base=(...n)=>p.join(q.prev,'evidence',...n);
const readAt=path=>JSON.parse(fs.readFileSync(path,'utf8').replace(/^\ufeff/,''));
const r=(...n)=>readAt(e(...n)), prior=(...n)=>readAt(base(...n));
const sha=x=>c.createHash('sha256').update(x).digest('hex'), pub=r('CI10-publication.json'), man=r('IN06-C1-manifest.json');
const det=r('CI10-deterministic-attempt-1.json'), browser=r('CI10-chromium-attempt-1.json');
for(const report of [det,browser]){
 a.equal(report.source,pub.commit);a.equal(report.run.conclusion,'success');a.equal(report.artifacts.length,1);
}
function sourceOf(report,name){
 const record=report.artifacts[0],zip=e('hosted-archive',report.archive,record.filename);
 a.equal(sha(fs.readFileSync(zip)),record.sha256);a.equal(fs.statSync(zip).size,record.bytes);
 const item=record.listing.find(x=>x===name||x.endsWith('/'+name));a.ok(item,name);
 return cp.execFileSync('tar',['-xOf',zip,item],{maxBuffer:96e6,windowsHide:true});
}
const get=(report,name)=>JSON.parse(sourceOf(report,name));
const linux=get(det,'summary.json'), known=prior('CI09-verified.json'), expectedBuild=prior('CI09-local','summary.json').buildFiles;
a.equal(linux.verdict,'PASS');a.equal(linux.source,pub.commit);
const counts=Object.fromEntries(linux.cases.filter(c=>c.passed).map(c=>[c.id,c.passed]));
a.deepEqual(counts,known.counts);a.equal(Object.values(counts).reduce((a,b)=>a+b),389);
const supplemental=linux.cases.filter(x=>x.id!=='production-build'&&x.verdict==='PASS'&&x.passed===0).length;
a.equal(supplemental,9);
const exceptions=linux.cases.filter(c=>c.verdict==='BASELINE_EXCEPTION').map(c=>[c.id,c.expected]);a.deepEqual(exceptions,known.exceptions);
a.deepEqual(linux.buildFiles,expectedBuild);a.equal(linux.buildFiles.length,541);
for(const [name,n] of [['WAVE15.log',24],['FL-I01.log',12],['UI04.log',45]])
 a.match(sourceOf(det,name).toString(),new RegExp('^# pass '+n+'$','m'));
a.deepEqual(get(det,'FL-I01.json'),prior('FL-I01-IN05-measurements.json'));
for(const name of ['mounted.json','pi05-mounted.json','pi06-mounted.json'])
 {
  const {source:now,...result}=get(det,name), {source:previous,...baseline}=prior('CI09-local',name);
  if(previous!==undefined||now!==undefined){a.equal(previous,q.ci);a.equal(now,pub.commit);}
  a.deepEqual(result,baseline);
 }
const c01=get(browser,'CI10_CHROMIUM_RESULTS/summary.json');
const pin=x=>{
 a.equal(x.verdict,'PASS');a.equal(x.assertions,18);a.equal(x.timeoutSeconds,240);
 a.equal(x.playwright,'1.62.1');a.equal(x.chromiumRevision,'1234');a.equal(x.chromium,'151.0.7922.34');
};
pin(c01);a.equal(c01.source,pub.commit);
const legacy=get(browser,'CI10_LEGACY_RESULTS/summary.json'), impact=get(browser,'CI10_MOUNTED_RESULTS/summary.json'), shelf=get(browser,'CI10_SHELF_RESULTS/UI04-browser.json');
for(const [now,previous] of [[legacy,prior('CI09-hosted-legacy.json')],[impact,prior('CI09-hosted-impact.json')]]){
 a.equal(now.status,'PASS');a.equal(now.commit,pub.commit);a.equal(now.cases.length,previous.cases.length);
 for(const [index,row] of now.cases.entries()){
  const last=previous.cases[index];
  a.equal(row.mode,last.mode);a.equal(row.inventoryQ,8);a.equal(row.receiptParityAtContact,true);
  a.equal(row.events.length,last.events.length);a.equal(row.retrievals.length,last.retrievals.length);
  for(const [i,x] of row.events.entries()){
   const y=last.events[i];
   for(const k of ['impulse','kineticEnergyBefore','kineticEnergyAfter','kineticEnergyLost'])
    a.ok(Math.abs(x[k]-y[k])<=1e-10,k);
   if(x.impactFriction)for(const k of ['magnitude','slipBefore','slipAfter','normalEnergyLost','tangentialEnergyLost'])
    a.ok(Math.abs(x.impactFriction[k]-y.impactFriction[k])<=1e-10,k);
  }
 }
}
a.equal(shelf.verdict,'PASS');a.equal(shelf.active.model.actualRecipient,shelf.active.owner.receiverId);
a.equal(shelf.active.model.current01,shelf.active.owner.acceptedCurrent01);
a.match(shelf.active.text,/current (accepted|limited)/i);
const record={verdict:'PASS',candidate:man.candidate,tooling:pub.commit,counts,supplemental,ui04:45,c01:{linux:c01},exceptions,
 experiments:{pi07:7,pi08:8,flI01:12,flI02:9},hosted:{deterministic:det,chromium:browser},sourcePublication:pub.commit,
 mounted:{legacy:legacy.cases.length,tangential:impact.cases.length,shelf:'PASS'},buildFileCount:541};
function put(file,record){fs.writeFileSync(e(file),JSON.stringify(record,null,2)+'\n',{flag:'wx'});}
if(process.argv.includes('--hosted-only')){
 put('CI10-hosted-verified.json',record);put('CI10-hosted-impact.json',impact);put('CI10-hosted-legacy.json',legacy);put('CI10-hosted-shelf.json',shelf);
 console.log(JSON.stringify({hosted:'PASS',legacy:legacy.cases.length,pi06:impact.cases.length,c01:18}));process.exit(0);
}
const win=r('CI10-local','summary.json');a.equal(win.verdict,'PASS');a.equal(win.source,pub.commit);
a.deepEqual(win.cases,linux.cases);a.deepEqual(win.buildFiles,linux.buildFiles);
for(const name of ['mounted.json','pi05-mounted.json','pi06-mounted.json'])a.deepEqual(r('CI10-local',name),get(det,name));
for(const [name,n] of [['CI10-new-tests.tap',24],['CI10-UI04.tap',45],['CI10-FL-I01.tap',12]])
 a.match(fs.readFileSync(e(name),'utf8'),new RegExp('^# pass '+n+'\\r?$','m'));
const windowsDir=fs.existsSync(e('CI10-C01-retry','summary.json'))?'CI10-C01-retry':'CI10-C01';
const windows=r(windowsDir,'summary.json');pin(windows);a.equal(windows.source,man.candidate);
for(const file of expectedBuild){
 const data=fs.readFileSync(e('IN06-production',file.path));a.equal(sha(data),file.sha256,file.path);
 if(/\.(js|html)$/.test(file.path)){
  a.doesNotMatch(data.toString(),/\.(get|has)\(["']silt(?:Pair|Restitution|Friction)["']\)/);
  a.doesNotMatch(data.toString(),/\b(?:fl-i02-topology|pi08-attachment)\b/);
 }
}
const old=prior('ordinary-in05','summary.json'), next=r('ordinary-in06','summary.json');
a.equal(old.commit,q.base);a.equal(next.commit,man.candidate);
const physical=x=>x.cases[0].timeline.map(x=>x.units.map(u=>[u.position,u.velocity]));
for(const x of [old,next]){
 a.equal(x.status,'PASS');a.equal(x.cases[0].inventoryQ,8);a.equal(x.cases[0].events.length,0);a.equal(x.cases[0].receiptParityAtContact,true);
}
a.deepEqual(physical(old),physical(next));
const journey=r('foundation-journey','summary.json'), gates=r('foundation-gate.json');
a.equal(journey.movement.pass,true);a.equal(journey.journey.pass,true);a.equal(journey.journey.transitions.length,2);a.equal(gates.passed,10);
const final={...record,c01:{windows,linux:c01,windowsDir},build:{files:541,crossPlatformIdentical:true,productionReferenceIdentical:true,experimentalActivationAbsent:true},
 ordinary:{physicalTraceExact:true,Q8:true,receipts:true},foundation:{movementSeconds:journey.movement.simulatedSeconds,preparedCrossings:journey.journey.transitions.length,gateRepetitions:gates.passed},
 scenario:pub.scenario};
put('CI10-verified.json',final);console.log(JSON.stringify({verdict:'PASS',categorized:389,ui04:45,supplemental,c01:18,localModels:17,analyticPI07:7,build:541}));
