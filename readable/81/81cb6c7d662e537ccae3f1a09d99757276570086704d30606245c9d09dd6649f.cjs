const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","git01":"E:/BLOB-GIT01","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),cp=require('node:child_process'),c=require('node:crypto');
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const f=name=>p.join(q.e,name), parse=x=>JSON.parse(fs.readFileSync(x));
const prev=parse(f('IN02-P1-verified.json'));
a.equal(prev.verdict,'PASS');a.equal(prev.governing,q.base);
const parent=q.w10+'/in02/src/contact/siltPairAdmission.json';
const mp=parse(parent);
const originalHash=sha(fs.readFileSync(parent));
a.equal(originalHash,'165ffca84f5c3bb39f792cffe1c771f6c7149b9f43221df5ba98c0f4779053c4');
a.deepEqual(mp.dimensionalContract.units,['Lw','Ts','Mr','Q']);
a.deepEqual(mp.dimensionalContract.SI,{metersPerLw:null,kilogramsPerMr:null,secondsPerTs:1});
a.equal(mp.separationMarginLw,.001);a.equal(mp.fixedSurfaceExclusionSeconds,.00001);
a.deepEqual(Object.keys(mp.massFixturesMr).sort(),['equal','one-to-three']);
a.ok(Object.values(mp.radiiLw).every(x=>x===.06));
const approval='C:/Users/vrocc_000/.codex/attachments/3552b52c-a2c1-4a34-bc96-244d236f9c02/Pasted text.txt';
const order=fs.readFileSync(approval);
a.ok(order.toString().includes('PI05-I1 — Controlled restitution experiment'));
const report=cp.spawnSync(process.execPath,['--test','--test-reporter=tap',f('NF06-geometry.test.mjs')],{encoding:'utf8',windowsHide:true});
fs.writeFileSync(f('NF06.tap'),report.stdout+report.stderr,{flag:'wx'});
a.equal(report.status,0);a.match(report.stdout,/^# pass 8\r?$/m);
const pathOld={nf02:q.old+'/evidence/NF02-contract.json',nf04:q.old+'/evidence/NF04-approved-scope.json',nf05:q.w10+'/evidence/NF05-conservation.md'};
const inputs=Object.fromEntries(Object.entries(pathOld).map(([key,name])=>[key,sha(fs.readFileSync(name))]));
const ruled={status:'APPROVED_AGAINST_EXISTING_NUMERICAL_STANDARDS',scope:'Six separate PI05 development fixtures and existing owner only',source:q.base,
 authorizationSHA256:sha(order),promotionEvidence:prev.evidenceCommit,admittedParentSHA256:originalHash,existingContracts:inputs,
 units:mp.dimensionalContract.units,SI:mp.dimensionalContract.SI,
 contractSHA256:sha(fs.readFileSync(f('NF06-geometry.md'))),testsSHA256:sha(fs.readFileSync(f('NF06-geometry.test.mjs'))),
 acceptance:{pass:8,tolerance:'1e-12*(1+max(abs(a),abs(b)))',directedContact:true,atomicSpeedLimit:true}};
fs.writeFileSync(f('NF06-numerical-gate.json'),JSON.stringify(ruled,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(ruled));
