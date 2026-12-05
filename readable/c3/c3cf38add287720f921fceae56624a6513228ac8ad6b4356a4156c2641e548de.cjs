const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const root=q.root, e=(...names)=>p.join(root,'evidence',...names), v=p.join(root,'publication'), g=p.join(root,'sources');
const sha=x=>c.createHash('sha256').update(x).digest('hex'), j=x=>JSON.stringify(x,null,2)+'\n';
const read=(...p)=>JSON.parse(fs.readFileSync(e(...p),'utf8').replace(/^\ufeff/,''));
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:128e6,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,...args).toString().trimEnd(), lines=x=>x.split(/\r?\n/).filter(Boolean);
const refs=(x,d)=>Object.fromEntries(lines(x).map(s=>s.split(d).reverse()));
const pre=read('preflight.json'), promotion=read('IN05-P1-promotion.json'), man=read('IN06-C1-manifest.json'),
 ci=read('CI10-verified.json'), pub=read('CI10-publication.json'), cx=read('CX01-measurements.json'),
 mp=read('MP10-manifest.json'), pf=read('PF11-qualification.json'), media=read('recordings-local.json');
for(const value of [pre,promotion,man,ci])a.equal(value.verdict,'PASS');
a.equal(promotion.commit,q.base);a.equal(man.base,q.base);a.equal(ci.candidate,man.candidate);a.equal(ci.tooling,pub.commit);
a.equal(cx.verdict,'OBSERVED');a.equal(mp.verdict,'DIAGNOSTIC_ONLY');a.equal(pf.verdict,'INCONCLUSIVE');
const before=refs(git(g,'ls-remote','--refs',q.url),'\t');a.deepEqual(before,pub.expected);
a.equal(before['refs/heads/integration/in05-p1'],q.base);a.equal(before['refs/heads/integration/in06-p1'],undefined);
a.equal(git(v,'rev-parse','HEAD'),q.ev);
const version='EVIDENCE/director/wave-15/v1/',tag='director-wave-15-evidence-v1';
const repo='vrocchino45-eng/BLOB-HOST-CORE', home='https://github.com/'+repo;
const origin=git(process.cwd(),'rev-parse','--show-toplevel');
a.equal(git(origin,'rev-parse','HEAD'),pre.original.head);a.equal(git(origin,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(origin,'.git','index'))),pre.original.index);
const local=refs(git(origin,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const allowed={'refs/remotes/origin/integration/in05-p1':q.base,'refs/remotes/origin/candidate/ci10-in06-c1':pub.commit};
for(const k of Object.keys({...pre.local,...local}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&pre.local[k]!==local[k])){
 a.ok(Object.hasOwn(allowed,k),k);a.equal(local[k],allowed[k],k);
}
const recovery='E:/BLOB-GIT01/recovery', inventory=JSON.parse(fs.readFileSync(p.join(recovery,'inventory.json')));
a.equal(inventory.files.length,91);
for(const row of inventory.files)a.equal(sha(fs.readFileSync(p.join(recovery,'files',row.path))),row.sha256,row.path);
a.equal(sha(fs.readFileSync(p.join(recovery,inventory.bundle.file))),inventory.bundle.sha256);
const branchHeads={attachment:man.ancestry[0].head,topology:man.ancestry[1].head};
const work=[...read('Isolation-manifest.json'),{name:'in06',head:man.candidate},{name:'ci10',head:pub.commit}];
for(const item of work){
 const folder=p.join(root,item.name), head=branchHeads[item.name]??item.head;
 a.equal(git(folder,'rev-parse','HEAD'),head,item.name);
 if(item.name!=='publication')a.equal(git(folder,'status','--porcelain=v1','-uall'),'');
}
const archives=[...pre.archives,...Object.values(ci.hosted).flatMap(x=>x.artifacts.map(a=>({group:x.archive,...a})))];
a.equal(archives.length,12);
for(const row of archives){
 const data=fs.readFileSync(e('hosted-archive',row.group,row.filename));
 a.equal(data.length,row.bytes);a.equal(sha(data),row.sha256,row.filename);
}
const assets=media.assets.map(asset=>{
 const data=fs.readFileSync(e(asset.source));a.equal(sha(data),asset.sha256);a.equal(data.length,asset.bytes);
 a.ok(asset.durationSeconds>=60&&asset.durationSeconds<=120);
 return {...asset,url:home+'/releases/download/'+tag+'/'+asset.filename};
});
a.equal(assets.length,2);
const payload=new Map();
const add=(file,value)=>{
 a.ok(!payload.has(file),file);
 const data=Buffer.isBuffer(value)?value:Buffer.from(value);
 a.ok(data.length<3e6,file);payload.set(file,data);
};
const redact=s=>s.replace(/\/@fs\/[A-Z]:[^\s'")>]+/gi,'<vite-dependency>')
 .replace(/(?<![a-z])[A-Z]:[\\/](?![\\/])[^\r\n'")<>\x60]+/gi,'<local-checkout>')
 .replace(/\/home\/runner\/work\/[^\s'")>\x60]+/gi,'<hosted-checkout>');
function clean(x){
 if(Array.isArray(x))return x.map(clean);
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[redact(k),clean(v)]));
 return typeof x==='string'?redact(x):x;
}

const reports=[
 'Pass-register.md','Failure-history.md','IN05-P1-promotion.json','Isolation-manifest.json',
 'PI07-N02.md','PI08-I01.md','PI08-I01-manifest.json','PI08-I01.tap','FE-S01.md',
 'FL-I02.md','FL-I02-manifest.json','FL-I02.tap','Wave15-fixture-witnesses.json','IN06-experiment-parity.tap',
 'CX01-A.md','CX01-baseline.mjs','CX01-measurements.json','CX01-timeline.json','CX01-results.md','MP10-report.md','MP10-manifest.json','render-mp10.py',
 'Architecture-inventory.md','PF11-report.md','PF11-stage-hooks.mjs','PF11-qualification.json','PF11-timings.json',
 'IN06-C1-manifest.json','CI10-tooling-manifest.json','CI10-hosted-verified.json','CI10-verified.json','CI10-hosted-legacy.json',
 'CI10-hosted-impact.json','CI10-hosted-shelf.json','CI10-local/summary.json','CI10-new-tests.tap','CI10-UI04.tap','CI10-FL-I01.tap',
 'IN06-production.log','CI10-C01/summary.json','CI10-C01/browser.log','foundation-journey/summary.json','foundation-gate.json',
 'ordinary-in06/summary.json',ci.c01.windowsDir+'/C01.json'
];
if(ci.c01.windowsDir!=='CI10-C01')reports.push(ci.c01.windowsDir+'/summary.json',ci.c01.windowsDir+'/browser.log');
for(let i=1;i<=10;i++)reports.push('gate-'+i+'.tap');
for(const file of reports){
 const data=file.endsWith('.json')?j(clean(read(file))):redact(fs.readFileSync(e(file),'utf8')).replace(/^\ufeff/,'').replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'').trimEnd()+'\n';
 add(version+file,data);
}
for(const file of ['PI08-I01.patch','FL-I02.patch','IN06-C1.patch','CI10-tooling.patch'])add(version+file,fs.readFileSync(e(file)));
for(const card of mp.stages){
 const data=fs.readFileSync(e(card.file));a.equal(sha(data),card.sha256);add(version+card.file,data);
}
for(const {shots} of cx.cases)for(const item of shots)add(version+'cx01/'+item.file,fs.readFileSync(e('cx01',item.file)));
for(const item of read('foundation-journey','summary.json').images)add(version+'foundation-journey/'+item.file,fs.readFileSync(e('foundation-journey',item.file)));
add(version+'ordinary-in06/disabled-approach.png',fs.readFileSync(e('ordinary-in06','disabled-approach.png')));
add(version+'recordings.json',j({assets,scope:media.scope,retention:'Public evidence release media. Hosted Actions archive links may expire or require authenticated access.'}));
add(version+'hosted-archive-manifest.json',j({archived:archives,count:archives.length,policy:'Original ZIP bytes retained and rehashed in the external archive.'}));
add(version+'source-authority.json',j({evidence:pre.priorEvidence,priorEvidenceFiles:pre.evidenceFiles,authority:pre.authority,verifiedJourneyProbe:pre.journeyProbe}));
add(version+'protected-state.json',j({verdict:'PASS',originalHead:pre.original.head,originalIndexIdentical:true,originalClean:true,
 protectedRefsIdentical:true,recoveryFiles:inventory.files.length,checkedWorktrees:work.length,governing:q.base,previous:q.prior,
 main:pre.protected.main,connection61:pre.protected.connection61}));
const verdict='WAVE 15 PARTIAL QUALIFICATION — ISOLATED ATTACHMENT AND FLOW TOPOLOGY QUALIFIED, PRECISION BASELINE MEASURED';
const index={verdict,governing:q.base,governingBranch:'integration/in05-p1',previous:q.prior,isolatedCandidate:man.candidate,
 tooling:pub.commit,priorEvidence:q.ev,scenario:pub.scenario,sourceManifest:'IN06-C1-manifest.json',patch:'IN06-C1.patch',
 qualification:'CI10-verified.json',recordings:'recordings.json'};
add(version+'index.json',j(index));
const drift=cx.cases[0].relativeDisplacement.toFixed(3);
const overview=[
 '# Wave 15 Director evidence','', '**'+verdict+'**','',
 'Governing IN05 '+q.base+'. Isolated IN06 '+man.candidate+'. CI10 tooling '+pub.commit+'. Scenario revision 7 remains pinned.','',
 '| Workstream | Disposition | Evidence |','| --- | --- | --- |',
 '| IN05-P1 | Exact authorized revision independently reconstructed and promoted. The journey retry changed only the guarded read of unmounted custody. | [Promotion](IN05-P1-promotion.json) · [Authority](source-authority.json) |',
 '| PI07-N02 | Contract-only. Seven analytical checks remain qualified. No suitable native pair normal-load owner. | [Support audit](PI07-N02.md) |',
 '| PI08-I01 / FE-M01 | Isolated axial model qualified. Eight checks for establishment, retained load, release and recovery. Ordinary construction remains open. | [Contract](PI08-I01.md) · [Model witness](Wave15-fixture-witnesses.json) |',
 '| FL-I02 | Nine focused tests passed. Qualified bounded parallel settlement and preserved original 1.0/1.6 qF/Ts controls. | [Contract](FL-I02.md) · [Tests](FL-I02.tap) |',
 '| FE-S01 | Contract-only. Planar structural comparison needs an additional mechanical law and support witness. | [Preparation](FE-S01.md) |',
 '| CX01 | Same native neutral drift with and without RT, '+drift+' Lw in 1.8 Ts. Proposed control alternatives remain separate. | [Measurements](CX01-results.md) · [Ownership](CX01-A.md) |',
 '| MP10 | Diagnostic-only. Eight labelled native and numerical stages. Human recognition remains open. | [Visual study](MP10-report.md) |',
 '| Architecture | Partial source inventory. Original LP/LE, UA/FE/MC/AIR and detailed CX sources are still needed. | [Inventory](Architecture-inventory.md) |',
 '| PF11 | Inconclusive cause. Matched module-response and readiness phases were measured with the original gates. | [Performance](PF11-report.md) |',
 '| IN06 / CI10 | Verified on Windows and Linux. 389 categorized, nine supplemental, 45 UI04, 18 C01, 12 FL-I01 and 24 attachment/topology/PI07 checks. 541 production outputs matched. | [Manifest](IN06-C1-manifest.json) · [Patch](IN06-C1.patch) · [Verification](CI10-verified.json) |','',
 'The 90-second movement, prepared Surface → Scar → Hub journey and ten prepared Silt gate repetitions passed. Unassisted navigation, controller feel, artistic recognition and audio comfort remain open. [Foundation](foundation-journey/summary.json) · [Gate fixture](foundation-gate.json).','',
 '[Pass register](Pass-register.md) · [Failure history](Failure-history.md) · [Recordings](recordings.json) · [Hosted archives](hosted-archive-manifest.json) · [Protected state](protected-state.json)',''
].join('\n');
add(version+'README.md',overview);
const top='EVIDENCE/director/README.md', previous=raw(v,'cat-file','blob','HEAD:'+top).toString();
a.ok(!previous.includes('wave-15/v1'));
add(top,previous.trimEnd()+'\n\n- [Wave 15 isolated attachment, Flow topology and precision interaction](wave-15/v1/README.md)\n');

const sensitive=/\bgh[pousr]_[a-z0-9]{25,}|\bgithub_pat_[a-z0-9_]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|[A-Z]:[\\/](?:Users|BLOB)|\/home\/runner\/work\//i;
for(const [path,bytes] of payload)if(!path.endsWith('.png'))a.ok(!sensitive.test(bytes.toString()),path);
const paths=[...payload.keys()].sort(), status=lines(git(v,'status','--porcelain=v1','-uall'));
if(status.length){
 a.deepEqual(status.map(row=>row.slice(3)).sort(),paths);
 for(const path of paths)a.equal(sha(fs.readFileSync(p.join(v,path))),sha(payload.get(path)),path);
}
for(const [path,bytes] of payload){
 const dst=p.join(v,path);
 if(!status.length){fs.mkdirSync(p.dirname(dst),{recursive:true});fs.writeFileSync(dst,bytes,path===top?{}:{flag:'wx'});}
 if(!path.endsWith('.md'))continue;
 for(const match of bytes.toString().matchAll(/\]\(([^()\s]+)\)/g)){
  const href=match[1].split('#')[0];if(!href||href.includes('://'))continue;
  const target=p.posix.normalize(p.posix.join(p.posix.dirname(path),href));
  a.ok(payload.has(target)||fs.existsSync(p.join(v,target)),path+' -> '+href);
 }
}
git(v,'add','--',...paths);
a.deepEqual(lines(git(v,'diff','--cached','--name-only')).sort(),paths);
try{git(v,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...paths.filter(x=>!x.endsWith('.patch')));}
catch(err){console.error(err.stdout?.toString());throw err;}
const files=paths.map(path=>({path,sha256:sha(raw(v,'cat-file','blob',':'+path))}));
for(const x of files)a.equal(sha(fs.readFileSync(p.join(v,x.path))),x.sha256,x.path);
git(v,'commit','-m','docs(evidence): publish verified Wave 15 attachment, topology and control studies');
const head=git(v,'rev-parse','HEAD');
a.equal(git(v,'rev-parse','HEAD^'),q.ev);a.equal(git(v,'status','--porcelain=v1','-uall'),'');
fs.writeFileSync(e('wave15-prepared.json'),j({head,parent:q.ev,tag,assets,files,before,archive:'wave-15',verdict}),{flag:'wx'});
console.log(JSON.stringify({head,files:files.length,assets:assets.length,verdict}));

