const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/evidence","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/sources","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","w11":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/publication","pi":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/pi06","baseDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in03","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in04","ciDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/ci08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","ten":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"310b827c5a2f446beb33c60545bdf17a9b6e204d","prior":"18491dcdd608d5e06868a7da573de106ba25647d","ci":"cb4b746f4e677e8bc104b9bdd42eb8de4029980f","ev":"1448ede43b5d650b2c7e2829970d0ef1548a291d","ev11":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","work":"C:/Users/vrocc_000/.codex/attachments/1ae28b97-961f-40fb-8eea-24d88b4069d2/Pasted text.txt"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const {pathToFileURL}=require('url');const e=(...x)=>p.join(q.e,...x),j=(...x)=>JSON.parse(fs.readFileSync(p.join(...x)));
const txt=(...x)=>fs.readFileSync(p.join(...x),'utf8'),sha=x=>c.createHash('sha256').update(x).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const original=q.prev+'/ci07', source=q.ciDir;
const files=new Map(), add=(name,data)=>{a.ok(!files.has(name),name);files.set(name,Buffer.from(data));};
const edit=(x,a0,b)=>{a.ok(x.includes(a0),a0);return x.replace(a0,b);};
(async()=>{
 const manifest=j(e('IN04-C1-manifest.json')), pin=j(q.pe,'CI07-tooling-manifest.json'), browser=j(e('pi06-browser','summary.json'));
 a.equal(pin.commit,q.ci);
 a.equal(browser.status,'PASS');a.equal(browser.commit,manifest.candidate);
 const oldAdmission='BLOB_BOT_SERIES1/director/scenarios/in03-revision-6/admission.json';
 const predecessor=fs.readFileSync(p.join(original,oldAdmission));a.equal(sha(predecessor),pin.admissionSHA256);
 const {readBuildIdentity}=await import(pathToFileURL(p.join(original,'BLOB_BOT_SERIES1/director/build-compatibility.mjs')));
 const identity=readBuildIdentity(q.d,manifest.candidate);a.deepEqual(identity.workingGameplayDifferences,[]);
 a.equal(identity.gameplayFingerprint,identity.requiredGameplayFingerprint);a.notEqual(identity.gameplayFingerprint,pin.fingerprint);
 const calibration='src/contact/siltPairFrictionAdmission.json';
 const fixture=j(q.d,calibration);
 const schema='blob.in04-tangential.v1', revision=7;
 const scenarios=browser.cases.filter(x=>!x.miss&&x.mode.startsWith('mu')).map(x=>({
  schema,revision,id:x.mode,host:x.host,cell:x.cell,classification:'staged-engineering',
  ...fixture.fixtures['pi06:'+x.mode],incoming:x.initial,context:x.trialSetup,
  acceptance:{count:1,retrievals:2,inventoryQ:8,normalRestitution:true,frictionBound:true,
   noSlipReversal:true,mechanicalDissipation:true,receiptAndProgressionParity:true}
 }));
 a.equal(scenarios.length,8);
 const admission={schema,revision,source:{commit:manifest.candidate,baseline:q.base,pi06:manifest.pi06,fingerprint:identity.gameplayFingerprint},
 toolingRegistration:'CI08-tooling-manifest.json',previous:{...JSON.parse(predecessor).previous,'6':q.ci},
 previousAdmissionSHA256:sha(predecessor),calibrationSHA256:sha(fs.readFileSync(p.join(q.d,calibration))),
 sampleClock:'Staged 1/60 Ts using the native mounted owner input tape. Boot and debug mount context recorded separately.',
 cameraAndPresentation:'Native camera owner with matched measurement frames and unchanged game presentation. MP08 treatments are separate.',
 expectedControls:['ordinary disabled','near miss','legacy priority','restitution priority','retained PI04/PI05 states',
  'fixed-surface precedence','isolated repeat after measured separation','C01 chain','Shelf current cue'],scenarios};
 for(const row of pin.files){
  const bytes=fs.readFileSync(p.join(original,row.path));a.equal(sha(bytes),row.sha256,row.path);
  if(row.path.startsWith('BLOB_BOT_SERIES1/director/'))add(row.path,bytes);
 }
 add('BLOB_BOT_SERIES1/director/scenarios/in04-revision-7/admission.json',json(admission));
 add('BLOB_BOT_SERIES1/director/in04-admission.mjs',"import assert from 'node:assert/strict';\nimport { createHash } from 'node:crypto';\nimport { readFileSync } from 'node:fs';\nimport { isDeepStrictEqual } from 'node:util';\nimport { buildCompatibility, readBuildIdentity } from './build-compatibility.mjs';\n\nconst contract=JSON.parse(readFileSync(new URL('./scenarios/in04-revision-7/admission.json',import.meta.url)));\nconst calibration=new URL('../../src/contact/siltPairFrictionAdmission.json',import.meta.url);\nconst predecessor=new URL('./scenarios/in03-revision-6/admission.json',import.meta.url);\nconst sha=bytes=>createHash('sha256').update(bytes).digest('hex');\nassert.equal(sha(readFileSync(predecessor)),contract.previousAdmissionSHA256);\nassert.equal(sha(readFileSync(calibration)),contract.calibrationSHA256);\n\nexport function readIN04Scenarios(){return structuredClone(contract.scenarios);}\n\nexport function validateIN04Scenario(row,identity,toolingCommit){\n if(row?.schema!==contract.schema||row.revision!==contract.revision)return {status:'INVALID_SETUP',code:'UNSUPPORTED_SCENARIO_REVISION'};\n const pinned=contract.scenarios.find(x=>x.id===row.id);\n if(!pinned||!isDeepStrictEqual(row,pinned))return {status:'INVALID_SETUP',code:'UNAPPROVED_TANGENTIAL_FIXTURE'};\n const gate=buildCompatibility(identity,contract.source.commit);\n if(gate.status!=='PASS')return gate;\n if(identity.gameplayFingerprint!==contract.source.fingerprint)return {status:'INCOMPATIBLE_BUILD',code:'UNADMITTED_FINGERPRINT'};\n if(identity.commit!==contract.source.commit&&identity.commit!==toolingCommit)\n  return {status:'INCOMPATIBLE_BUILD',code:'UNAPPROVED_SOURCE_COMMIT'};\n return {status:'PASS',code:gate.code,classification:pinned.classification};\n}\n\nexport function verifyIN04Admission(root,toolingCommit){\n const identity=readBuildIdentity(root,contract.source.commit);\n for(const row of readIN04Scenarios())assert.equal(validateIN04Scenario(row,identity,toolingCommit).status,'PASS',row.id);\n return identity;\n}\n");
 add('BLOB_BOT_SERIES1/director/in04-admission.test.mjs',"import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport {readFileSync} from 'node:fs';\nimport {readBuildIdentity} from './build-compatibility.mjs';\nimport {readIN04Scenarios, validateIN04Scenario} from './in04-admission.mjs';\n\nconst contract=JSON.parse(readFileSync(new URL('./scenarios/in04-revision-7/admission.json',import.meta.url)));\nconst identity=readBuildIdentity(process.cwd(),contract.source.commit), pin=process.env.BLOB_DIRECTOR_RUNNER_SHA;\nconst rows=readIN04Scenarios(), first=rows[0];\nconst validate=row=>validateIN04Scenario(row,identity,pin);\ntest('revision 7 admits eight pinned browser comparisons on the exact source or its tooling descendant',()=>{\n assert.equal(rows.length,8);\n assert.deepEqual(rows.map(x=>x.coefficient),[0,0,.1,.1,.3,.3,1,1]);\n for(const row of rows)assert.equal(validate(row).status,'PASS',row.id);\n assert.equal(validateIN04Scenario(first,{...identity,commit:contract.source.commit}).code,'EXACT_CHECKPOINT');\n});\ntest('every previous and unknown admission revision remains distinct',()=>{\n for(const revision of [2,3,4,5,6,8,900])assert.equal(validate({...first,revision}).code,'UNSUPPORTED_SCENARIO_REVISION');\n});\ntest('unauthorized fixtures, mass and scope mutations fail closed',()=>{\n for(const change of [{id:'other'},{coefficient:.2},{normalFixture:'pi05:e1-equal'},{cell:'unrelated'},{classification:'human-accepted'}])\n  assert.equal(validate({...first,...change}).code,'UNAPPROVED_TANGENTIAL_FIXTURE');\n});\ntest('identity, input, starting pose, camera and step fields are exact pinned setup evidence',()=>{\n for(const edit of [\n  x=>{x.context.clock.step=1/30;},x=>{x.context.camera[0]+=.01;},x=>{x.context.padTape='changed';},\n  x=>{x.incoming[0].velocity[1]+=.05;},x=>{x.incoming[0].stamp.generation++;},x=>{x.context.reserve=0;}\n ]){\n  const row=structuredClone(first);edit(row);\n  assert.equal(validate(row).code,'UNAPPROVED_TANGENTIAL_FIXTURE');\n }\n});\ntest('dirty input, unrelated source, fingerprint and ancestry each fail closed',()=>{\n for(const [change,code] of [\n  [{workingGameplayDifferences:['src/main.js']},'MODIFIED_GAMEPLAY_INPUTS'],\n  [{gameplayAncestry:false},'BASELINE_ANCESTRY_MISMATCH'],\n  [{gameplayFingerprint:'f'.repeat(64)},'GAMEPLAY_FINGERPRINT_MISMATCH'],\n  [{commit:'f'.repeat(40)},'UNAPPROVED_SOURCE_COMMIT']\n ])assert.equal(validateIN04Scenario(first,{...identity,...change},pin).code,code);\n});\ntest('admission readers cannot mutate preserved registry content',()=>{\n const next=readIN04Scenarios();next[0].context.reserve=9;\n assert.deepEqual(readIN04Scenarios(),rows);\n assert.equal(validate(next[0]).code,'UNAPPROVED_TANGENTIAL_FIXTURE');\n});\n");
 fs.writeFileSync(e('Director-revision-7-admission.json'),json(admission),{flag:'wx'});
 const plan=j(original,'scripts','ci07-plan.json');
 plan.push({id:'pi06-tangential-impact',count:20,args:['--test','--test-reporter=tap','scripts/testPI06SiltImpactFriction.mjs']},
   {id:'director-revision-7',count:6,args:['--test','--test-reporter=tap','BLOB_BOT_SERIES1/director/in04-admission.test.mjs']});
 add('scripts/ci08-plan.json',json(plan));
 let verify=txt(original,'scripts','ci07-verify.mjs').replaceAll('ci07-plan.json','ci08-plan.json').replaceAll('CI07_RESULTS','CI08_RESULTS');
 verify=edit(verify,"const revision5=path.resolve(process.argv[7] ?? '');","const revision5=path.resolve(process.argv[7] ?? '');\nconst revision6=path.resolve(process.argv[8] ?? '');");
 verify=edit(verify,"assert.equal(git('-C', revision5, 'status', '--porcelain'), '');","assert.equal(git('-C', revision5, 'status', '--porcelain'), '');\nassert.equal(git('-C', revision6, 'rev-parse', 'HEAD'), '"+q.ci+"');\nassert.equal(git('-C', revision6, 'status', '--porcelain'), '');");
 verify=edit(verify,"check.id === 'director-revision-5' ? revision5 : cwd","check.id === 'director-revision-5' ? revision5 : check.id === 'director-revision-6' ? revision6 : cwd");
 verify=edit(verify,"?'0ce25cb38a303a63bcb86adb3be6c820fcde182f':source","?'0ce25cb38a303a63bcb86adb3be6c820fcde182f':check.id==='director-revision-6'?'"+q.ci+"':source");
 verify=edit(verify,"BLOB_PI05_REPORT:path.join(out,'pi05-mounted.json'),","BLOB_PI05_REPORT:path.join(out,'pi05-mounted.json'), BLOB_PI06_REPORT:path.join(out,'pi06-mounted.json'),");
 add('scripts/ci08-verify.mjs',verify);
 const verifyPrefix="import {verifyIN04Admission} from '../BLOB_BOT_SERIES1/director/in04-admission.mjs';\n";
 const target="const [root,out]=process.argv.slice(2);";
 function mount(s){
  return edit(s,target,verifyPrefix+target+"\nverifyIN04Admission(root,process.env.GITHUB_SHA??process.env.BLOB_DIRECTOR_RUNNER_SHA);");
 }
 add('scripts/verifyCI08Impact.mjs',mount(txt(q.e,'PI06-browser.mjs')));
 add('scripts/verifyCI08Legacy.mjs',mount(txt(q.pe,'IN03-mounted-browser.mjs').replace('revision:6,commit:rev',"revision:7,replay:'revision-6-controls',commit:rev")));
 add('scripts/verifyCI08Shelf.mjs',fs.readFileSync(p.join(original,'scripts','verifyCI07Shelf.mjs')));
 add('scripts/verifyCI05Chromium.mjs',fs.readFileSync(p.join(original,'scripts','verifyCI05Chromium.mjs')));
 let dn=txt(original,'.github','workflows','blob-ci07-deterministic.yml').replaceAll('CI07','CI08').replaceAll('ci07','ci08').replace('candidate/ci08-in03-c1','candidate/ci08-in04-c1');
 const dnLine=dn.split(/\r?\n/).find(x=>x.includes('node scripts/ci08-verify.mjs CI08_RESULTS'));
 dn=edit(dn,dnLine,'          git worktree add --detach "$RUNNER_TEMP/blob-wave12-in03-rev6" '+q.ci+'\n'+dnLine+' "$RUNNER_TEMP/blob-wave12-in03-rev6"');
 dn=edit(dn,'            CI08_RESULTS/pi05-mounted.json','            CI08_RESULTS/pi05-mounted.json\n            CI08_RESULTS/pi06-mounted.json');
 add('.github/workflows/blob-ci08-deterministic.yml',dn);
 let br=txt(original,'.github','workflows','blob-ci07-chromium.yml').replaceAll('CI07','CI08').replaceAll('ci07','ci08').replace('candidate/ci08-in03-c1','candidate/ci08-in04-c1');
 br=edit(br,'      - name: Run pinned staged IN03 browser cases\n        run: node scripts/verifyCI08Mounted.mjs "$GITHUB_WORKSPACE" CI08_MOUNTED_RESULTS',
 '      - name: Run pinned PI04 and PI05 browser controls on IN04\n        run: node scripts/verifyCI08Legacy.mjs "$GITHUB_WORKSPACE" CI08_LEGACY_RESULTS\n      - name: Run pinned PI06 tangential impact browser cases\n        run: node scripts/verifyCI08Impact.mjs "$GITHUB_WORKSPACE" CI08_MOUNTED_RESULTS');
 br=edit(br,'            CI08_MOUNTED_RESULTS/summary.json','            CI08_MOUNTED_RESULTS/summary.json\n            CI08_LEGACY_RESULTS/summary.json');
 add('.github/workflows/blob-ci08-chromium.yml',br);
 git(q.git,'worktree','add','--quiet','-b','candidate/ci08-in04-c1',source,manifest.candidate);
 a.equal(git(source,'rev-parse','HEAD'),manifest.candidate);a.equal(git(source,'status','--porcelain=v1','-uall'),'');
 for(const [n,b] of files){
  const f=p.join(source,n);a.ok(!fs.existsSync(f),n);fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'});
 }
 const names=[...files.keys()].sort();
 raw(source,'add','--',...names);a.deepEqual(git(source,'diff','--cached','--name-only').split(/\r?\n/).sort(),names);
 raw(source,'diff','--cached','--check');
 const inventory=names.map(path=>({path,sha256:sha(raw(source,'cat-file','blob',':'+path))}));
 for(const row of inventory)a.equal(row.sha256,sha(fs.readFileSync(p.join(source,row.path))));
 raw(source,'commit','-m','test(ci08): pin IN04 friction and verification evidence');
 const commit=git(source,'rev-parse','HEAD');
 a.equal(git(source,'rev-parse','HEAD^'),manifest.candidate);
 for(const n of ['src','public','index.html','package.json','package-lock.json'])
  a.equal(git(source,'rev-parse','HEAD:'+n),git(source,'rev-parse','HEAD^:'+n));
 const patch=raw(source,'diff','--binary','HEAD^','HEAD');
 fs.writeFileSync(e('CI08-tooling.patch'),patch,{flag:'wx'});
 fs.writeFileSync(e('CI08-tooling-manifest.json'),json({commit,source:manifest.candidate,branch:'candidate/ci08-in04-c1',fingerprint:identity.gameplayFingerprint,
  revision,admissionSHA256:sha(Buffer.from(json(admission))),files:inventory,patchSHA256:sha(patch)}),{flag:'wx'});
 for(const name of ['node_modules','BLOB_BOT_SERIES1/node_modules']){
  const locked=p.join(original,name);a.ok(fs.existsSync(locked));fs.symlinkSync(locked,p.join(source,name),'junction');
 }
 console.log(JSON.stringify({commit,gameplay:manifest.candidate,revision,files:inventory.length}));
})().catch(error=>{console.error(error);process.exitCode=1;});
