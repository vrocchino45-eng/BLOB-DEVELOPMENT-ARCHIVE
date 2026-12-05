(function(){
 const fs=require('node:fs'), p=require('node:path'), a=require('node:assert/strict'), h=require('node:crypto');
 const [root,old]=process.argv.slice(2);
 const e=p.join(root,'evidence'), prev=p.join(old,'evidence'), out=p.join(root,'publication/EVIDENCE/director/wave-15/v2');
 const sha=b=>h.createHash('sha256').update(b).digest('hex');
 const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
 const op=f=>fs.existsSync(f)?read(f):null;
 const save=(name,c)=>{const f=p.join(out,name);fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,c);};
 const json=(name,v)=>save(name,JSON.stringify(v,null,2)+'\n');
 const copy=(source,dest)=>save(dest,fs.readFileSync(source));
 const pre=read(p.join(e,'preflight.json'));a.equal(pre.verdict,'PASS');
 const rowFields=['relative','velocity','environmentAcceleration','desiredAcceleration','fluidSlip','inputResolved','phase','reason','acceptedCurrent01','acceptedPressure01'];
 const rows=c=>c.trace.map((r,i)=>({step:i+1,...Object.fromEntries(rowFields.slice(0,6).map(k=>[k,r[k]])),phase:r.flow.phase,reason:r.flow.reason,acceptedCurrent01:r.flow.effect?.acceptedCurrent01??0,acceptedPressure01:r.flow.effect?.pressure01??0,reserve:r.reserve,actualFlowDebit:r.settlement?.actualDebit??0,imprint:r.imprint,observation:r.observation}));
 const a1=read(p.join(prev,'cx01/summary.json')), a2=read(p.join(e,'cx01-replay/summary.json')), a3=read(p.join(e,'cx02-native/summary.json'));
 a.equal(a2.verdict,'OBSERVED');a.equal(a3.verdict,'OBSERVED');
 const reruns=a2.cases.map(c=>{
  const r=rows(c), v=rows(a1.cases.find(x=>x.profile===c.profile));
  return {profile:c.profile,steps:r.length,mismatches:r.flatMap((x,i)=>JSON.stringify(x)===JSON.stringify(v[i])?[]:[i+1]),phaseMismatches:r.flatMap((x,i)=>x.phase===v[i].phase&&x.reason===v[i].reason?[]:[i+1]),maxAbsCurrentDelta:Math.max(...r.map((x,i)=>Math.abs(x.acceptedCurrent01-v[i].acceptedCurrent01))),trace:r};
 });
 const repro=rows(a3.cases.find(c=>c.profile==='outward-correct-release')).slice(17,19);
 const native=rows(a3.cases.find(c=>c.profile==='matched-native')), lock=rows(a3.cases.find(c=>c.profile==='matched-lock'));
 const matches=(rows,filter)=>rows.filter(filter).map(x=>x.step);
 const suppressed=matches(lock,x=>x.observation?.raw>0&&x.observation?.decision?.demand===0);
 const moved=matches(lock,(x)=>rowFields.slice(0,5).some(k=>JSON.stringify(x[k])!==JSON.stringify(native[x.step-1][k])));
 const summary={source:a3.source,chromium:a3.chromium,semanticLockEdges:1,
  acceptedNative:matches(native,x=>x.acceptedCurrent01>0),acceptedLock:matches(lock,x=>x.acceptedCurrent01>0),suppressed,
  acceptedDuringSuppression:matches(lock,x=>suppressed.includes(x.step)&&x.acceptedCurrent01>0),debitDuringSuppression:matches(lock,x=>suppressed.includes(x.step)&&x.actualFlowDebit>0),motionDifferences:moved,maxPositionDelta:Math.max(...lock.map((x,i)=>Math.hypot(...x.relative.map((v,j)=>v-native[i].relative[j])))),maxVelocityDelta:Math.max(...lock.map((x,i)=>Math.hypot(...x.velocity.map((v,j)=>v-native[i].velocity[j])))),
  lockReasons:[...new Set(lock.map(x=>x.observation?.decision?.reason))].filter(Boolean)};
 json('results/CX02-comparison.json',{summary,repro,reruns,native,lock});
 const suites=[
  ['cx02','cx02',['intent-lock.mjs','intent-lock.test.mjs'],'CX02-lock.tap',6],
  ['friction','pi07-supported',['PI06-authenticated-source.json','pi07-sliding-reference.mjs','pi07-sliding-reference.test.mjs','supported-pair.mjs','supported-pair.test.mjs'],'PI07-supported.tap',14],
  ['planar','fe-s01',['planar-reference.mjs','planar-reference.test.mjs'],'FE-S01.tap',5]
 ];
 const manifest=suites.map(([wt,names,files,log,count])=>{
  const prefix='BLOB_BOT_SERIES1/director/experiments/'+names;
  const data=files.map(f=>{
   const b=fs.readFileSync(p.join(root,wt,prefix,f));const dest='lab/'+names+'/'+f;save(dest,b);
   return {checkoutPath:prefix+'/'+f,publishedPath:dest,sha256:sha(b)};
  });
  const logText=fs.readFileSync(p.join(e,log),'utf8').replaceAll('\r\n','\n');
  a.ok(logText.includes('pass '+count)&&logText.includes('fail 0'),log);
  save('results/'+log,logText);
  return {base:pre.baseline,name:names,count,log:'results/'+log,files:data};
 });
 json('lab-manifest.json',manifest);
 copy(p.join(root,'derive-cx02-replay.mjs'),'lab/derive-cx02-replay.mjs');
 copy(p.join(prev,'CX01-baseline.mjs'),'lab/CX01-baseline.mjs');
 if(fs.existsSync(p.join(root,'retry-pinned-build.cjs')))copy(p.join(root,'retry-pinned-build.cjs'),'lab/retry-pinned-build.cjs');
 const mp=read(p.join(prev,'MP10-final-manifest.json'));a.equal(mp.stages.length,8);
 const stage=mp.stages.map(x=>{
  a.equal(sha(fs.readFileSync(p.join(prev,x.file))),x.sha256,x.name);
  return {name:x.name,sha256:x.sha256,classification:x.classification};
 });
 json('results/MP10-stage-verification.json',{source:mp.source,fixtureSource:mp.fixtureSource,stages:stage});
 const ci=op(p.join(e,'CI10-independent-Windows/summary.json'));
 const c01=read(p.join(root,'review/--out/summary.json'));
 const direct=read(p.join(e,'IN06-direct-build/summary.json')); const parity=read(p.join(e,'IN06-direct-build/byte-parity.json')); a.equal(direct.status,0); a.equal(parity.byteParity,true); const build={...direct,...parity};
 const original=read(p.join(out,'../v1/CI10-hosted-verified.json'));
 const oldGate=read(p.join(out,'../v1/foundation-gate.json'));
 const gate=op(p.join(e,'foundation-gate.json'))??op(p.join(e,'CI10-independent-Windows/foundation-gate.json'));
 function measures(name){
  const dirs=fs.readdirSync(p.join(e,name),{withFileTypes:true}).filter(f=>f.isFile()&&f.name.endsWith('.json'));
  return dirs.map(f=>{
   const data=fs.readFileSync(p.join(e,name,f.name));const j=JSON.parse(data);
   return {file:f.name,sha256:sha(data),verdict:j.verdict??j.status??null,source:j.source??j.commit??j.buildSHA??null};
  });
 }
 const ciCases=ci?.cases?.map(({id,exitCode,verdict,passed})=>({id,exitCode,verdict,passed}))??null;
 const extra={}; for(const [name,count] of [['CI10-24.tap',24],['UI04-45.tap',45],['FL-I01-12.tap',12]]) {const log=fs.readFileSync(p.join(e,'CI10-independent-Windows',name),'utf8').replaceAll('\r\n','\n'); a.ok(log.includes('# pass '+count)&&log.includes('# fail 0'),name); save('results/'+name,log);extra[name]=count;} const freshJourney=read(p.join(e,'foundation-journey/summary.json')); const gates={extra,preparedMovement:freshJourney.movement,in06:pre.candidate,ci10:pre.tooling,windows:{c01,build,deterministic:ciCases,deterministicVerdict:ci?.verdict??null,
  freshPreparedGate:gate&&{passed:gate.passed,total:gate.attempts?.length},originalPreparedGate:{passed:oldGate.passed,total:oldGate.attempts.length},journey:measures('foundation-journey'),ordinary:measures('ordinary-in06')},
  hosted:{exactOriginalCI10:original.counts,C01:original.c01.linux,legacy:original.exceptions,newV2Run:false}};
 json('results/gates.json',gates);
 const archives=fs.readdirSync(p.join(e,'hosted-archive'),{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name.endsWith('.zip'))
  .map(x=>({name:x.name,sha256:sha(fs.readFileSync(p.join(x.parentPath,x.name)))}));
 json('candidate-provenance.json',{source:pre.baseline,IN06:pre.candidate,CI10:pre.tooling,priorEvidence:pre.evidence,
  publishedFilesVerified:pre.fileCount,candidateInventory:pre.anchoredManifest.inventory,tree:pre.anchoredManifest.tree,
  patchSHA256:pre.anchoredManifest.patchSHA256,archives});
 const repeat=reruns.map(x=>x.profile+' '+(x.steps-x.mismatches.length)+'/'+x.steps).join(', ');
 const alignment=repro.map(x=>`${x.step}: dot ${x.observation?.alignment?.toFixed(9)}, ${x.reason}, current ${x.acceptedCurrent01}`).join('; ');
 const buildText=build?.byteParity?`The direct retry completed inside the original 240-second limit and all ${build.files} outputs matched the archived build byte for byte.`:'A fresh same-pin byte-identical build is unverified.';
 const text=`# Wave 15 continuation v2

**Partially qualified.** IN05 ${pre.baseline}; isolated IN06 ${pre.candidate}; exact CI10 tooling ${pre.tooling}. Purpose: bounded qualification toward M01. Scope: isolated fixtures, native ownership audit, reproducible evidence. The accepted gameplay systems and histories are locked. Delete or disable none. Wave 16 remains unopened.

| Workstream | Disposition | Qualification |
| --- | --- | --- |
| A CX02 | Isolated model qualified; staged native diagnostic | Six model checks. All 480 phase/reason observations match the archive, including step 19. Raw numerical rows match exactly in these counts: ${repeat}. |
| B PI07 | Isolated model qualified | Seven preserved reference and seven supported-pair checks. Native specimen provenance, declared laboratory preload and an independent tangent. |
| C PI08/FE-M01 | Native contract-only | Eight existing axial cases stay qualified. Native constraint, authentic support and custody handshake pending. |
| D FL-I02 | Native contract-only | Nine existing cases, including the 1.0 and 1.6 qF/Ts references. Calibrated energy-port authority pending. |
| E FE-S01 | Isolated model qualified | Five planar checks, matched stock and loads, including load reversal. Rank 2/3 open, rank 3/3 closed. |
| F Source authority | Partial; missing originals blocked | Original planning series remain unregistered. Repository and authorized Drive discovery yielded no matching complete originals. |
| G IN06 / CI10 | Awaiting Director review | Exact six-file IN06 inventory, no production source. Independently reconstructed patches. Windows C01 ${c01.assertions}/18. ${buildText} |
| H MP10 / PF11 | Awaiting human qualification | All eight stage hashes match. Original pins retained. Human sheet is 23 minutes with a 25-minute limit. |

## Reproduce the experiments

Use Node 24. Copy only the listed source and test files to their matching checkout paths in a detached IN05 checkout. Run the lab tests with node --test from the suite directories. For the staged browser comparison, derive the runner from the retained original harness and run on IN05 with the pinned Chromium profile. Use the original CI10 runners for deterministic and C01 verification. The direct Vite output comparison uses the existing 541-file manifest.

## A — controller witness

Inspect the original CX01 contract, harness, timeline and measurements and native CoreFlowSystem.update, SiltFlowContract, InputSystem, TargetingSystem and movement. Corrective tape near the first loss — ${alignment}. Maximum accepted-current variation across archived versus repeated tapes was 0.000091519. The owner tests its projected body direction against the authored patch direction using a 0.42 dot threshold. At the first loss the resolved steering and camera command were neutral, but lateral velocity was about 0.857 world units/s and body orientation continued to change. The near-constant environmental acceleration and damped slip accompany the drift; they do not indicate held position. The rejection follows the current physical alignment contract. The independent browser stages have small numeric differences; compare each field and separate simultaneous changes from causation. Native Flow controls current only after authored contact, dwell and receiver acceptance.

The matched scripted pad trial measured ${summary.acceptedNative.length} native and ${summary.acceptedLock.length} opt-in positive-current steps, ${moved.length} steps with any floating-point motion difference, ${suppressed.length} suppressed demand steps, and ${summary.acceptedDuringSuppression.length} positive-current steps during suppression. The experimental binding can retain an intent identity and require fresh RT after loss. Native alignment remains physical. Position was identical and the largest velocity difference was 5.55e-17. The overlay produced zero current-related reserve debit during suppression. No motion or camera setter is called by the overlay. The visual and feel target is a discernible distinction between selected, authorized, and physically conducting. No production binding is part of this fixture.

## B and E — force, support and accounting

Inspect the existing PI07 reference, SiltTrajectoryMemory.advancePair, PI08 and FE-S01. PI07 authenticates released identities against the SHA-pinned mounted PI06 archive and excludes the original impact interval. Preloads have units Mr·Lw/Ts²; the named support constrains normal motion while tangential force fits within the declared Coulomb cap. Normal work is zero under ideal support. Signed impulse transfer conserves momentum and the tangential loss is accounted for. Stale step, changed mount, identity and duplicate settlement are rejected.

FE-S01 keeps three equal bars in stock, with the third inactive in the open topology. Pin and independent roller have reactions 0.5/0.5 under vertical load and 0.3/0.7 under lateral 0.4, vertical -1. Independent force/moment balance and elastic work close. An open mechanism fails admission, so no open displacement is fabricated. Future native tests still require authenticated materials and supports. The laboratory fixture conveys no rendered geometry bonus.

## G and H — verification and review

The first fresh pinned Vite invocation timed out after transforming 186 modules. ${buildText} Two intermediate launch-wrapper attempts returned ENOENT before Vite ran. The final direct invocation measured 38.60 seconds. The first reference-folder comparison included its existing build log and summary; the pinned output manifest includes neither. The exact C01 browser passed with its original ${c01.timeoutSeconds}-second pin. See the actual Windows case rows and the original exact CI10 hosted Linux record, with ${archives.length} verified archive ZIPs. New v2 laboratory cases ran on Windows. Hosted v2 execution has no result. LS1E1 and LS1E2 signatures remain separate baseline exceptions. PF11's earlier intermittent startup incident remains inconclusive.

Recommend Director review of the exact unchanged IN06 candidate independently of the new experiments. Require named support, constraint and energetic ownership before native implementation. Do not infer human recognition, physical feel or audio comfort from synthetic pad runs. M01 remains unqualified as a native construction milestone.

- [Controller comparisons and full per-step fields](results/CX02-comparison.json) · [Reproducible laboratory source and checks](lab-manifest.json)
- [Native ownership contracts](NATIVE-CONTRACTS.md) · [Source recovery register](ARCHITECTURE-RECOVERY.md)
- [Candidate and archived artifact provenance](candidate-provenance.json) · [Actual regression outcomes](results/gates.json)
- [Human controller run sheet](HUMAN-QUALIFICATION.md) · [MP10 stage hash verification](results/MP10-stage-verification.json)
- [Original evidence, patches and scenario references](../v1/) · [Existing recording access and retention](../v1/recordings.json)
`;
 save('README.md',text);
 const documents=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name!=='index.json').map(x=>{
  const file=p.join(x.parentPath,x.name),name=p.relative(out,file).replaceAll('\\','/'),bytes=fs.readFileSync(file);
  a.ok(bytes.length<2*1024*1024,name);
  a.ok(!/[A-Z]:[/\\](?:Users|BLOB-PARALLEL)|BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{30,}/i.test(bytes.toString('utf8')),name+' disclosure');
  return {name,bytes:bytes.length,sha256:sha(bytes)};
 }).sort((a,b)=>a.name.localeCompare(b.name));
 json('index.json',{version:2,baseline:pre.baseline,candidate:pre.candidate,tooling:pre.tooling,priorEvidence:pre.evidence,
  scenarios:[{id:'balanced',revision:7},{id:'cx02-matched',revision:1}],disposition:'partially-qualified',documents});
 console.log(JSON.stringify({files:documents.length+1,repeat,alignment,summary,windows:gates.windows,archives:archives.length},null,2));
})();
