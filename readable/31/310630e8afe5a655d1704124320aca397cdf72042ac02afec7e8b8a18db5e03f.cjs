const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"18491dcdd608d5e06868a7da573de106ba25647d","pi":"e25cb89a7b5f1c90fd162eb0c8649fa56afefac2","ci":"0ce25cb38a303a63bcb86adb3be6c820fcde182f","ui":"d2236ace722f9d3449035c0125bc5d493c983934","ev":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","attachment":"C:/Users/vrocc_000/.codex/attachments/0926624f-ce65-4fa6-ab21-2123c0ddf6f5/Pasted text.txt","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/sources","a":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in02","b":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/pi05","c":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-in02","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in03","u":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-exact","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ci07","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/publication"}, fs=require('node:fs'), cp=require('node:child_process'), p=require('node:path'), a=require('node:assert/strict');
const r=(cwd,args,name,count)=>{
 const t=cp.spawnSync(process.execPath,args,{cwd,encoding:'utf8',windowsHide:true,maxBuffer:16e6});
 const log=t.stdout+t.stderr;fs.writeFileSync(p.join(q.e,name),log,{flag:'wx'});
 a.equal(t.status,0,name);a.match(log,new RegExp('^# pass '+count+'\\r?$','m'));console.log(name,count);
};
const refs=JSON.parse(fs.readFileSync(p.join(q.e,'IN03-configurations.json')));
for(const [key,cwd] of Object.entries({A:q.a,B:q.b,C:q.c,D:q.d})) {
 r(cwd,['--test-reporter=tap',q.w10+'/evidence/IN02-parity.mjs',cwd,p.join(q.e,'parity-'+key+'.json')],'parity-'+key+'.tap',2);
}
const read=key=>JSON.parse(fs.readFileSync(p.join(q.e,'parity-'+key+'.json')));
const baseline=read('A').observations;
for(const [key,ref] of Object.entries(refs).filter(([key])=>key!=='UI04')) {
 const x=read(key);
 a.equal(x.source,ref);a.equal(x.observations.information,true);
 a.deepEqual(x.observations,baseline);
}
fs.copyFileSync(q.w10+'/evidence/IN02-parity.mjs',p.join(q.e,'IN03-parity.mjs'),fs.constants.COPYFILE_EXCL);
fs.writeFileSync(p.join(q.e,'IN03-four-configuration-parity.json'),JSON.stringify({verdict:'PASS',configurations:refs,
 exactPhysicalEquality:true,scope:['ordinary PI02 release, PI03 actual fixed recipient, material identity and custody, reserve and attachment snapshot, progression and ledger','accepted Flow sample and receiver before/after, reserve release, unchanged inventory and Host receipts'],
 parity:baseline},null,2)+'\n',{flag:'wx'});
const tests=['scripts/testC2ContextualLabels.mjs','scripts/testF1SiltFlow.mjs','scripts/testUI03PlayerInformation.mjs','scripts/testUI04ShelfInformation.mjs'];
for(const [key,cwd] of Object.entries({exact:q.u,onIN02:q.c,combined:q.d})) r(cwd,['--test','--test-reporter=tap',...tests],'UI04-'+key+'.tap',45);
fs.writeFileSync(p.join(q.e,'UI04-I2-verification.json'),JSON.stringify({verdict:'PASS',references:refs,
 independent:{exact:45,onIN02:45},combined:45,sourcePatch:'UI04-I1.patch',exactPhysics:true,
 cases:['same-step accepted owner','actual vs intended','live vs retained','missing/stale/remount','interruption and presentation fallback']},null,2)+'\n',{flag:'wx'});
