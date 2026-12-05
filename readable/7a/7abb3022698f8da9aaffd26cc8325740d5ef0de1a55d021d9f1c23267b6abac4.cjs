const fs=require('fs'),p=require('path'),c=require('crypto'),a=require('assert/strict'),cp=require('child_process');
const root=__dirname.replaceAll('\\','/'),e=p.join(root,'evidence'),pub=p.join(root,'publication');
const repo='vrocchino45-eng/BLOB-HOST-CORE',home='https://github.com/'+repo,url=home+'.git';
const version='EVIDENCE/director/wave-12/v1/',tag='director-wave-12-evidence-v1';
const file=(...x)=>p.join(e,...x),read=(...x)=>JSON.parse(fs.readFileSync(file(...x)));
const sha=x=>c.createHash('sha256').update(x).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const lines=x=>x.trim().split(/\r?\n/).filter(Boolean);
const refs=(x,by)=>Object.fromEntries(lines(x).map(r=>r.split(by).reverse()));
const pre=read('preflight.json'),candidate=read('IN03-C1-manifest.json'),ci=read('CI07-verified.json'),remote=read('CI07-publication-final.json');
const captures=read('IN03-Director-results.json'),pf=read('PF08-summary.json');
for(const x of [pre,ci,captures,read('UI04-I2-verification.json'),read('IN03-four-configuration-parity.json')])a.equal(x.verdict,'PASS');
a.equal(pf.verdict,'INCONCLUSIVE_SINGLE_CAUSE');a.equal(ci.source,candidate.candidate);a.equal(ci.tooling,remote.commit);
const scope=read('Director-revision-6-admission.json');
a.equal(scope.revision,6);a.equal(scope.source.commit,ci.source);a.equal(scope.source.fingerprint,ci.fingerprint);
const ci06=read('CI06-preserved-artifacts.json');a.equal(ci06.available.length,2);
for(const x of ci06.available){
 const bytes=fs.readFileSync(file(x.localArchive));a.equal(sha(bytes),x.sha256);a.equal(bytes.length,x.bytes);
}
a.deepEqual(refs(git(pub,'ls-remote','--refs',url),'\t'),remote.expected);
a.equal(remote.expected['refs/heads/evidence/director-reviews'],pre.evidenceCommit);
a.equal(git(pub,'rev-parse','HEAD'),pre.evidenceCommit);a.equal(git(pub,'status','--porcelain=v1','-uall'),'');
const original=process.cwd(), clone=git(original,'rev-parse','--show-toplevel');
a.equal(git(clone,'rev-parse','HEAD'),pre.originalHead);a.equal(git(clone,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(clone,'.git','index'))),pre.originalIndexSHA256);
const live=refs(git(clone,'for-each-ref','--format=%(objectname) %(refname)'),' ');
for(const k of Object.keys({...pre.originalRefs,...live}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&pre.originalRefs[k]!==live[k])){
 a.equal(k,'refs/remotes/origin/candidate/ci07-in03-c1');
 a.equal(live[k],remote.commit);
}
const recovery='E:/BLOB-GIT01/recovery',inv=JSON.parse(fs.readFileSync(p.join(recovery,'inventory.json')));
a.equal(sha(fs.readFileSync(p.join(recovery,inv.bundle.file))),inv.bundle.sha256);
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(recovery,'files',row.path))),row.sha256,row.path);
const cfg=read('IN03-configurations.json'),previous=root.replace('WAVE-12','WAVE-11');
const checkouts=[[root+'/in02',cfg.A],[root+'/pi05',cfg.B],[root+'/ui04-in02',cfg.C],[root+'/in03',cfg.D],
 [root+'/ui04-exact',cfg.UI04],[root+'/ci07',ci.tooling],[previous+'/in02',pre.baseline],
 [previous+'/pi05',pre.pi05],[previous+'/ui04',pre.ui04],[previous+'/ci06',pre.ci06],[previous+'/publication',pre.evidenceCommit]];
for(const [cwd,head] of checkouts){
 a.equal(git(cwd,'rev-parse','HEAD'),head,cwd);
 a.equal(git(cwd,'status','--porcelain=v1','-uall'),'',cwd);
}
const protect={verdict:'PASS',originalHead:pre.originalHead,originalClean:true,originalIndexIdentical:true,
 archiveFilesVerified:inv.files.length,protectedRefsIdentical:true,main:pre.protectedMain,connection61:pre.protectedConnection61,
 governing:pre.baseline,priorEvidence:pre.evidenceCommit,checkoutsVerified:checkouts.length};
const video=captures.asset,movie='in03-browser/'+video.file,bytes=fs.readFileSync(file(movie));
a.equal(bytes.length,video.bytes);a.equal(sha(bytes),video.sha256);
const assets=[{source:movie,filename:'Wave12-IN03-contact-comparison.webm',bytes:video.bytes,sha256:video.sha256,
 url:home+'/releases/download/'+tag+'/Wave12-IN03-contact-comparison.webm',durationSeconds:2.5,evidenceClass:'Staged mechanical and visual verification'}];
const collection=new Map();
function add(n,b){a.ok(!collection.has(n),n);const bytes=Buffer.isBuffer(b)?b:Buffer.from(b);a.ok(bytes.length<2_000_000,n);collection.set(n,bytes);}
const clean=s=>s.replace(/\/@fs\/[A-Z]:[^\s'")>]+/gi,'<vite-dependency>')
 .replace(/[A-Z]:[\\/][^\r\n'")<>\x60]+/g,'<local-checkout>').replace(/\/home\/runner\/work\/[^\s'")>\x60]+/g,'<hosted-checkout>');
function tidy(x){
 if(Array.isArray(x))return x.map(tidy);
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x)
  .filter(([k])=>!(k==='file'&&x.label?.startsWith('motion-'))).map(([k,v])=>[clean(k),tidy(v)]));
 return typeof x==='string'?clean(x):x;
}
const logs=[
 'BLOB_Flow_Engineering_Foundation_v1.md','BLOB_Architecture_Roadmap_Supplement_v1.md','FL-N01-runtime-ownership.md',
 'FL-N01-dimensional-register.md','FL-N01-reference.mjs','FL-N01-reference.test.mjs','FL-N01.tap',
 'MP07-contact-and-representation.md','PI06-friction-reference.md','PI06-reference.mjs','PI06-reference.test.mjs','PI06.tap',
 'IN03-C1-manifest.json','IN03-four-configuration-parity.json','IN03-parity.mjs','IN03-PI05-mounted.json','IN03-PI05.tap',
 'IN03-Director-results.json','IN03-mounted-browser.mjs','IN03-Shelf-browser-pinned.mjs','in03-shelf-witness/UI04-browser.json',
 'in03-browser/summary.json','UI04-I2-verification.json','UI04-exact.tap','UI04-onIN02.tap','UI04-combined.tap',
 'PF08-attribution.md','PF08-probe.mjs','PF08-summary.json','pf08/measurements.json',
 'Director-revision-6-admission.json','CI07-tooling-manifest.json','CI07-verified.json','CI07-hosted-mounted.json','CI07-hosted-shelf.json',
 'CI07-local-final/summary.json','CI07-C01-local/C01.json','CI06-preserved-artifacts.json','IN03-production.log',
 'authority-and-open-decisions.md','authority-manifest.json'
];
for(const n of logs)add(n,n.endsWith('.json')?json(tidy(read(n))):clean(fs.readFileSync(file(n),'utf8')));
for(const n of ['IN03-C1.patch','CI07-tooling.patch'])add(n,fs.readFileSync(file(n)));
const ui=fs.readFileSync(p.join(previous,'publication','EVIDENCE','director','wave-11','v1','UI04-I1.patch'));
a.equal(sha(ui),'04fe755616c06558f235ad1a6ca7c04c7afa93fdec7b0c293745ae15c8ef0d1f');add('UI04-I1.patch',ui);
for(const x of captures.comparisons){
 for(const phase of ['approach','accepted','after']){
  const n='in03-browser/'+x.mode+'-'+phase+'.png';add(n,fs.readFileSync(file(n)));
 }
}
for(const n of ['in03-shelf-witness/UI04-accepted.png','CI07-hosted-shelf.png'])add(n,fs.readFileSync(file(n)));
add('protected-state.json',json(protect));
add('recordings.json',json({assets,source:ci.source,tooling:ci.tooling,revision:6,
 note:'Public release montage aligns each panel to committed contact. Full frame sequences and workflow archives are retained on E:. Hosted artifacts require GitHub authentication and expire at the recorded dates.',
 priorGeometry:home+'/tree/'+pre.evidenceCommit+'/EVIDENCE/director/wave-11/v1/mp06'}));
const verdict='WAVE 12 DUAL ENGINEERING FOUNDATIONS QUALIFIED — MECHANICAL AND FLOW ARCHITECTURE ALIGNED';
add('index.json',json({verdict,governing:pre.baseline,combined:ci.source,tooling:ci.tooling,fingerprint:ci.fingerprint,
 revision:6,previousEvidence:pre.evidenceCommit,architecture:'BLOB_Flow_Engineering_Foundation_v1.md',
 roadmap:'BLOB_Architecture_Roadmap_Supplement_v1.md',tests:'CI07-verified.json',patch:'IN03-C1.patch',recordings:'recordings.json'}));
const doc=[
 '# Wave 12 Director evidence','','**'+verdict+'**','',
 'Governing IN02 '+pre.baseline+'. Combined candidate IN03 '+ci.source+'. Hosted tooling '+ci.tooling+'. Director admission revision 6. IN03 awaits Director review.','',
 '| Track | Result | Evidence |','| --- | --- | --- |',
 '| Flow architecture and numerics | Registration and 11 analytical checks. qF remains provisional and normalized runtime indices retain their meaning. | [Foundation](BLOB_Flow_Engineering_Foundation_v1.md), [roadmap](BLOB_Architecture_Roadmap_Supplement_v1.md), [dimensions](FL-N01-dimensional-register.md), [owner audit](FL-N01-runtime-ownership.md) |',
 '| Material representation | Draft pair and representation contracts grounded in measured contact geometry. Permanent art approval remains open. | [MP07](MP07-contact-and-representation.md) |',
 '| Friction mathematics | 10 tests with 24 oblique combinations. Bounded impulse and passive energy accounting. | [PI06](PI06-friction-reference.md), [test results](PI06.tap) |',
 '| Player information | 45 checks per source configuration and paired native Shelf receiver/DOM witnesses. | [UI04](UI04-I2-verification.json), [browser](in03-shelf-witness/UI04-browser.json) |',
 '| Performance | 12 matched hardware runs with 72 attached frames. Named inactive owners skipped updates. A single bottleneck remains unisolated. | [PF08](PF08-attribution.md) |',
 '| Integration | Nine approved files, four-configuration physical parity, six restitution fixtures, eight Q, no impact-created credits. | [Manifest](IN03-C1-manifest.json), [patch](IN03-C1.patch), [parity](IN03-four-configuration-parity.json), [mounted](IN03-PI05-mounted.json) |',
 '| CI07 and Director | 363 categorized checks, nine supplemental checks, 18 C01 assertions and 541 matching outputs. Existing LS1 exceptions reproduced. | [Admission](Director-revision-6-admission.json), [comparison](IN03-Director-results.json), [CI07](CI07-verified.json) |','',
 'Mounted comparisons use staged inputs. Physical-controller feel and permanent representation require separate Experience review.','',
 '[Recordings](recordings.json) · [CI06 preserved archive manifest](CI06-preserved-artifacts.json) · [Protected state](protected-state.json) · [Authority and open decisions](authority-and-open-decisions.md)','',
 '[Hosted deterministic]('+ci.hosted.deterministic.run.url+') · [Hosted Chromium]('+ci.hosted.chromium.run.url+')',''
].join('\n');
add('README.md',doc);
const leak=/(?:\bgh[pousr]_[a-z0-9]{25,}|\bgithub_pat_[a-z0-9_]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|[A-Z]:[\\/](?:Users|BLOB)|\/home\/runner\/work\/)/i;
for(const [name,bytes] of collection) if(!name.endsWith('.png')) a.ok(!leak.test(bytes.toString()),name);
for(const [name,bytes] of collection){
 const f=p.join(pub,version,name);fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,bytes,{flag:'wx'});
}
const top='EVIDENCE/director/README.md',index=p.join(pub,top),prior=fs.readFileSync(index,'utf8');
a.ok(!prior.includes('wave-12/v1'));
fs.writeFileSync(index,prior+'\n- [Wave 12 dual engineering foundations and IN03 qualification](wave-12/v1/README.md)\n');
raw(pub,'add','--',top,version);
const files=[top,...[...collection.keys()].map(n=>version+n)].sort();
a.deepEqual(lines(git(pub,'diff','--cached','--name-only')).sort(),files);
raw(pub,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...files.filter(n=>!n.endsWith('.patch')));
const inventory=files.map(path=>({path,sha256:sha(raw(pub,'cat-file','blob',':'+path))}));
for(const row of inventory)a.equal(sha(fs.readFileSync(p.join(pub,row.path))),row.sha256,row.path);
raw(pub,'commit','-m','docs(evidence): register Wave 12 foundations and IN03 verification');
const head=git(pub,'rev-parse','HEAD');
a.equal(git(pub,'rev-parse','HEAD^'),pre.evidenceCommit);
a.equal(git(pub,'status','--porcelain=v1','-uall'),'');
fs.writeFileSync(file('wave12-prepared.json'),json({head,parent:pre.evidenceCommit,tag,assets,files:inventory,before:remote.expected,archive:'wave-12'}),{flag:'wx'});
console.log(JSON.stringify({head,files:inventory.length,assets:assets.length}));
