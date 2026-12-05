const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/evidence","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","w6":"E:/BLOB-PARALLEL-CONVERGENCE-WAVE-06","ciBase":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/ci02","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"0814d8ef20bb38e353cf73647cfe48571f90848e","ci07":"2b22593937f3b90af2fb8476a6426b6da0d7a5c8","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/npm-cache","browser-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/browser-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/vite-cache","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/publication","w3":"E:/BLOB-PARALLEL-CONVERGENCE-WAVE-03","w4":"E:/BLOB-PARALLEL-CONVERGENCE-WAVE-04","pub":"E:/BLOB-DIRECTOR-EVIDENCE-PUBLICATION"};
const a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),c=require('node:crypto'),cp=require('node:child_process');
const sha=b=>c.createHash('sha256').update(b).digest('hex');
const git=(root,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',root,...args],{windowsHide:true,maxBuffer:50e6});
const text=(root,...args)=>git(root,...args).toString('utf8').trimEnd();
const read=n=>fs.readFileSync(p.join(q.e,n));
const json=n=>JSON.parse(read(n).toString('utf8').replace(/^\uFEFF/,''));
const pretty=d=>JSON.stringify(d,null,2)+'\n';
const repo='https://github.com/'+q.repo;
const root='EVIDENCE/director', version=root+'/wave-08/v1', tag='director-wave-08-evidence-v1';
const branch='refs/heads/evidence/director-reviews';
const parse=value=>Object.fromEntries(value.replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean).map(line=>line.split('\t').reverse()));
const ci=json('CI03-hosted-verification.json'), opt=json('CI03-Chromium-candidate.json');
const expected={...parse(read('remote-before.txt').toString('utf8')),'refs/heads/candidate/ci03-i1':ci.candidate};
a.equal(expected[branch],q.prior);
a.ok(!expected['refs/tags/'+tag]);
a.deepEqual(parse(text(q.v,'ls-remote','--refs',q.url)),expected);
a.equal(text(q.v,'rev-parse','HEAD'),q.prior);
a.equal(text(q.v,'status','--porcelain','-uall'),'');
a.equal(text(q.baseline,'rev-parse','HEAD'),q.base);
a.equal(text(q.baseline,'status','--porcelain','-uall'),'');
a.equal(expected['refs/heads/integration/in01-c1'],q.base);
a.equal(expected['refs/heads/integration/pi03-p1'],q.pi03);
a.equal(expected['refs/heads/integration/dl-f02-p1'],q.dl);
const protectedRows=json('protected-ready.json');
a.equal(protectedRows.length,10);a.ok(protectedRows.every(v=>v.verdict.startsWith('PASS')&&v.exactKnownStatus));
const ui=json('UI03-P1-promotion.json');
a.equal(ui.verdict,'PROMOTED_LOCAL_UI03_SOURCE');a.equal(ui.source.length,3);
a.equal(ui.productionFilesByteIdenticalToWave07Candidate,541);
a.equal(ui.identity.gameplayFingerprint,ui.identity.requiredGameplayFingerprint);
a.equal(text(q.ui,'rev-parse','integration/ui03-p1'),ui.sourceCheckpoint);
a.equal(text(q.ui,'rev-parse','HEAD'),ui.devHead);
a.equal(text(q.ui,'status','--porcelain','-uall'),'');
a.equal(text(q.ci,'status','--porcelain','-uall'),'');
a.equal(ci.hosted.conclusion,'success');a.ok(ci.buildComparison.exactParity);
a.equal(ci.counts['nf02-pi04-analytical'],13);a.equal(opt.local.assertions,18);
a.equal(opt.hostedVerdict,'UNEXECUTED');
const mp=json('MP03-calibration.json');a.equal(mp.ledgerUnits,8);a.deepEqual(mp.admittedPairs,[]);
a.ok(mp.corridor.surfaceClearanceLowerBound>2.4);
const exp=json('DL-EXP-013.json');a.equal(exp.revision,1);
const pf=json('pf04/matrix.json'), narrow=json('pf04-narrow/matrix.json'),visual=json('pf04-visual/visual.json');
a.equal(pf.length,14);a.equal(narrow.length,6);
a.ok([...pf,...narrow].every(row=>row.exactPresentationParity && row.parityChecks===3 && row.source===q.base));
a.ok(visual.parity);a.equal(visual.captures.length,5);
const mounted=json('IN01-mounted/mounted-experiments.json');
const older=JSON.parse(fs.readFileSync(p.join(q.oldEvidence,'IN01-mounted/mounted-experiments.json')));
for(const k of ['manipulation','movement','pulses'])a.deepEqual(mounted[k],older[k]);
const c01=json('C01-pinned-browser.json');a.equal(c01.detail.summary.passed,18);a.equal(c01.status,'PASS');
const sync=json('ui03-rev3-headed/capture-mapping.json');
a.ok(sync.mp4.actions.some(e=>e.name==='accepted_current'&&e.consequence.acceptedCurrent01>0));
const archivedBundle=read('UI03-local.bundle');
const assets=[['ui03-rev3-headed/shelf-handoff-detail.mp4','wave-08-ui03-revision-3.mp4','Revision 3 headed Director verification. Staged, frame-aligned mechanical witness.'],
  ['ui03-browser/UI03-flow-visual-review.webm','wave-08-ui03-ordinary-comparison.webm','Staged HUD and receiver visual witness, with no encoded markers.']]
  .map(([source,filename,evidenceClass])=>{const b=read(source);return {source,filename,bytes:b.length,sha256:sha(b),url:repo+'/releases/download/'+tag+'/'+filename,evidenceClass};});
const rows=new Map();
function clean(x){
 if(typeof x==='string')return x.replace(/\/@fs\/[A-Z]:\/[\w/.-]*\/vite-cache\/pf04(?:-narrow)?\/deps\/three\.js/gi,'three (Vite dependency)')
  .replace(/(?:file:\/\/\/)?[A-Z]:[\\/][^"'\r\n<>\x60|]*/g,'<local-path>').replace(/localhost:\d+|127\.0\.0\.1:\d+/g,'localhost:<port>');
 if(Array.isArray(x))return x.map(clean);
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[clean(k),clean(v)]));
 return x;
}
function keep(name,value){
 const data=Buffer.isBuffer(value)?value:Buffer.from(value,'utf8');
 a.ok(data.length<2*1024*1024,name+' is above evidence size bound');
 if(!name.endsWith('.png'))a.ok(!/vrocc_000|GoodTimesVinnie|[A-Z]:[\\/]/.test(data.toString('utf8')),'Private path in '+name);
 rows.set(version+'/'+name,data);
}
function copy(name,src=name,isJson=false){keep(name,isJson?pretty(clean(json(src))):read(src));}
for(const name of ['NF01-inventory.md','NF02-dimensional-contract.md','NF03-reference-proposal.md','NF02-contract.json',
 'NF02-verify.mjs','NF02-contract.test.mjs','PI04-reference.mjs','PI04-reference.test.mjs','MP03-measure.test.mjs',
 'MP03-calibration.md','UI03-P1.md','UI04-consumer-audit.md','UI03-rev3-readmission.patch','CI03-I1.patch',
 'CI03-Chromium-candidate.patch','DL13-CI03.md','PF04-A1.md','PF04-measure.mjs','PF04-narrow.mjs','PF04-visual.mjs']) copy(name);
for(const name of ['NF02-analytical.tap','PI04-analytical.tap','MP03-measure.tap','UI03-focused.tap',
 'UI03-rev3-contract.tap','PI03-ui03.tap','UI03-build.log'])keep(name,clean(read(name).toString('utf8')));
for(const name of ['CI03-hosted-verification.json','CI03-candidate.json','CI03-Chromium-candidate.json',
 'DL-EXP-013.json','MP03-calibration.json','C01-pinned-browser.json','UI03-P1-promotion.json','UI03-source.json'])copy(name,name,true);
for(const [n,f] of Object.entries({
 'UI03-gates.json':'ui03-gates/gates.json','UI03-browser.json':'ui03-browser/UI03-browser.json',
 'UI03-rev3-headed.json':'ui03-rev3-headed/headed-handoff.json',
 'UI03-rev3-capture-mapping.json':'ui03-rev3-headed/capture-mapping.json',
 'IN01-mounted-experiments.json':'IN01-mounted/mounted-experiments.json',
 'PF04-matrix.json':'pf04/matrix.json','PF04-narrow-matrix.json':'pf04-narrow/matrix.json',
 'pf04-visual/visual.json':'pf04-visual/visual.json'}))copy(n,f,true);
for(const v of visual.captures)copy('pf04-visual/'+v.file);
const scenarios=[];
for(const layout of ['deep','balanced','membrane']){
 for(const revision of [2,3]){
  const prefix=revision===2?'':'ui03-revision-3/';
  const file='scenarios/'+prefix+layout+'.json';
  const owner=revision===2?q.baseline:q.ui, at=revision===2?q.base:ui.devHead;
  const source='BLOB_BOT_SERIES1/director/'+file;
  const data=git(owner,'cat-file','blob',at+':'+source);
  const index=JSON.parse(data);a.equal(index.revision,revision);
  keep(file,data);
  scenarios.push({id:index.id,revision,source,commit:at,file,sha256:sha(data)});
 }
}
const safeRows=protectedRows.map(({head,dirtyCount,checks,verdict,exactKnownStatus,newUntrackedDocument})=>({head,dirtyCount,checks,verdict,exactKnownStatus,additionalUntrackedDocuments:Number(Boolean(newUntrackedDocument))}));
keep('protected-state.json',pretty(safeRows));
keep('recordings.json',pretty({assets:assets.map(({source,...r})=>r),
  scope:'GitHub prerelease assets while repository and release remain public. Timed PF04 runs have no video. A/B screenshots document matched frames.',
  localArchive:'Full local E drive retains duplicate encodings, raw timing traces, local source bundle and CI artifacts.',
  experience:'Staged verification does not establish physical-controller or unassisted gameplay acceptance.'}));
const gate={
 numerical:{status:'ESTABLISHED_PROPOSED_LOCAL_UNIT_CONTRACT',inventory:'NF01-inventory.md',contract:'NF02-dimensional-contract.md',reference:'NF03-reference-proposal.md'},
 calibration:{status:'MEASURED_AND_ANALYTICALLY_VERIFIED',manifest:'MP03-calibration.json',report:'MP03-calibration.md'},
 momentum:{status:'ANALYTICAL_PASS_RUNTIME_NOT_ADMITTED',fixtures:'PI04-analytical.tap',experiment:'DL-EXP-013.json'},
 ui:{status:'LOCAL_PROMOTION_AND_SEPARATE_READMISSION',report:'UI03-P1.md',source:ui.sourceCheckpoint,tooling:ui.devHead,consumerAudit:'UI04-consumer-audit.md'},
 render:{status:'MEASURED_NO_PERMANENT_OPTIMIZATION',report:'PF04-A1.md',trialCount:pf.length+narrow.length},
 infrastructure:{status:'HOSTED_DETERMINISTIC_PASS_CHROMIUM_LOCAL_ONLY',report:'DL13-CI03.md',ci:ci.candidate,hostedRun:ci.hosted.url,
   artifact:{sha256:ci.artifact.sha256,url:ci.artifact.url,retentionDays:ci.artifact.retentionDays,expiresAt:ci.artifact.expiresAt},
   chromiumCandidate:opt.head}};
keep('index.json',pretty({wave:'08',version:1,base:q.base,pi03:q.pi03,director:q.dl,priorEvidence:q.prior,
  appliedScale:{metersPerLw:null,kilogramsPerMr:null,secondsPerTs:1},gates:gate,scenarios,recordings:'recordings.json',
  protectedState:'protected-state.json',localBundle:{name:'UI03-local.bundle',sha256:sha(archivedBundle),historyPrerequisite:q.base,publication:'local archive'},
  runtimeApproval:['Approve NF02 local experimental units without SI conversion','Approve the one unordered pair, 0.06 Lw spheres and 1:1/1:3 masses in Mr',
   'Approve free-record/current release identity, rearm separation margin 0.001 Lw and fixed-surface exclusion window 0.00001 Ts',
   'Review the staged corridor and both retrieval paths under the real owner before a runtime admission']}));
const lines=['# BLOB Director evidence · Wave 08 v1','',
 'Governing [IN01 source]('+repo+'/commit/'+q.base+'), with PI03 gameplay and the DL-F02 Director foundation. [Wave 07 evidence](../../wave-07/v1/README.md).','',
 '| Track | Verdict | Evidence |','| --- | --- | --- |',
 '| A · Numerical foundations | Inventory and proposed dimensional contract established | [NF01](NF01-inventory.md) · [NF02](NF02-dimensional-contract.md) · [NF03](NF03-reference-proposal.md) |',
 '| B · Physical calibration | Mounted source geometry and analytical calibration verified, runtime approval open | [MP03](MP03-calibration.md) · [Machine calibration](MP03-calibration.json) |',
 '| C · PI04 | Eight analytical tests passed. Runtime pair is unadmitted | [Reference](PI04-reference.mjs) · [Results](PI04-analytical.tap) |',
 '| D · UI03 and UI04 | Three exact files promoted locally. Separate opt-in revision 3 candidate verified | [UI03](UI03-P1.md) · [UI04](UI04-consumer-audit.md) |',
 '| E · Transparent rendering | 20 sequential probes plus exact-frame visual parity | [PF04](PF04-A1.md) · [Screenshots](pf04-visual/visual.json) |',
 '| F · DL-EXP-013 and CI03 | Hosted deterministic run passed. Pinned Chromium passed locally | [CI and experiment report](DL13-CI03.md) · [DL-EXP-013](DL-EXP-013.json) |','',
 '[Machine index](index.json) · [File checksums](SHA256SUMS.json) · [Recordings](recordings.json) · [Protection gates](protected-state.json)','',
 'Wave 08 keeps the exact runtime momentum implementation behind the explicit calibration and pair admission gate. LS1E1 and LS1E2 remain the two separately recorded baseline exceptions. All pre-existing playable entries and checkpoint histories were verified. One unrelated addition to the original untracked-file inventory was preserved locally.',''];
keep('README.md',lines.join('\n'));
keep('SHA256SUMS.json',pretty([...rows.entries()].map(([filename,data])=>({file:p.posix.relative(version,filename),bytes:data.length,sha256:sha(data)}))));
const rootDoc=root+'/README.md';
rows.set(rootDoc,Buffer.from(git(q.v,'cat-file','blob',q.prior+':'+rootDoc).toString('utf8').trimEnd()
  +'\n\n## Wave 08\n\n[Version 1](wave-08/v1/README.md) records numerical foundations, measured Silt calibration, the local UI03 checkpoint, transparent rendering A/B probes, and hosted CI03. [Machine index](wave-08/v1/index.json) · [Recordings](wave-08/v1/recordings.json).\n'));
for(const [name,data] of rows){
 if(!name.endsWith('.md'))continue;
 for(const match of data.toString('utf8').matchAll(/\]\(([^)]+)\)/g)){
  if(match[1].startsWith('https://')||match[1].startsWith('#'))continue;
  const target=p.posix.normalize(p.posix.dirname(name)+'/'+match[1].split('#')[0]);
  a.ok(rows.has(target)||fs.existsSync(p.join(q.v,target)),name+' missing '+target);
 }
}
text(q.v,'switch','-c','evidence/director-wave-08-v1');
for(const [file,body] of rows){const path=p.join(q.v,file);fs.mkdirSync(p.dirname(path),{recursive:true});fs.writeFileSync(path,body,{flag:file===rootDoc?'w':'wx'});}
const names=[...rows.keys()].sort();
text(q.v,'add','--',...names);
text(q.v,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...names.filter(file=>!file.endsWith('.patch')));
a.deepEqual(text(q.v,'diff','--cached','--name-only').split(/\r?\n/).sort(),names);
const files=names.map(path=>({path,sha256:sha(rows.get(path))}));
for(const x of files)a.equal(sha(git(q.v,'cat-file','blob',':'+x.path)),x.sha256);
text(q.v,'commit','-m','docs(evidence): publish Wave 08 numerical foundations and calibration');
const head=text(q.v,'rev-parse','HEAD');
a.equal(text(q.v,'rev-parse','HEAD^'),q.prior);
a.equal(text(q.v,'status','--porcelain','-uall'),'');
fs.writeFileSync(p.join(q.e,'wave08-prepared.json'),pretty({head,parent:q.prior,files,tag,assets,before:expected,archive:'wave-08'}),{flag:'wx'});
console.log(JSON.stringify({head,parent:q.prior,files:files.length,assets:assets.map(x=>x.filename)}));
