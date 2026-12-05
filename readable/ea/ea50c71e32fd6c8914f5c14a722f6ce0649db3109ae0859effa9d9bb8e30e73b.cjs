const fs=require('fs'),p=require('path'),cp=require('child_process'),a=require('assert/strict');
const r=__dirname.replaceAll('\\','/'),e=p.join(r,'evidence');
const run=(cwd,args,name,count,env={})=>{
 const res=cp.spawnSync(process.execPath,args,{cwd,env:{...process.env,...env},encoding:'utf8',windowsHide:true,maxBuffer:18e6});
 const log=res.stdout+res.stderr;fs.writeFileSync(p.join(e,name),log,{flag:'wx'});
 a.equal(res.status,0,name);a.match(log,new RegExp('^# pass '+count+'\\r?$','m'));console.log(name,count);
};
const old='E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence/IN03-parity.mjs';
for(const name of ['in03','in04'])run(p.join(r,name),['--test-reporter=tap',old,p.join(r,name),p.join(e,'ordinary-'+name+'.json')],
 'ordinary-'+name+'.tap',2);
const read=f=>JSON.parse(fs.readFileSync(p.join(e,f)));
const before=read('ordinary-in03.json'),after=read('ordinary-in04.json'),m=read('IN04-C1-manifest.json');
a.equal(before.source,m.base);a.equal(after.source,m.candidate);a.deepEqual(before.observations,after.observations);
const ui=['testC2ContextualLabels','testF1SiltFlow','testUI03PlayerInformation','testUI04ShelfInformation'];
run(p.join(r,'in04'),['--test','--test-reporter=tap',...ui.map(x=>'scripts/'+x+'.mjs')],'UI04-IN04.tap',45);
run(p.join(r,'in04'),['--test','--test-reporter=tap','scripts/testPI06SiltImpactFriction.mjs'],'PI06-on-IN04.tap',20,
 {BLOB_PI06_REPORT:p.join(e,'PI06-on-IN04.json')});
a.deepEqual(read('PI06-mounted.json'),read('PI06-on-IN04.json'));
fs.writeFileSync(p.join(e,'IN04-parity.json'),JSON.stringify({verdict:'PASS',base:m.base,candidate:m.candidate,
 measuredOrdinaryOwnerStateIdentical:true,admittedIsolatedAndIntegratedMountedStateIdentical:true,ui04:45,
 ordinaryWitnesses:before.observations,exact:true},null,2)+'\n',{flag:'wx'});
