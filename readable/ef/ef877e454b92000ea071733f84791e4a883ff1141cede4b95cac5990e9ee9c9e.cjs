const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","evProm":"6af248e189942b9cace5123ee4f0c54ec9fa736b","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto'),cp=require('node:child_process');
const hash=x=>c.createHash('sha256').update(x).digest('hex'), e=(...x)=>p.join(q.e,...x);
const read=(...x)=>JSON.parse(fs.readFileSync(p.join(...x)));
const raw=(root,args)=>cp.execFileSync('git',['--no-optional-locks','-C',root,...args],{windowsHide:true,maxBuffer:72e6,stdio:['ignore','pipe','inherit']});
const git=(root,...args)=>raw(root,args).toString().trimEnd();
const put=(name,data)=>{const file=p.join(q.ci,name);fs.mkdirSync(p.dirname(file),{recursive:true});fs.writeFileSync(file,data,{flag:'wx'});};
const write=(name,data)=>fs.writeFileSync(e(name),data,{flag:'wx'});
const json=x=>JSON.stringify(x,null,2)+'\n', prior=q.w10+'/ci05';
const pin=read(q.e,'PI05-I1-manifest.json'), qualify=read(q.e,'PI05-qualification.json');
a.equal(pin.candidate,qualify.candidate);a.equal(qualify.verdict,'PASS');
a.equal(git(q.ci,'rev-parse','HEAD'),pin.candidate);a.equal(git(q.ci,'status','--porcelain=v1','-uall'),'');
a.equal(git(prior,'rev-parse','HEAD'),q.tools);a.equal(git(prior,'status','--porcelain=v1','-uall'),'');
const prev=read(q.w10,'evidence','CI05-tooling-manifest.json');
for(const row of prev.files) {
 const contents=fs.readFileSync(p.join(prior,row.path));a.equal(hash(contents),row.sha256,row.path);
 if(/^BLOB_BOT_SERIES1\/director\//.test(row.path)||row.path==='scripts/verifyCI05Chromium.mjs')put(row.path,contents);
}
const plan=read(prior,'scripts','ci05-plan.json');
plan.push(
 {id:'nf06-geometry',count:8,args:['--test','--test-reporter=tap','BLOB_BOT_SERIES1/director/numerics/NF06-geometry.test.mjs']},
 {id:'pi05-restitution',count:19,args:['--test','--test-reporter=tap','scripts/testPI05Restitution.mjs']},
 {id:'director-revision-5',count:4,args:['--test','--test-reporter=tap','BLOB_BOT_SERIES1/director/pi05-admission.test.mjs']}
);
put('scripts/ci06-plan.json',json(plan));
const verifyPath=p.join(prior,'scripts','ci05-verify.mjs');
let verify=fs.readFileSync(verifyPath,'utf8').replaceAll('CI05_RESULTS','CI06_RESULTS').replace('./ci05-plan.json','./ci06-plan.json');
const replace=(v,a0,b)=>{a.ok(v.includes(a0),a0);return v.replace(a0,b);};
verify=replace(verify,"const revision3 = path.resolve(process.argv[5] ?? '');","const revision3 = path.resolve(process.argv[5] ?? '');\nconst revision4=path.resolve(process.argv[6] ?? '');");
verify=replace(verify,"assert.equal(git('-C', revision3, 'status', '--porcelain'), '');","assert.equal(git('-C', revision3, 'status', '--porcelain'), '');\nassert.equal(git('-C', revision4, 'rev-parse', 'HEAD'), '85b2b2732321646d0b9eed9fc159b72b87dff790');\nassert.equal(git('-C', revision4, 'status', '--porcelain'), '');");
verify=replace(verify,"check.id === 'director-revision-3' ? revision3 : cwd","check.id === 'director-revision-3' ? revision3 : check.id === 'director-revision-4' ? revision4 : cwd");
verify=replace(verify,"BLOB_DIRECTOR_RUNNER_SHA:source,","BLOB_DIRECTOR_RUNNER_SHA:check.id==='director-revision-4'?'85b2b2732321646d0b9eed9fc159b72b87dff790':source, BLOB_PI05_REPORT:path.join(out,'pi05-mounted.json'),");
put('scripts/ci06-verify.mjs',verify);
put('scripts/verifyCI06Mounted.mjs',fs.readFileSync(e('PI05-browser.mjs')));
put('BLOB_BOT_SERIES1/director/numerics/NF06-geometry.test.mjs',fs.readFileSync(e('NF06-geometry.test.mjs')));
put('BLOB_BOT_SERIES1/director/pi05-admission.mjs',"import {readFileSync} from 'node:fs';\nimport {isDeepStrictEqual} from 'node:util';\nimport {buildCompatibility,readBuildIdentity} from './build-compatibility.mjs';\nconst registry=JSON.parse(readFileSync(new URL('./scenarios/pi05-revision-5/admission.json',import.meta.url),'utf8'));\nexport function readPI05Scenarios() { return structuredClone(registry.scenarios); }\nexport function validatePI05Scenario(scenario,identity,toolingHead) {\n if(scenario?.schema!==registry.schema||scenario.revision!==registry.revision)\n  return {status:'INVALID_SETUP',code:'UNSUPPORTED_SCENARIO_REVISION'};\n const admitted=registry.scenarios.find(row=>row.id===scenario.id);\n if(!admitted||!isDeepStrictEqual(admitted,scenario))\n  return {status:'INVALID_SETUP',code:'UNAPPROVED_RESTITUTION_FIXTURE'};\n const result=buildCompatibility(identity,registry.source.commit);\n if(result.status!=='PASS')return result;\n if(identity.gameplayFingerprint!==registry.source.fingerprint)\n  return {status:'INCOMPATIBLE_BUILD',code:'UNADMITTED_FINGERPRINT'};\n if(identity.commit!==registry.source.commit&&identity.commit!==toolingHead)\n  return {status:'INCOMPATIBLE_BUILD',code:'UNAPPROVED_SOURCE_COMMIT'};\n return {status:'PASS',code:result.code,classification:admitted.classification};\n}\nexport function readPI05Scenario(root,id,toolingHead) {\n return validatePI05Scenario(registry.scenarios.find(row=>row.id===id),readBuildIdentity(root,registry.source.commit),toolingHead);\n}\n");
put('BLOB_BOT_SERIES1/director/pi05-admission.test.mjs',"import assert from 'node:assert/strict';\nimport {test} from 'node:test';\nimport {readFileSync} from 'node:fs';\nimport {readBuildIdentity} from './build-compatibility.mjs';\nimport {readPI05Scenarios,validatePI05Scenario} from './pi05-admission.mjs';\nconst contract=JSON.parse(readFileSync(new URL('./scenarios/pi05-revision-5/admission.json',import.meta.url)));\nconst identity=readBuildIdentity(process.cwd(),contract.source.commit);\nconst approval=process.env.BLOB_DIRECTOR_RUNNER_SHA;\nconst rows=readPI05Scenarios(), first=rows[0];\ntest('revision five admits exactly six frozen development scenarios',()=>{\n assert.equal(rows.length,6);\n for(const row of rows)assert.equal(validatePI05Scenario(row,identity,approval).status,'PASS',row.id);\n assert.equal(validatePI05Scenario(first,{...identity,commit:contract.source.commit}).status,'PASS');\n});\ntest('revisions 2, 3, 4 and unknown revisions do not grant revision five authority',()=>{\n for(const revision of [2,3,4,6,900])assert.equal(validatePI05Scenario({...first,revision},identity,approval).code,'UNSUPPORTED_SCENARIO_REVISION');\n});\ntest('modified input bytes and unrelated ancestry fail closed',()=>{\n assert.equal(validatePI05Scenario(first,{...identity,gameplayAncestry:false},approval).code,'BASELINE_ANCESTRY_MISMATCH');\n assert.equal(validatePI05Scenario(first,{...identity,workingGameplayDifferences:['src/main.js']},approval).code,'MODIFIED_GAMEPLAY_INPUTS');\n assert.equal(validatePI05Scenario(first,{...identity,gameplayFingerprint:'f'.repeat(64)},approval).code,'GAMEPLAY_FINGERPRINT_MISMATCH');\n});\ntest('unapproved descendants and modified fixture content reject',()=>{\n assert.equal(validatePI05Scenario(first,{...identity,commit:'f'.repeat(40)},approval).code,'UNAPPROVED_SOURCE_COMMIT');\n for(const change of [{restitution:.6},{massFixture:'1:4'},{classification:'human-accepted'},{reserve:900},{mode:'ordinary'}])\n  assert.equal(validatePI05Scenario({...first,...change},identity,approval).code,'UNAPPROVED_RESTITUTION_FIXTURE');\n});\n");
async function finish(){
 const {pathToFileURL}=require('node:url');
 const {readBuildIdentity}=await import(pathToFileURL(p.join(q.ci,'BLOB_BOT_SERIES1/director/build-compatibility.mjs')).href);
 const identity=readBuildIdentity(q.physics,pin.candidate);
 a.equal(identity.commit,pin.candidate);a.ok(identity.gameplayAncestry);a.deepEqual(identity.workingGameplayDifferences,[]);
 const old=read(q.physics,'src','contact','siltPairAdmission.json');
 const fixture=read(q.physics,'src','contact','siltPairRestitutionAdmission.json');
 const node=read(q.e,'PI05-mounted.json');
 const browser=read(q.e,'pi05-browser','summary.json');
 a.equal(node.source,pin.candidate);a.equal(browser.commit,pin.candidate);a.equal(browser.cases.length,9);
 const schema='blob.pi05-restitution.v1', revision=5;
 const scenarios=Object.entries(fixture.fixtures).map(([mode,{massFixture,restitution}])=>{
   const id=mode.slice(5), sample=browser.cases.find(r=>r.mode===id&&!r.miss);
   a.ok(sample&&sample.events.length===1);
   const mounted=node.mounted.find(r=>r.id===id);
   a.ok(mounted&&mounted.events.length===1);
   return {schema,revision,id,mode,massFixture,restitution,classification:'staged-engineering',
    host:fixture.scope.host,cell:fixture.scope.cell,ids:fixture.scope.ids,initial:old.measuredCorridor.seed,
    expectedContacts:1,context:sample.trialSetup,grainWitnesses:sample.initial.map(x=>({id:x.id,scope:x.stamp,releaseSequence:x.releaseSequence})),
    mountedWitness:{frameId:mounted.events[0].frame,mountSequence:mounted.events[0].mountSequence}};
 });
 const registry={schema,revision,source:{commit:pin.candidate,fingerprint:identity.gameplayFingerprint,base:q.base},
  previous:{2:q.prior,3:q.ui3,4:q.tools},calibrationSHA256:hash(fs.readFileSync(p.join(q.physics,'src/contact/siltPairRestitutionAdmission.json'))),
  numericalGate:read(q.e,'NF06-numerical-gate.json').contractSHA256,scenarios};
 put('BLOB_BOT_SERIES1/director/scenarios/pi05-revision-5/admission.json',json(registry));
 write('DL-EXP-014-admission.json',json(registry));
 let workflow=fs.readFileSync(p.join(prior,'.github/workflows/blob-ci05-deterministic.yml'),'utf8')
  .replaceAll('CI05','CI06').replaceAll('ci05','ci06').replace('candidate/ci06-in02-i1','candidate/ci06-pi05-i1');
 const oldRun='          node scripts/ci06-verify.mjs CI06_RESULTS --numerical "$RUNNER_TEMP/blob-wave09-in01" "$RUNNER_TEMP/blob-wave10-ui03-rev3"';
 workflow=replace(workflow,oldRun,'          git worktree add --detach "$RUNNER_TEMP/blob-wave10-in02-rev4" 85b2b2732321646d0b9eed9fc159b72b87dff790\n'+oldRun+' "$RUNNER_TEMP/blob-wave10-in02-rev4"');
 workflow=replace(workflow,'            CI06_RESULTS/mounted.json','            CI06_RESULTS/mounted.json\n            CI06_RESULTS/pi05-mounted.json');
 put('.github/workflows/blob-ci06-deterministic.yml',workflow);
 let browserYAML=fs.readFileSync(p.join(prior,'.github/workflows/blob-ci05-chromium.yml'),'utf8')
   .replaceAll('CI05','CI06').replaceAll('ci05','ci06').replace('candidate/ci06-in02-i1','candidate/ci06-pi05-i1')
   .replace('scripts/verifyCI06Chromium.mjs','scripts/verifyCI05Chromium.mjs');
 put('.github/workflows/blob-ci06-chromium.yml',browserYAML);
 const paths=git(q.ci,'status','--porcelain=v1','-uall').split(/\r?\n/).map(row=>row.slice(3)).filter(Boolean).sort();
 a.ok(paths.length>20&&paths.every(x=>/^(.github\/workflows\/|BLOB_BOT_SERIES1\/director\/|scripts\/)/.test(x)));
 raw(q.ci,['add','--',...paths]);raw(q.ci,['diff','--cached','--check']);
 raw(q.ci,['-c','core.hooksPath='+q.root+'/no-hooks','commit','-m','test(ci06): admit exact PI05 revision five and run independent gates']);
 const commit=git(q.ci,'rev-parse','HEAD');a.equal(git(q.ci,'rev-parse','HEAD^'),pin.candidate);
 for(const tree of ['src','public','index.html','package.json','package-lock.json'])a.equal(git(q.ci,'rev-parse','HEAD:'+tree),git(q.ci,'rev-parse',pin.candidate+':'+tree),tree);
 const patch=raw(q.ci,['diff','--binary',pin.candidate,commit]);write('CI06-tooling.patch',patch);
 const outputs={commit,source:pin.candidate,branch:'candidate/ci06-pi05-i1',fingerprint:identity.gameplayFingerprint,
  files:paths.map(path=>({path,sha256:hash(raw(q.ci,['cat-file','blob',commit+':'+path]))})),patchSHA256:hash(patch)};
 write('CI06-tooling-manifest.json',json(outputs));console.log(JSON.stringify({ci06:commit,physics:pin.candidate,files:paths.length}));
}
finish().catch(error=>{console.error(error);process.exitCode=1;});
