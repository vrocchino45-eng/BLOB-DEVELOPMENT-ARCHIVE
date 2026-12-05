(function(){
 const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto');
 const [root,prior,archive,v2,in05,in06,ci10]=process.argv.slice(2);
 const e=p.join(root,'evidence'), out=p.join(e,'v3');
 const prev=p.join(prior,'evidence');
 const old=p.join(archive,'evidence');
 const d2=p.join(prior,'remote-readback/EVIDENCE/director/wave-15/v2');
 const d1=p.join(prior,'remote-readback/EVIDENCE/director/wave-15/v1');
 const gitHub='https://github.com/vrocchino45-eng/BLOB-HOST-CORE';
 const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 const sha=b=>c.createHash('sha256').update(b).digest('hex');
 const hash=file=>sha(fs.readFileSync(file));
 const save=(rel,x)=>{const dest=p.join(out,rel);fs.mkdirSync(p.dirname(dest),{recursive:true});fs.writeFileSync(dest,x);};
 const json=(rel,x)=>save(rel,JSON.stringify(x,null,2)+'\n');
 const copy=(source,rel)=>save(rel,fs.readFileSync(source));
 const admission=read(p.join(e,'IN06-DIRECTOR-ADMISSION.json')), index=read(p.join(d2,'index.json'));
 a.equal(admission.reconstructedTreeMatches,true);a.equal(admission.files.length,6);
 a.equal(admission.evidence,v2);a.equal(admission.baseline,in05);a.equal(admission.candidate,in06);
 const actual=read(p.join(e,'hosted-results.json'));
 a.equal(actual.run.conclusion,'success');a.equal(actual.archives.length,2);
 const tests=actual.archives.find(x=>x.report?.passed===25)?.report;
 const browser=actual.archives.find(x=>x.report?.samples===480)?.report;
 a.ok(tests && browser);a.equal(browser.firstAlignmentLossStep,19);
 a.equal(browser.acceptedOrDebitedDuringSuppression,0);
 const pfFolder=p.join(root,'windows','pf11'), pf=read(p.join(pfFolder,'PF11-v3.json'));
 a.equal(pf.source,in05);a.equal(pf.results.length,4);a.equal(pf.pins.outerSeconds,270);
 a.equal(pf.pins.scenarioSeconds,240);a.equal(pf.pins.assertions,18);
 const hook=p.join(d1,'PF11-stage-hooks.mjs');a.equal(hash(hook),pf.hookSHA256);
 const priorPF=read(p.join(d1,'PF11-qualification.json'));
 a.deepEqual(priorPF.retainedOriginalTimeout,pf.earlierTimeout);
 const gates=read(p.join(d2,'results/gates.json'));
 a.equal(gates.windows.build.actualCount,541);a.equal(gates.windows.build.pinnedCount,541);
 a.equal(gates.windows.build.byteParity,true);
 const archiveDir=p.join(prior,'evidence','hosted-archive');
 const archivedV2=read(p.join(d2,'candidate-provenance.json')).archives;
 const zips=fs.readdirSync(archiveDir,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name.endsWith('.zip'));
 a.equal(zips.length,12);a.equal(archivedV2.length,12);
 for(const row of archivedV2){
  const actual=zips.find(x=>x.name===row.name);a.ok(actual,row.name);
  a.equal(hash(p.join(actual.parentPath,actual.name)),row.sha256,row.name);
 }
 const windows=p.join(root,'windows','v2-build-records');
 fs.mkdirSync(windows,{recursive:true});
 const existing=[
  ['initial-failure/production-build.log',p.join(prev,'CI10-independent-Windows','production-build.log')],
  ['successful-retry/build.log',p.join(prev,'IN06-direct-build','build.log')],
  ['successful-retry/byte-parity.json',p.join(prev,'IN06-direct-build','byte-parity.json')],
  ['successful-retry/summary.json',p.join(prev,'IN06-direct-build','summary.json')]
 ].map(([name,file])=>{
  const dest=p.join(windows,name),data=fs.readFileSync(file);
  fs.mkdirSync(p.dirname(dest),{recursive:true});
  if(!fs.existsSync(dest))fs.writeFileSync(dest,data,{flag:'wx'});
  a.equal(hash(dest),sha(data));
  return {name,sha256:sha(data),bytes:data.length};
 });
 const failLog=fs.readFileSync(p.join(windows,existing[0].name),'utf8');
 a.match(failLog,/ETIMEDOUT/);
 a.match(failLog,/186 modules transformed/);
 const build={revision:in06,firstFailure:{signature:'ETIMEDOUT',transformedModules:186,originalLimitSeconds:240},
  intermediateAttempts:{stage:'before Vite',signature:'ENOENT',count:2,authority:v2},
  successfulRetry:{elapsedSeconds:gates.windows.build.elapsedSeconds,productionOutputs:541,manifestDifferences:0,
   archiveDirectoryEntries:543,nonBuildRecords:['build.log','summary.json']},
  windowsCopyManifest:existing,baselineExceptions:gates.hosted.legacy,
  priorWindowsC01:gates.windows.c01.assertions,priorWindowsPreparedSilt:gates.windows.freshPreparedGate,
  originalCI10HostedZipsVerified:12,
  correction:'The v2 prose used the archive directory count. The pinned build manifest and actual production output counts are both 541.'};
 json('results/WINDOWS-V2-BUILD.json',build);
 json('results/HOSTED-LINUX.json',actual);
 const tapCount=(name,n)=>{
  const text=fs.readFileSync(p.join(out,'results',name),'utf8');
  a.match(text,new RegExp('^# pass '+n+'\\r?$','m'));
  a.match(text,/^# fail 0\r?$/m);
  return {path:'results/'+name,passed:n,failed:0};
 };
 const originalFixtures=tapCount('IN06-original-17.tap',17);
 const shelfRegression=tapCount('Native-Shelf-regressions.tap',42);
 json('results/PF11-COLD-WARM.json',{...pf,originalWrapperSource:'d0985452c018af0cda3d7f6093aeb452e85c303f'});
 json('results/WINDOWS-FOCUSED.json',{revision:in06,originalFixtures,shelfRegression,classification:'fresh Windows automated tests on exact isolated IN06',
  publishedTranscriptLineEndings:'LF; raw Windows TAP originals archived locally',
  originalTranscripts:['IN06-original-17.tap','Native-Shelf-regressions.tap'].map(name=>({name,
    sha256:hash(p.join(root,'windows/v3-focused-originals',name))}))});
 copy(p.join(e,'IN06-DIRECTOR-ADMISSION.json'),'IN06-DIRECTOR-ADMISSION.json');
 copy(p.join(root,'pf11-reproduce.cjs'),'tools/pf11-reproduce.cjs');
 const human=index.documents.find(x=>x.name==='HUMAN-QUALIFICATION.md');
 a.equal(hash(p.join(d2,human.name)),human.sha256);
 const authority=index.documents.find(x=>x.name==='ARCHITECTURE-RECOVERY.md');
 a.equal(hash(p.join(d2,authority.name)),authority.sha256);
 json('PRESERVED-AUTHORITY.json',{source:v2,human:{path:'../v2/'+human.name,sha256:human.sha256,durationMinutes:23,
  recordingCapMinutes:25,status:'awaiting Director scheduling and physical-controller evidence'},
 architecture:{path:'../v2/'+authority.name,sha256:authority.sha256,status:'missing originals remain unresolved',
  missing:['LP complete original sections and matrices','LE original laws and convergence source','UA01–UA06 consolidated originals',
   'FE01–FE07 master definitions','MC01–MC09 planning and calibration','AIR01–AIR05 original sections','detailed CX-F01–CX-F35 decisions'],
  newlyRegistered:[],admission:'Require a retrievable original, version/hash, chain of provenance and approval. Preserve proposed, approved and implemented status independently.'}});
 const labels=pf.results.map(row=>`| ${row.name} | ${row.assertions}/18 | ${['vite','browser','mainResponse','navigation','appProbe','mountReady'].map(key=>Number.isFinite(row.timing[key])?(row.timing[key]/1000).toFixed(2):'—').join(' | ')} | ${row.timeoutObserved?'timeout observed':row.verdict} |`).join('\n');
 const scopeText=`# Wave 15 v3 native foundation convergence

**Bounded engineering qualification.** Native production reference IN05 \`${in05}\`. Experimental candidate IN06 \`${in06}\`. Evidence authority v2 \`${v2}\`. CI10 tool source \`${ci10}\`. Preserve accepted gameplay, including input, movement, camera, 3→6→12, material and regional systems, receipts and audio. This pass allows read-only native audits, isolated fixture verification and evidence. Delete or disable none. M01 is unqualified and Wave 16 is unopened.

| Workstream | Actual maturity | Result and next action |
| --- | --- | --- |
| A IN06 | Awaiting Director | Exactly six existing experimental files. Independent patch reconstruction yielded tree \`${admission.tree}\`. Source/public and build inputs match IN05. Review the exact admission record before any approval. [Record](IN06-DIRECTOR-ADMISSION.json) · [Pinned patch](../v1/IN06-C1.patch) |
| B Support | Isolated PI07 qualified. Native support witness blocked. | The mounted PI06 event authenticates distinct releases, generation, scope and impulse. A native owner must demonstrate continuous applied preload, reactions and work over successive intervals. [Ownership](NATIVE-FOUNDATION.md) · [Measured evidence](BOUNDARY-WITNESSES.json) |
| C Attachment | Native contract only | Define an atomic route and custody handshake covering establish, load, interference, disconnect and recovery. Keep eight axial fixture checks. Need a named constraint and support boundary before a native run. [Contract](NATIVE-FOUNDATION.md#c--attachment-transaction-and-ownership) |
| D Energy | Native normalized Shelf delivery verified. Physical energy admission blocked. | The route validates accepted pressure/current and settles operational reserve on the same step. Calibrated native port, potential and settlement ownership are unresolved. Preserve nine FL-I02 tests and their 1.0/1.6 qF/Ts cases. [Contract](NATIVE-FOUNDATION.md#d--energy-settlement) |
| E Structure | Isolated planar qualified. Native cases prepared. | Five byte-exact tests passed. Matched open/closed cases await three authenticated specimens, real supports and accepted closure settlement. [Case matrix](NATIVE-STRUCTURE-CASES.json) |
| F Reproduction | Hosted Linux qualified. PF11 attribution remains inconclusive. | ${tests.passed}/25 deterministic checks and ${browser.samples} browser samples passed CI. PF11 fresh matched controls passed ${pf.successful}/4. Original Windows failure and successful build retry remain separate. [Linux](results/HOSTED-LINUX.json) · [Focused Windows](results/WINDOWS-FOCUSED.json) · [Windows build history](results/WINDOWS-V2-BUILD.json) · [PF11](results/PF11-COLD-WARM.json) |
| G Experience | Awaiting Director scheduling | Eight MP10 image hashes rechecked. Retain the 23-minute run sheet and 25-minute cap. Controller feel and audio comfort require physical evidence. [Original sheet](../v2/HUMAN-QUALIFICATION.md) |
| H Authority | Existing gaps unresolved | No new original documents supplied or registered. Retain versioned partial authorities and the unresolved ID series. [Preserved authority](PRESERVED-AUTHORITY.json) · [Original register](../v2/ARCHITECTURE-RECOVERY.md) |

## Qualification scope and corrections

Hosted Linux used ubuntu-24.04 image \`${tests.imageVersion}\` and Node \`${tests.node}\`. Chromium \`${browser.chromium}\` used SwiftShader. The workflow rehashed all 28 v2 files and ran the unedited fixtures. Exact IN05 hosted the staged browser replay with two untracked lab modules. Step ${browser.firstAlignmentLossStep} crossed 0.42 (${browser.alignmentBefore.toFixed(6)} → ${browser.alignmentAfter.toFixed(6)}). There were ${browser.nativePositive} native and ${browser.optInPositive} opt-in conducting steps, ${browser.suppressed} suppressed steps and zero accepted delivery or reserve debit while suppressed. The staged max position difference was ${browser.maxPositionDelta.toExponential(3)} Lw. Report it as measured instead of treating this as runtime equivalence or human acceptance. [Hosted run](${actual.run.url})

Windows first retained an ETIMEDOUT after 186 Vite modules. Two wrapper attempts returned ENOENT before launch. The direct retry finished in 38.60 seconds within the 240-second limit. **541 production files** matched the pinned byte manifest. The older directory count of 543 includes the existing log and summary. V2 evidence remains immutable. LS1E1 and LS1E2 retain their original exception signatures. Original CI10 hosted archive hashes were rechecked (12 ZIPs). The local observation reader initially used the wrong key for action and receiver metadata. It was corrected to read the published \`observation\` field, then the source hashes and event assertions passed.

## PF11 matched cache comparison

The v3 comparison used the original hook, launcher and thresholds on exact IN05. Each pair has a fresh Vite cache followed by one reuse. Times are seconds. Main response and navigation overlap. Relative timings can establish which boundaries completed in a trial. They cannot establish the cause of the historical intermittent timeout.

| Trial | C01 | Vite | Browser | Main response | Navigation | App probe | Scenario mount | Outcome |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
${labels}

The archival failure recorded zero assertions, and the archived retry passed 18. Preserve both and the original threshold pins. Browser startup and application readiness remain separate observations. No source optimization is proposed by these measurements.

## Delivery and admission boundary

- Under IN05 and IN06, this pass reads gameplay owners and byte hashes. Production file changes are zero.
- The isolated qualification branch adds the workflow and the evidence runner only. The reproducible witness extraction and PF11 reproducer are evidence tools. [CI workflow](${gitHub}/blob/${actual.run.source}/.github/workflows/blob-wave15-v3.yml) · [CI runner](${gitHub}/blob/${actual.run.source}/EVIDENCE/director/wave-15/v3/ci/qualify-v2.mjs)
- GitHub Actions ZIP retention is 14 days and downloads require GitHub access. A complete checksummed copy is retained in the E: archive. The public evidence carries hashes and results. Existing approved MP10 captures retain their original asset metadata. [Recordings](../v1/recordings.json)

IN06 awaits Director disposition. Resolve the native normal-reaction and energy-port ownership questions before moving the attachment, energy or structural cases into a native implementation pass.
`;
 save('README.md',scopeText);
 const docs=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name!=='index.json').map(x=>{
  const file=p.join(x.parentPath,x.name),name=p.relative(out,file).replaceAll('\\','/'),bytes=fs.readFileSync(file);
  a.ok(bytes.length<1024*1024,name);
  a.ok(!/[A-Z]:[/\\](?:Users|BLOB-PARALLEL)|BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{30,}/i.test(bytes.toString('utf8')),name+' disclosure');
  return {name,sha256:sha(bytes),bytes:bytes.length};
 }).sort((a,b)=>a.name.localeCompare(b.name));
 json('index.json',{version:3,authority:v2,baseline:in05,candidate:in06,originalTooling:ci10,
  qualification:{workflowCommit:actual.run.source,actionsRun:actual.run.url,deterministic:25,chromiumSamples:480,preparedHumanMinutes:23},
  dispositions:{native:'pending owner admission',IN06:'awaiting Director',M01:'unqualified',wave16:'unopened'},
  documents:docs});
 console.log(JSON.stringify({evidenceFiles:docs.length+1,source:v2,windowsPF11:pf.successful,hosted:actual.run.url,nativeObservations:read(p.join(out,'BOUNDARY-WITNESSES.json')).verdict}));
})();
