const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const root=__dirname.replaceAll('\\','/'),e=p.join(root,'evidence'),v=p.join(root,'publication');
const repo='vrocchino45-eng/BLOB-HOST-CORE',home='https://github.com/'+repo,url=home+'.git';
const version='EVIDENCE/director/wave-13/v1/',tag='director-wave-13-evidence-v1';
const f=(...n)=>p.join(e,...n),read=(...n)=>JSON.parse(fs.readFileSync(f(...n))),sha=b=>c.createHash('sha256').update(b).digest('hex'),
 json=x=>JSON.stringify(x,null,2)+'\n';
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>raw(cwd,...args).toString().trimEnd(), list=x=>x.split(/\r?\n/).filter(Boolean);
const map=(x,by)=>Object.fromEntries(list(x).map(row=>row.split(by).reverse()));
const pre=read('preflight.json'),p1=read('IN03-P1-verified.json'),ci=read('CI08-verified.json'),push=read('CI08-publication.json');
const m=read('IN04-C1-manifest.json'),mp=read('MP08-qualification.json'),pf=read('PF09-summary.json'),arch=read('Architecture-registration.json');
const media=read('recordings-local.json'),catalog=read('ED-current-witnesses.json');
for(const x of [pre,p1,ci,read('IN04-parity.json'),read('PI06-qualification.json')])a.equal(x.verdict,'PASS');
a.equal(p1.governing,m.base);a.equal(ci.candidate,m.candidate);a.equal(ci.tooling,push.commit);
a.equal(arch.verdict,'REGISTERED_DESIGN');a.equal(arch.proposedExperienceChecks,80);
a.equal(pf.verdict,'INCONCLUSIVE_TOTAL_FRAME_GAIN');a.equal(mp.verdict,'QUALIFIED_DIAGNOSTIC_WITH_OCCLUSION_LIMIT');
a.equal(catalog.scenes.length,3);a.equal(media.assets.length,4);
a.deepEqual(map(g(v,'ls-remote','--refs',url),'\t'),push.expected);
a.equal(push.expected['refs/heads/evidence/director-reviews'],p1.evidenceCommit);
a.equal(g(v,'rev-parse','HEAD'),p1.evidenceCommit);
const retry=list(g(v,'status','--porcelain=v1','-uall'));
a.equal(sha(fs.readFileSync(p.join(v,p1.evidencePath))),p1.sha256);
const orig=g(process.cwd(),'rev-parse','--show-toplevel'),now=map(g(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
a.equal(g(orig,'rev-parse','HEAD'),pre.originalHead);a.equal(g(orig,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(orig,'.git','index'))),pre.originalIndex);
const allowed={'refs/remotes/origin/integration/in03-p1':p1.governing,'refs/remotes/origin/evidence/director-reviews':p1.evidenceCommit,
 'refs/remotes/origin/candidate/ci08-in04-c1':push.commit};
for(const k of Object.keys({...pre.local,...now}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&pre.local[k]!==now[k])){
 a.ok(Object.hasOwn(allowed,k),k);a.equal(now[k],allowed[k],k);
}
const archive='E:/BLOB-GIT01/recovery',inv=JSON.parse(fs.readFileSync(p.join(archive,'inventory.json')));
for(const item of inv.files)a.equal(sha(fs.readFileSync(p.join(archive,'files',item.path))),item.sha256,item.path);
a.equal(sha(fs.readFileSync(p.join(archive,inv.bundle.file))),inv.bundle.sha256);
const checkouts=[...read('Isolation-manifest.json').map(x=>[x.checkout,x.source]),['pi06',m.pi06],['in04',m.candidate],['ci08',ci.tooling]];
for(const [name,head] of checkouts){
 a.equal(g(p.join(root,name),'rev-parse','HEAD'),head);
 a.equal(g(p.join(root,name),'status','--porcelain=v1','-uall'),'');
}
const inherited=read('Inherited-hosted-archive.json'), archiveRows=[];
for(const row of inherited.artifacts){
 const bytes=fs.readFileSync(f('hosted-archive',row.group,row.filename));
 a.equal(sha(bytes),row.sha256);archiveRows.push(row);
}
for(const [id,report] of Object.entries(ci.hosted)){
 const a0=report.artifact,bytes=fs.readFileSync(f(a0.filename));a.equal(sha(bytes),a0.sha256);
 const dir=f('hosted-archive','CI08-'+id);fs.mkdirSync(dir,{recursive:true});
 const dest=p.join(dir,a0.filename);
 if(!fs.existsSync(dest))fs.writeFileSync(dest,bytes,{flag:'wx'});
 a.equal(sha(fs.readFileSync(dest)),a0.sha256);
 archiveRows.push({group:'CI08-'+id,...a0});
}
const assets=media.assets.map(x=>{
 const bytes=fs.readFileSync(f(x.source));a.equal(bytes.length,x.bytes);a.equal(sha(bytes),x.sha256);
 a.ok(x.durationSeconds>0&&x.durationSeconds<1500);
 return {...x,url:home+'/releases/download/'+tag+'/'+x.filename};
});
const files=new Map();
const add=(n,x)=>{a.ok(!files.has(n),n);const b=Buffer.isBuffer(x)?x:Buffer.from(x);a.ok(b.length<3_000_000,n);files.set(n,b);};
const clean=s=>s.replace(/\/@fs\/[A-Z]:[^\s'")>]+/gi,'<vite-dependency>')
 .replace(/[A-Z]:[\\/](?![\\/])[^\r\n'")<>\x60]+/g,'<local-checkout>').replace(/\/home\/runner\/work\/[^\s'")>\x60]+/g,'<hosted-checkout>');
function tidy(x){
 if(Array.isArray(x))return x.map(tidy);
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x)
  .filter(([k])=>!(k==='file'&&x.label?.startsWith('motion-'))).map(([k,v])=>[clean(k),tidy(v)]));
 return typeof x==='string'?clean(x):x;
}
const reports=[
 'Authority-manifest.json','Isolation-manifest.json','PI06-qualification.json','PI06-I1-manifest.json','PI06-exact-regression.tap',
 'PI06-initial.tap','PI06-mounted.json','PI06-browser.mjs','pi06-browser/summary.json','IN04-C1-manifest.json','IN04-parity.json',
 'ordinary-in03-browser/summary.json','ordinary-in04-browser/summary.json','UI04-IN04.tap','IN04-production.log',
 'FL-N02-material-property-architecture.md','FL-N02-reference.test.mjs','FL-N01-reference.mjs','FL-N01-reference.test.mjs',
 'FL-N02.tap','FL-N02-initial.tap','MP08-representation.md','MP08-qualification.json','MP08-browser.mjs','mp08-witness/summary.json',
 'Architecture-registration.json','PF09-attribution.md','PF09-probe.mjs','PF09-summary.json','pf09/measurements.json',
 'ED-current-witnesses.json','ED-current-witnesses.md','ED13-browser-hardware.mjs','ed13-final/summary.json',
 'Director-revision-7-admission.json','CI08-verified.json','CI08-tooling-manifest.json','CI08-local/summary.json',
 'CI08-hosted-impact.json','CI08-hosted-legacy.json','CI08-hosted-shelf.json','CI08-C01-local/summary.json','CI08-C01-local/browser.log',
 'CI08-C01-retry/summary.json','CI08-C01-retry/C01.json'
];
const trimLog=s=>s.replace(/[ \t]+(?=\r?$)/gm,'');
const isLog=n=>/\.(tap|log)$/.test(n);
for(const n of reports){
 if(n.endsWith('.json'))add(version+n,json(tidy(read(n))));
 else {
  const body=clean(fs.readFileSync(f(n),'utf8')).trimEnd()+'\n';
  add(version+n,isLog(n)?trimLog(body):body);
 }
}
for(const n of ['IN04-C1.patch','CI08-tooling.patch'])add(version+n,fs.readFileSync(f(n)));
for(const item of arch.files){
 const bytes=fs.readFileSync(f('architecture',item.path.replace('docs/architecture/','')));
 a.equal(sha(bytes),item.sha256);add(item.path,bytes);
}
const capture=read('pi06-browser','summary.json');
for(const row of capture.cases.filter(x=>!x.miss&&x.mode.startsWith('mu'))){
 const pick='pi06-browser/'+row.mode+'-accepted.png';add(version+pick,fs.readFileSync(f(pick)));
}
for(const {file} of read('mp08-witness','summary.json').cases[0].captures){
 const n='mp08-witness/'+file;add(version+n,fs.readFileSync(f(n)));
}
for(const row of catalog.scenes){const n=row.representative;add(version+n,fs.readFileSync(f(n)));}
for(const n of ['ordinary-in03-browser/disabled-approach.png','ordinary-in04-browser/disabled-approach.png','CI08-hosted-shelf.png'])
 add(version+n,fs.readFileSync(f(n)));
add(version+'recordings.json',json({assets,revision:7,scope:'Public staged recordings. Full frame sets remain in the local evidence archive. File occurrences in raw capture manifests refer to that archive unless a still is published.',
 hostedAccess:'Workflow artifacts require GitHub authentication and expire at their recorded dates.'}));
add(version+'hosted-archive-manifest.json',json({archived:archiveRows,unavailable:[],policy:'ZIPS retained in the local engineering archive, associated GitHub runs and expiration preserved.'}));
add(version+'protected-state.json',json({verdict:'PASS',originalHead:pre.originalHead,originalClean:true,originalIndexIdentical:true,
 main:pre.protected.main,connection61:pre.protected.connection61,governing:m.base,protectedRefsMatch:true,git01Files:inv.files.length,
 checkouts:checkouts.length,inheritedEvidence:pre.inheritedEvidence}));
const verdict='WAVE 13 CONTROLLED MATERIAL RESPONSE QUALIFIED — FUNCTIONAL AND EXPERIENCE ARCHITECTURES REGISTERED';
const pref='../../../../docs/architecture/';
const idx={verdict,governing:m.base,isolatedCandidate:m.candidate,tooling:ci.tooling,scenarioRevision:7,fingerprint:ci.fingerprint,
 promotion:p1.evidenceCommit,previous:pre.inheritedEvidence,qualification:'CI08-verified.json',patch:'IN04-C1.patch',recordings:'recordings.json',
 functionalBlueprint:pref+'functional/BLOB_Functional_Architecture_and_Living_Machinery_Blueprint_v1.md',
 experienceBlueprint:pref+'experience/BLOB_Unified_Experience_Architecture_Blueprint_v1.md'};
add(version+'index.json',json(idx));
const overview=[
 '# Wave 13 Director evidence','','**'+verdict+'**','',
 'Governing IN03 '+m.base+'. Isolated IN04 '+m.candidate+'. Verification tooling '+ci.tooling+'. Director scenario revision 7.','',
 '| Track | Disposition | Evidence |','| --- | --- | --- |',
 '| IN03-P1 | Exact previously qualified gameplay commit promoted and fetched. | [Promotion](IN03-P1-promotion.json), [inherited Shelf timeout review](CI07-Shelf-correction-review.json) |',
 '| PI06-I1 | 20 checks, 24 analytical combinations, 12 native mounted comparisons and eight Chromium comparisons. Near miss, fixed-surface priority, repeat and legacy admission pass. | [Qualified mounted evidence](PI06-qualification.json), [native accounting](PI06-mounted.json) |',
 '| FL-N02 | Registered dimensional and property contract. 10 new and 11 inherited analytical tests. Future two-material pathway remains conditional. | [Material property contract](FL-N02-material-property-architecture.md), [tests](FL-N02.tap) |',
 '| MP08 | Qualified diagnostic comparison. Two aligned bodies read more clearly in the close view. Along-normal occlusion still blocks full representation acceptance. | [Views and measured geometry](MP08-representation.md) |',
 '| FA08/FA09 | Nine sections registered including accessible depth, conditional experiments and ownership boundaries. | [Functional blueprint]('+idx.functionalBlueprint+') |',
 '| ED10 | Ten sections and 80 future criteria registered. Three native scene observations captured. Human review remains open. | [Experience blueprint]('+idx.experienceBlueprint+'), [native observations](ED-current-witnesses.md) |',
 '| PF09 | 20 timed brackets and 120 native attachment frames. Isolated one hidden leaf; frame-time gain remains inconclusive. | [Attribution](PF09-attribution.md) |',
 '| IN04 / CI08 | Exact measured ordinary and admitted-mode parity. 389 categorized checks, nine supplemental, 45 UI04 and 18 C01. Windows and Linux match 541 production outputs. | [Candidate](IN04-C1-manifest.json), [CI08](CI08-verified.json) |','',
 'Controller feel, artistic quality, audio comfort and permanent representation await separate human evaluation. Sustained friction, adhesion, structural attachment and the elementary Flow pathway need independent Wave 14 admission. IN04 remains isolated.',
 '',
 '[Recordings](recordings.json) · [Hosted archives](hosted-archive-manifest.json) · [Protected state](protected-state.json) · [Deterministic run]('+ci.hosted.deterministic.run.url+') · [Chromium run]('+ci.hosted.chromium.run.url+')',''
].join('\n');
add(version+'README.md',overview);
const top='EVIDENCE/director/README.md';
const original=raw(v,'cat-file','blob','HEAD:'+top).toString('utf8');a.ok(!original.includes('wave-13/v1'));
add(top,original+'\n- [Wave 13 controlled material response and architecture registration](wave-13/v1/README.md)\n');
const disclose=/(?:\bgh[pousr]_[a-z0-9]{25,}|\bgithub_pat_[a-z0-9_]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|[A-Z]:[\\/](?![\\/])(?:Users|BLOB)|\/home\/runner\/work\/)/i;
for(const [name,bytes] of files)if(!name.endsWith('.png'))a.ok(!disclose.test(bytes.toString()),name);
if(retry.length){
 const paths=[...files.keys()].sort();
 a.deepEqual(retry.map(s=>s.slice(3)).sort(),paths);
 a.ok(retry.every(s=>s.startsWith('A  ')||s.startsWith('M  ')));
 for(const n of paths){
  const index=raw(v,'cat-file','blob',':'+n),bytes=files.get(n);
  a.equal(sha(index),sha(fs.readFileSync(p.join(v,n))),n);
  a.equal(sha(isLog(n)?Buffer.from(trimLog(index.toString())):index),sha(bytes),n);
 }
}
for(const [name,bytes] of files){
 const target=p.join(v,name);fs.mkdirSync(p.dirname(target),{recursive:true});
 if(!retry.length||isLog(name))fs.writeFileSync(target,bytes,name===top||retry.length?{}:{flag:'wx'});
}
for(const [name,bytes] of files){
 if(!name.endsWith('.md'))continue;
 for(const match of bytes.toString().matchAll(/\]\(([^()\s]+)\)/g)){
  const link=match[1].split('#')[0];if(!link||link.includes('://'))continue;
  a.ok(fs.existsSync(p.resolve(v,p.dirname(name),link)),name+' -> '+link);
 }
}
const paths=[...files.keys()].sort();
raw(v,'add','--',...paths);a.deepEqual(list(g(v,'diff','--cached','--name-only')).sort(),paths);
raw(v,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...paths.filter(x=>!x.endsWith('.patch')));
const inventory=paths.map(path=>({path,sha256:sha(raw(v,'cat-file','blob',':'+path))}));
for(const row of inventory)a.equal(sha(fs.readFileSync(p.join(v,row.path))),row.sha256,row.path);
raw(v,'commit','-m','docs(evidence): register Wave 13 architectures and material verification');
const head=g(v,'rev-parse','HEAD');
a.equal(g(v,'rev-parse','HEAD^'),p1.evidenceCommit);a.equal(g(v,'status','--porcelain=v1','-uall'),'');
fs.writeFileSync(f('wave13-prepared.json'),json({head,parent:p1.evidenceCommit,tag,assets,files:inventory,before:push.expected,archive:'wave-13'}),{flag:'wx'});
console.log(JSON.stringify({head,files:inventory.length,assets:assets.length}));
