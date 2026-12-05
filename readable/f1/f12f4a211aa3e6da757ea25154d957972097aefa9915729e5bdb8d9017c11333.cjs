const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"18491dcdd608d5e06868a7da573de106ba25647d","pi":"e25cb89a7b5f1c90fd162eb0c8649fa56afefac2","ci":"0ce25cb38a303a63bcb86adb3be6c820fcde182f","ui":"d2236ace722f9d3449035c0125bc5d493c983934","ev":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","attachment":"C:/Users/vrocc_000/.codex/attachments/0926624f-ce65-4fa6-ab21-2123c0ddf6f5/Pasted text.txt","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/sources","a":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in02","b":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/pi05","c":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-in02","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in03","u":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-exact","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ci07","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/publication"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto'),cp=require('node:child_process');
const {pathToFileURL}=require('node:url');
const read=(...x)=>JSON.parse(fs.readFileSync(p.join(...x)));
const txt=(...x)=>fs.readFileSync(p.join(...x),'utf8');
const out=x=>JSON.stringify(x,null,2)+'\n';
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const source=q.prev+'/ci06', cwd=q.ciWork;
const files=new Map(), add=(name,bytes)=>{a.ok(!files.has(name),name);files.set(name,Buffer.from(bytes));};
function replace(s,mark,next){a.ok(s.includes(mark),mark);return s.replace(mark,next);}
(async()=>{
 const m=read(q.e,'IN03-C1-manifest.json'), prev=read(q.pe,'CI06-tooling-manifest.json');
 a.equal(git(cwd,'rev-parse','HEAD'),m.candidate);a.equal(git(cwd,'status','--porcelain=v1','-uall'),'');
 a.equal(git(source,'rev-parse','HEAD'),q.ci);
 const {readBuildIdentity}=await import(pathToFileURL(p.join(source,'BLOB_BOT_SERIES1/director/build-compatibility.mjs')));
 const identity=readBuildIdentity(q.d,m.candidate);
 a.equal(identity.gameplayAncestry,true);a.deepEqual(identity.workingGameplayDifferences,[]);
 a.equal(identity.requiredGameplayFingerprint,identity.gameplayFingerprint);
 const past='BLOB_BOT_SERIES1/director/scenarios/pi05-revision-5/admission.json';
 const pastBytes=fs.readFileSync(p.join(source,past));
 const previous=JSON.parse(pastBytes);
 a.equal(previous.source.commit,q.pi);a.equal(previous.revision,5);
 const schema='blob.in03-combined.v1';
 const admission={
  schema,revision:6,source:{commit:m.candidate,fingerprint:identity.gameplayFingerprint,baseline:q.base,pi05:q.pi,ui04:q.ui},
  toolingRegistration:'CI07-tooling-manifest.json',
  previous:{...previous.previous,'5':q.ci},inheritedAdmission:{repositoryPath:past,sha256:sha(pastBytes)},
  nativeInputs:{release:'same normalized gamepad tape and relative 1/60 Ts admitted steps as revision 5',
    clock:'boot frame and native wall samples are observed. Contact comparison aligns relative steps.',
    visuals:'native mesh and staged camera unchanged. Shelf includes an independent receiver-confirmed DOM witness.'},
  expectedEvidence:{mounted:'one committed event and two retrieved identities per admitted comparison. Preserve material, receipts and progression.',
    controls:'ordinary disabled, negative near miss, legacy priority, fixed surface and separation/repeat owner guards.',
    shelf:'same-step recipient, current and pressure from the receiver; labels, stale mount, release and fallback checks.'},
  calibrationSHA256:previous.calibrationSHA256,
  scenarios:previous.scenarios.map(row=>({...row,schema,revision:6,expectedUI:'same physical owners; separate accepted Shelf cue witness'}))
 };
 for(const row of prev.files){
  const bytes=fs.readFileSync(p.join(source,row.path));a.equal(sha(bytes),row.sha256,row.path);
  if(!row.path.startsWith('.github/')&&!row.path.startsWith('scripts/'))add(row.path,bytes);
 }
 add('BLOB_BOT_SERIES1/director/scenarios/in03-revision-6/admission.json',out(admission));
 add('BLOB_BOT_SERIES1/director/in03-admission.mjs',"import assert from 'node:assert/strict';\nimport { createHash } from 'node:crypto';\nimport { readFileSync } from 'node:fs';\nimport { isDeepStrictEqual } from 'node:util';\nimport { buildCompatibility, readBuildIdentity } from './build-compatibility.mjs';\n\nconst contract = JSON.parse(readFileSync(new URL('./scenarios/in03-revision-6/admission.json', import.meta.url)));\nconst admittedOwner = new URL('./scenarios/pi05-revision-5/admission.json', import.meta.url);\nconst digest = bytes => createHash('sha256').update(bytes).digest('hex');\nassert.equal(digest(readFileSync(admittedOwner)), contract.inheritedAdmission.sha256, 'Revision 5 bytes changed');\n\nexport function readIN03Scenarios() {\n  return structuredClone(contract.scenarios);\n}\n\nexport function validateIN03Scenario(scenario, identity, toolingCommit) {\n  if (scenario?.schema !== contract.schema || scenario.revision !== contract.revision)\n    return {status:'INVALID_SETUP',code:'UNSUPPORTED_SCENARIO_REVISION'};\n  const expected = contract.scenarios.find(row => row.id === scenario.id);\n  if (!expected || !isDeepStrictEqual(expected, scenario))\n    return {status:'INVALID_SETUP',code:'UNAPPROVED_COMBINED_FIXTURE'};\n  const identityGate = buildCompatibility(identity, contract.source.commit);\n  if (identityGate.status !== 'PASS') return identityGate;\n  if (identity.gameplayFingerprint !== contract.source.fingerprint)\n    return {status:'INCOMPATIBLE_BUILD',code:'UNADMITTED_FINGERPRINT'};\n  if (identity.commit !== contract.source.commit && identity.commit !== toolingCommit)\n    return {status:'INCOMPATIBLE_BUILD',code:'UNAPPROVED_SOURCE_COMMIT'};\n  return {status:'PASS',code:identityGate.code,classification:expected.classification};\n}\n\nexport function verifyIN03Admission(root, toolingCommit) {\n  const identity = readBuildIdentity(root, contract.source.commit);\n  for (const scenario of readIN03Scenarios())\n    assert.equal(validateIN03Scenario(scenario, identity, toolingCommit).status, 'PASS', scenario.id);\n  return identity;\n}\n");
 add('BLOB_BOT_SERIES1/director/in03-admission.test.mjs',"import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { readFileSync } from 'node:fs';\nimport { readBuildIdentity } from './build-compatibility.mjs';\nimport { readIN03Scenarios, validateIN03Scenario } from './in03-admission.mjs';\n\nconst contract = JSON.parse(readFileSync(new URL('./scenarios/in03-revision-6/admission.json', import.meta.url)));\nconst identity = readBuildIdentity(process.cwd(), contract.source.commit);\nconst pin = process.env.BLOB_DIRECTOR_RUNNER_SHA;\nconst rows = readIN03Scenarios();\nconst first = rows[0];\nconst validate = scenario => validateIN03Scenario(scenario, identity, pin);\n\ntest('revision 6 admits six exact scenarios and both pinned source identities', () => {\n  assert.equal(rows.length, 6);\n  assert.deepEqual(rows.map(row => row.restitution), [0,.5,1,0,.5,1]);\n  assert.deepEqual(rows.map(row => row.massFixture), ['equal','equal','equal','one-to-three','one-to-three','one-to-three']);\n  for (const row of rows) assert.equal(validate(row).status, 'PASS', row.id);\n  assert.equal(validateIN03Scenario(first, {...identity,commit:contract.source.commit}).code, 'EXACT_CHECKPOINT');\n});\ntest('earlier and unknown revisions do not grant combined-source authority', () => {\n  for (const revision of [2,3,4,5,7,999]) assert.equal(validate({...first,revision}).code, 'UNSUPPORTED_SCENARIO_REVISION');\n});\ntest('unknown fixture, different model, altered scope and human classification fail closed', () => {\n  for (const change of [{id:'unknown'},{restitution:.4},{mode:'ordinary'},{cell:'changed'},{classification:'human-accepted'}])\n    assert.equal(validate({...first,...change}).code, 'UNAPPROVED_COMBINED_FIXTURE');\n});\ntest('changed input, starting pose, reserve and clock fail exact admission', () => {\n  for (const modify of [\n    row => {row.context.padTape='different input';},\n    row => {row.initial.positionA[0] += .01;},\n    row => {row.context.reserve=0;},\n    row => {row.context.clock.step=1/30;},\n    row => {row.grainWitnesses[0].scope.generation++;}\n  ]) {\n    const row = structuredClone(first);\n    modify(row);\n    assert.equal(validate(row).code, 'UNAPPROVED_COMBINED_FIXTURE');\n  }\n});\ntest('dirty gameplay, incompatible fingerprints, and unrelated ancestry fail closed', () => {\n  for (const [change,code] of [\n    [{workingGameplayDifferences:['src/main.js']},'MODIFIED_GAMEPLAY_INPUTS'],\n    [{gameplayFingerprint:'f'.repeat(64)},'GAMEPLAY_FINGERPRINT_MISMATCH'],\n    [{gameplayAncestry:false},'BASELINE_ANCESTRY_MISMATCH'],\n    [{commit:'f'.repeat(40)},'UNAPPROVED_SOURCE_COMMIT']\n  ]) assert.equal(validateIN03Scenario(first,{...identity,...change},pin).code,code);\n});\ntest('caller changes cannot modify the frozen scenario authority', () => {\n  const clone = readIN03Scenarios();\n  clone[0].context.camera[0]=10000;\n  assert.deepEqual(readIN03Scenarios(),rows);\n  assert.equal(validate(clone[0]).code, 'UNAPPROVED_COMBINED_FIXTURE');\n});\n");
 fs.writeFileSync(p.join(q.e,'Director-revision-6-admission.json'),out(admission),{flag:'wx'});
 const plan=read(source,'scripts','ci06-plan.json');
 plan.push({id:'ui04-receiver-presentation',count:4,args:['--test','--test-reporter=tap','scripts/testUI04ShelfInformation.mjs']},
  {id:'director-revision-6',count:6,args:['--test','--test-reporter=tap','BLOB_BOT_SERIES1/director/in03-admission.test.mjs']});
 add('scripts/ci07-plan.json',out(plan));
 let verify=txt(source,'scripts','ci06-verify.mjs').replaceAll('ci06-plan.json','ci07-plan.json').replaceAll('CI06_RESULTS','CI07_RESULTS');
 verify=replace(verify,"const revision4=path.resolve(process.argv[6] ?? '');","const revision4=path.resolve(process.argv[6] ?? '');\nconst revision5=path.resolve(process.argv[7] ?? '');");
 verify=replace(verify,"assert.equal(git('-C', revision4, 'status', '--porcelain'), '');","assert.equal(git('-C', revision4, 'status', '--porcelain'), '');\nassert.equal(git('-C', revision5, 'rev-parse', 'HEAD'), '"+q.ci+"');\nassert.equal(git('-C', revision5, 'status', '--porcelain'), '');");
 verify=replace(verify,"check.id === 'director-revision-4' ? revision4 : cwd","check.id === 'director-revision-4' ? revision4 : check.id === 'director-revision-5' ? revision5 : cwd");
 verify=replace(verify,"?'85b2b2732321646d0b9eed9fc159b72b87dff790':source","?'85b2b2732321646d0b9eed9fc159b72b87dff790':check.id==='director-revision-5'?'"+q.ci+"':source");
 add('scripts/ci07-verify.mjs',verify);
 const localMounted=txt(q.e,'IN03-mounted-browser.mjs');
 let mounted=replace(localMounted,"const [root,out]=process.argv.slice(2);","import {verifyIN03Admission} from '../BLOB_BOT_SERIES1/director/in03-admission.mjs';\nconst [root,out]=process.argv.slice(2);");
 mounted=replace(mounted,"const motion=process.argv.includes('--motion');","verifyIN03Admission(root, process.env.GITHUB_SHA ?? process.env.BLOB_DIRECTOR_RUNNER_SHA);\nconst motion=process.argv.includes('--motion');");
 add('scripts/verifyCI07Mounted.mjs',mounted);
 add('scripts/verifyCI07Shelf.mjs',txt(q.e,'IN03-Shelf-browser.mjs'));
 add('scripts/verifyCI05Chromium.mjs',fs.readFileSync(p.join(source,'scripts','verifyCI05Chromium.mjs')));
 let deterministic=txt(source,'.github','workflows','blob-ci06-deterministic.yml').replaceAll('CI06','CI07').replaceAll('ci06','ci07').replace('candidate/ci07-pi05-i1','candidate/ci07-in03-c1');
 const run='          node scripts/ci07-verify.mjs CI07_RESULTS --numerical "$RUNNER_TEMP/blob-wave09-in01" "$RUNNER_TEMP/blob-wave10-ui03-rev3" "$RUNNER_TEMP/blob-wave10-in02-rev4"';
 deterministic=replace(deterministic,run,'          git worktree add --detach "$RUNNER_TEMP/blob-wave11-pi05-rev5" '+q.ci+'\n'+run+' "$RUNNER_TEMP/blob-wave11-pi05-rev5"');
 add('.github/workflows/blob-ci07-deterministic.yml',deterministic);
 let browser=txt(source,'.github','workflows','blob-ci06-chromium.yml').replaceAll('CI06','CI07').replaceAll('ci06','ci07').replace('candidate/ci07-pi05-i1','candidate/ci07-in03-c1');
 browser=replace(browser,'      - name: Run pinned staged PI04 browser cases','      - name: Run pinned staged IN03 browser cases');
 const mountedRun='        run: node scripts/verifyCI07Mounted.mjs "$GITHUB_WORKSPACE" CI07_MOUNTED_RESULTS';
 browser=replace(browser,mountedRun,mountedRun+'\n      - name: Verify receiver-confirmed Shelf cue\n        run: node scripts/verifyCI07Shelf.mjs "$GITHUB_WORKSPACE" CI07_SHELF_RESULTS');
 browser=replace(browser,'            CI07_MOUNTED_RESULTS/summary.json','            CI07_MOUNTED_RESULTS/summary.json\n            CI07_SHELF_RESULTS/UI04-browser.json\n            CI07_SHELF_RESULTS/UI04-accepted.png');
 add('.github/workflows/blob-ci07-chromium.yml',browser);
 for(const [file,bytes] of files){
  const path=p.join(cwd,file);a.ok(!fs.existsSync(path),file);
  fs.mkdirSync(p.dirname(path),{recursive:true});fs.writeFileSync(path,bytes,{flag:'wx'});
 }
 const names=[...files.keys()].sort();
 raw(cwd,'add','--',...names);
 a.deepEqual(git(cwd,'diff','--cached','--name-only').split(/\r?\n/).sort(),names);
 raw(cwd,'diff','--cached','--check');
 const inventory=names.map(path=>({path,sha256:sha(raw(cwd,'cat-file','blob',':'+path))}));
 for(const row of inventory) a.equal(row.sha256,sha(fs.readFileSync(p.join(cwd,row.path))));
 raw(cwd,'commit','-m','test(ci07): verify isolated IN03 and Director revision 6');
 const commit=git(cwd,'rev-parse','HEAD');
 a.equal(git(cwd,'rev-parse','HEAD^'),m.candidate);
 for(const path of ['src','public','index.html','package.json','package-lock.json'])
  a.equal(git(cwd,'rev-parse','HEAD:'+path),git(cwd,'rev-parse','HEAD^:'+path),path);
 const patch=raw(cwd,'diff','--binary','HEAD^','HEAD');
 fs.writeFileSync(p.join(q.e,'CI07-tooling.patch'),patch,{flag:'wx'});
 fs.writeFileSync(p.join(q.e,'CI07-tooling-manifest.json'),out({commit,source:m.candidate,branch:'candidate/ci07-in03-c1',
  fingerprint:identity.gameplayFingerprint,admissionSHA256:sha(Buffer.from(out(admission))),sourceTemplate:q.ci,files:inventory,
  patchSHA256:sha(patch)}),{flag:'wx'});
 for(const [sub,path] of [['',p.join(source,'node_modules')],['BLOB_BOT_SERIES1',p.join(source,'BLOB_BOT_SERIES1','node_modules')]]){
  const dest=p.join(cwd,sub,'node_modules');a.ok(fs.existsSync(path),path);fs.symlinkSync(path,dest,'junction');
 }
 console.log(JSON.stringify({commit,count:inventory.length,source:m.candidate,revision:6}));
})().catch(error=>{console.error(error);process.exitCode=1;});