const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"fca9ae3af6bdbd7a2ed26984091251308c0f591b","uiSha":"c68944ae723976273d5f2577c4d6c48d529c7362","uiRev":"133c979aa0fd420eeede40d51df55c7bda668663","ci03":"c8c9136f4f4d2387a1f02f71c88908f1c5f4a65b","chromium":"bdbabf733c40fa36cbd44b2e9c7eb3472dd7b97d","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/evidence","uiOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ciOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","pinBrowser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","w7":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence","runtime":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/runtime","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/npm-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/vite-cache","architecture":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/architecture","prevPub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence/wave08-published/fresh-remote/EVIDENCE/director/wave-08/v1","ci04":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04","runtimeHead":"18c891838a1e8710e32c550b936341e42466cbe1","ciFinal":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04-final","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","maint":"2ced7acdb5a3f6a30629c0a824e97890abcc52b8","reg":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","blue":"docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md","ciHead":"e6688a95d3e2bcb04dd098a40743b84764c49307","repoDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/pi04","combined":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/in02","uiWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ui04","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/publication","dHead":"18491dcdd608d5e06868a7da573de106ba25647d","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ci05"};
const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),a=require('node:assert/strict'),crypto=require('node:crypto');
const root=q.ciWork;
const gf=(where,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',where,...args],{windowsHide:true,maxBuffer:64e6,stdio:['ignore','pipe','inherit']});
const git=(...args)=>gf(root,...args).toString().trimEnd();
const read=(...names)=>fs.readFileSync(p.join(...names));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
const put=(name,bytes)=>{const f=p.join(root,name);fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,bytes,{flag:'wx'});};
const copy=(name,where,...source)=>put(name,read(where,...source));
const evidence=(name,bytes)=>fs.writeFileSync(p.join(q.evidence,name),bytes,{flag:'wx'});
a.equal(git('rev-parse','HEAD'),q.dHead);a.equal(git('status','--porcelain=v1','-uall'),'');
const oldCI=q.old+'/ci04-fresh';
const plan=JSON.parse(read(oldCI,'scripts/ci04-plan.json'));
plan.push({id:'ui03-owner-traces',count:5,args:['--test','scripts/testUI03PlayerInformation.mjs']},
 {id:'director-revision-3',count:3,args:['--test','BLOB_BOT_SERIES1/director/ui03-readmission.test.mjs']},
 {id:'director-revision-4',count:5,args:['--test','BLOB_BOT_SERIES1/director/in02-admission.test.mjs']},
 {id:'conservation-accounting',count:4,args:['--test','BLOB_BOT_SERIES1/director/numerics/NF05-conservation.test.mjs']});
put('scripts/ci05-plan.json',json(plan));
let runner=read(oldCI,'scripts/ci04-verify.mjs').toString().replaceAll('CI04_RESULTS','CI05_RESULTS').replace('./ci04-plan.json','./ci05-plan.json');
runner=runner.replace("const baseline = path.resolve(process.argv[4] ?? '');","const baseline = path.resolve(process.argv[4] ?? '');\nconst revision3 = path.resolve(process.argv[5] ?? '');");
runner=runner.replace("assert.equal(git('-C', baseline, 'status', '--porcelain'), '');","assert.equal(git('-C', baseline, 'status', '--porcelain'), '');\nassert.equal(git('-C', revision3, 'rev-parse', 'HEAD'), '133c979aa0fd420eeede40d51df55c7bda668663');\nassert.equal(git('-C', revision3, 'status', '--porcelain'), '');");
runner=runner.replace("cwd: check.id === 'director-compatibility' ? baseline : cwd,", "cwd: check.id === 'director-compatibility' ? baseline : check.id === 'director-revision-3' ? revision3 : cwd,");
runner=runner.replace("env: { ...process.env, ...(check.id === 'pi04-runtime' ?", "env: { ...process.env, BLOB_DIRECTOR_RUNNER_SHA:source, BLOB_DIRECTOR_IN01_ROOT:baseline, BLOB_NF05_MOUNTED:path.join(out,'mounted.json'), ...(check.id === 'pi04-runtime' ?");
put('scripts/ci05-verify.mjs',runner);
const director='BLOB_BOT_SERIES1/director/';
for(const name of ['NF02-contract.json','NF02-contract.test.mjs','NF02-verify.mjs','NF04-approved-scope.json','NF04-contract.test.mjs','PI04-reference.mjs','PI04-reference.test.mjs','NF05-conservation.test.mjs']){
 copy(director+'numerics/'+name,q.oldEvidence===q.evidence?q.evidence:(name.startsWith('NF05')?q.evidence:q.oldEvidence),name);
}
put(director+'in02-admission.mjs',"import {readFileSync} from 'node:fs';\nimport {isDeepStrictEqual} from 'node:util';\nimport {buildCompatibility,readBuildIdentity} from './build-compatibility.mjs';\n\nconst spec=JSON.parse(readFileSync(new URL('./scenarios/in02-revision-4/admission.json',import.meta.url),'utf8'));\nexport const IN02_SCENARIOS=Object.freeze(spec.scenarios.map(row=>Object.freeze({...row,pair:Object.freeze(row.pair)})));\n\nexport function validateIn02Scenario(scenario,identity,approvedToolingCommit) {\n  if (scenario?.schema!==spec.schema||scenario.revision!==spec.revision) {\n    return {status:'INVALID_SETUP',code:'UNSUPPORTED_SCENARIO_REVISION'};\n  }\n  const admitted=IN02_SCENARIOS.find(row=>row.id===scenario.id);\n  if (!admitted||!isDeepStrictEqual(scenario,admitted)) {\n    return {status:'INVALID_SETUP',code:'UNSUPPORTED_EXPERIMENT_CONFIGURATION'};\n  }\n  const checkpoint=spec.sources[admitted.source];\n  const outcome=buildCompatibility(identity,checkpoint.commit);\n  if (outcome.status!=='PASS') return outcome;\n  if (identity.gameplayFingerprint!==checkpoint.fingerprint) {\n    return {status:'INCOMPATIBLE_BUILD',code:'UNADMITTED_FINGERPRINT'};\n  }\n  if (identity.commit!==checkpoint.commit\n      && !(admitted.source==='IN02'&&identity.commit===approvedToolingCommit)) {\n    return {status:'INCOMPATIBLE_BUILD',code:'UNAPPROVED_SOURCE_COMMIT'};\n  }\n  return {status:'PASS',code:outcome.code,classification:admitted.classification};\n}\n\nexport function readIn02Scenario(root,id,approvedToolingCommit) {\n  const scenario=IN02_SCENARIOS.find(row=>row.id===id);\n  if (!scenario) return {status:'INVALID_SETUP',code:'UNSUPPORTED_EXPERIMENT_CONFIGURATION'};\n  return validateIn02Scenario(scenario,readBuildIdentity(root,spec.sources[scenario.source].commit),approvedToolingCommit);\n}\n");
put(director+'in02-admission.test.mjs',"import assert from 'node:assert/strict';\nimport {test} from 'node:test';\nimport {readFileSync} from 'node:fs';\nimport {readBuildIdentity} from './build-compatibility.mjs';\nimport {IN02_SCENARIOS,validateIn02Scenario} from './in02-admission.mjs';\nconst spec=JSON.parse(readFileSync(new URL('./scenarios/in02-revision-4/admission.json',import.meta.url)));\nconst approved=process.env.BLOB_DIRECTOR_RUNNER_SHA;\nassert.match(approved??'',/^[a-f0-9]{40}$/);\nconst snapshot=readBuildIdentity(process.cwd(),spec.sources.IN02.commit);\nconst baseline=readBuildIdentity(process.env.BLOB_DIRECTOR_IN01_ROOT,spec.sources.IN01.commit);\nconst first=IN02_SCENARIOS.find(x=>x.id==='in02-ordinary');\nconst read=(scenario,identity=snapshot,tooling=approved)=>validateIn02Scenario(scenario,identity,tooling);\n\ntest('all eight pinned cases admit their exact ordinary or combined gameplay sources',()=>{\n for(const entry of IN02_SCENARIOS)assert.equal(read(entry,entry.source==='IN01'?baseline:snapshot).status,'PASS',entry.id);\n});\ntest('earlier and unknown revisions stay outside revision four authority',()=>{\n for(const revision of [2,3,5,999])assert.equal(read({...first,revision}).code,'UNSUPPORTED_SCENARIO_REVISION');\n});\ntest('wrong ancestry and changed gameplay bytes fail before admission',()=>{\n assert.equal(read(first,{...snapshot,gameplayAncestry:false}).code,'BASELINE_ANCESTRY_MISMATCH');\n assert.equal(read(first,{...snapshot,gameplayFingerprint:'a'.repeat(64)}).code,'GAMEPLAY_FINGERPRINT_MISMATCH');\n assert.equal(read(first,{...snapshot,workingGameplayDifferences:['src/main.js']}).code,'MODIFIED_GAMEPLAY_INPUTS');\n});\ntest('unapproved descendants with the same gameplay fingerprint are rejected',()=>{\n assert.equal(read(first,{...snapshot,commit:'e'.repeat(40)}).code,'UNAPPROVED_SOURCE_COMMIT');\n});\ntest('unapproved pairs, modes, outcomes and classifications are rejected',()=>{\n for(const change of [{mode:'elastic'},{pair:['silt-grain-03','silt-grain-04']},{expectedContacts:25},{classification:'human-accepted'}]){\n  assert.equal(read({...first,...change}).code,'UNSUPPORTED_EXPERIMENT_CONFIGURATION');\n }\n});\n");
async function finish(){
 const {pathToFileURL}=require('node:url');
 const {readBuildIdentity}=await import(pathToFileURL(p.join(root,director,'build-compatibility.mjs')).href);
 const sources={};
 for(const [key,work,commit] of [['IN01',q.root+'/in01',q.base],['IN02',q.combined,q.dHead]]){
   const i=readBuildIdentity(work,commit);a.equal(i.commit,commit);a.ok(i.gameplayAncestry);a.deepEqual(i.workingGameplayDifferences,[]);
   sources[key]={commit,fingerprint:i.gameplayFingerprint};
 }
 const schema='blob.in02-verification.v1',revision=4,classification='staged-engineering',pair=['silt-grain-01','silt-grain-02'];
 const scenarios=[
  ['in01-ordinary','IN01','disabled',0,'ordinary-owner-trace'],
  ['in02-ordinary','IN02','disabled',0,'ordinary-owner-trace'],
  ['pi04-equal','IN02','equal',1,'mount'],
  ['pi04-one-to-three','IN02','one-to-three',1,'mount'],
  ['pi04-near-miss','IN02','equal',0,'near-miss'],
  ['pi04-repeat','IN02','one-to-three',2,'repeat-after-separation'],
  ['pi04-retrieve-equal','IN02','equal',1,'two-retrievals'],
  ['pi04-retrieve-one-to-three','IN02','one-to-three',1,'two-retrievals']
 ].map(([id,source,mode,expectedContacts,witness])=>({schema,revision,id,source,mode,expectedContacts,witness,classification,pair:mode==='disabled'?[]:pair}));
 const admitted={schema,revision,sources,historicalRevisions:{2:q.base,3:q.uiRev},
   admissionSHA256:JSON.parse(read(q.evidence,'preflight.json')).pi04.admission,scenarios};
 put(director+'scenarios/in02-revision-4/admission.json',json(admitted));evidence('DL-F03-admission.json',json(admitted));
 copy('scripts/verifyCI05Chromium.mjs',q.old,'ci/scripts/verifyCI03Chromium.mjs');
 copy('scripts/verifyCI05Mounted.mjs',q.evidence,'IN02-browser.mjs');
 let deterministic=read(oldCI,'.github/workflows/blob-ci04.yml').toString()
   .replace('CI04 isolated PI04','CI05 IN02 deterministic').replace('candidate/ci04-pi04-i1','candidate/ci05-in02-i1').replaceAll('ci04-verify','ci05-verify').replaceAll('CI04_RESULTS','CI05_RESULTS').replace('blob-ci04-','blob-ci05-deterministic-')
   .replace('          node scripts/ci05-verify.mjs CI05_RESULTS --numerical "$RUNNER_TEMP/blob-wave09-in01"','          git worktree add --detach "$RUNNER_TEMP/blob-wave10-ui03-rev3" 133c979aa0fd420eeede40d51df55c7bda668663\n          node scripts/ci05-verify.mjs CI05_RESULTS --numerical "$RUNNER_TEMP/blob-wave09-in01" "$RUNNER_TEMP/blob-wave10-ui03-rev3"');
 put('.github/workflows/blob-ci05-deterministic.yml',deterministic);
 let chromium=read(q.old,'ci/.github/workflows/blob-ci03-chromium.yml').toString().replace('CI03 opt-in Chromium replay','CI05 IN02 Chromium replay')
  .replace('candidate/ci03-chromium-i1','candidate/ci05-in02-i1').replace('timeout-minutes: 12','timeout-minutes: 16').replaceAll('blob-ci03','blob-ci05')
  .replace('scripts/ci02-verify.mjs','scripts/ci05-verify.mjs').replace('scripts/verifyCI03Chromium.mjs','scripts/verifyCI05Chromium.mjs').replaceAll('CI03_CHROMIUM_RESULTS','CI05_CHROMIUM_RESULTS')
  .replace('      - uses: actions/upload-artifact','      - name: Run pinned staged PI04 browser cases\n        run: node scripts/verifyCI05Mounted.mjs "$GITHUB_WORKSPACE" CI05_MOUNTED_RESULTS\n      - uses: actions/upload-artifact')
  .replace('            CI05_CHROMIUM_RESULTS/C01.json','            CI05_MOUNTED_RESULTS/summary.json\n            CI05_CHROMIUM_RESULTS/C01.json');
 put('.github/workflows/blob-ci05-chromium.yml',chromium);
 const modified=git('status','--porcelain=v1','-uall').split(/\r?\n/).map(x=>x.slice(3)).filter(Boolean);
 a.equal(modified.length,17);a.ok(modified.every(x=>x.startsWith('.github/workflows/')||x.startsWith(director)||x.startsWith('scripts/')));
 gf(root,'add','--',...modified);gf(root,'diff','--cached','--check');
 gf(root,'-c','core.hooksPath='+q.root+'/no-hooks','commit','-m','test(ci05): admit IN02 revision four and verify combined runtime');
 const commit=git('rev-parse','HEAD');a.equal(git('rev-parse','HEAD^'),q.dHead);
 for(const name of ['src','public','index.html','package.json','package-lock.json'])a.equal(git('rev-parse','HEAD:'+name),git('rev-parse',q.dHead+':'+name),name);
 evidence('CI05-tooling.patch',gf(root,'diff','--binary',q.dHead,commit));
 evidence('CI05-tooling-manifest.json',json({commit,parent:q.dHead,branch:'candidate/ci05-in02-i1',files:modified.map(path=>({path,sha256:sha(gf(root,'cat-file','blob','HEAD:'+path))})),workflowC01TimeoutSeconds:240}));
 console.log(JSON.stringify({commit,changed:modified.length,sources}));
}
finish().catch(error=>{console.error(error);process.exitCode=1;});
