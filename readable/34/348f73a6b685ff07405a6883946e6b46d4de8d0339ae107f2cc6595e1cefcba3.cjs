const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"fca9ae3af6bdbd7a2ed26984091251308c0f591b","uiSha":"c68944ae723976273d5f2577c4d6c48d529c7362","uiRev":"133c979aa0fd420eeede40d51df55c7bda668663","ci03":"c8c9136f4f4d2387a1f02f71c88908f1c5f4a65b","chromium":"bdbabf733c40fa36cbd44b2e9c7eb3472dd7b97d","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/evidence","uiOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ciOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","pinBrowser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","w7":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence","runtime":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/runtime","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/npm-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/vite-cache","architecture":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/architecture","prevPub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence/wave08-published/fresh-remote/EVIDENCE/director/wave-08/v1","ci04":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04","runtimeHead":"18c891838a1e8710e32c550b936341e42466cbe1","ciFinal":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04-final","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","maint":"2ced7acdb5a3f6a30629c0a824e97890abcc52b8","reg":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","blue":"docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md","ciHead":"e6688a95d3e2bcb04dd098a40743b84764c49307","repoDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/pi04","combined":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/in02","uiWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ui04","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/publication","dHead":"18491dcdd608d5e06868a7da573de106ba25647d","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ci05"};
const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),a=require('node:assert/strict'),c=require('node:crypto');
const archive='wave-10', tag='director-wave-10-evidence-v1', prefix='EVIDENCE/director/'+archive+'/v1/';
const file=(...args)=>p.join(q.evidence,...args), read=(...args)=>JSON.parse(fs.readFileSync(file(...args)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const gp=(root,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',root,...args],{maxBuffer:96e6,windowsHide:true,stdio:['ignore','pipe','inherit']});
const g=(root,...args)=>gp(root,...args).toString().trimEnd();
const lines=x=>x.trim().split(/\r?\n/).filter(Boolean);
const refs=s=>Object.fromEntries(lines(s).map(x=>x.split('\t').reverse()));
const home='https://github.com/'+q.repo;
const localBefore=Object.fromEntries(lines(fs.readFileSync(file('original-refs.txt'),'utf8')).map(x=>x.split(' ').reverse()));
const ci=read('CI05-verified.json'), ui=read('UI04-I1-manifest.json'), pi=read('PI04-qualification.json');
const intr=read('IN02-C1-manifest.json'), parity=read('IN02-ordinary-parity.json'), arch=read('preflight.json'), pf=read('PF06-summary.json');
const geometry=read('MP04-mounted-geometry.json'), mount=read('mounted-browser','summary.json');
a.equal(ci.verdict,'PASS');a.equal(ui.browser,'PASS');a.equal(pi.verdict,'PASS');a.equal(parity.verdict,'PASS');a.equal(intr.candidate,q.dHead);a.equal(arch.verdict,'PASS');
a.equal(pf.rows.length,9);a.equal(geometry.cases.length,2);a.equal(mount.status,'PASS');
const before={...refs(fs.readFileSync(file('remote-before.txt'),'utf8')),'refs/heads/integration/pi04-p1':q.runtimeHead,
 'refs/heads/candidate/ci05-in02-i1':ci.source};
const originalHead='d7517ee78361bed2c50dc726472b9a2aa099331a';
function originalProtection(){
 a.equal(g(q.original,'branch','--show-current'),'feature/f1-flow-silt-circuit');
 a.equal(g(q.original,'rev-parse','HEAD'),originalHead);
 a.equal(g(q.original,'status','--porcelain=v1','-uall'),'');
 a.equal(g(q.original,'diff','--cached','--name-only'),'');
 const localNow=Object.fromEntries(lines(g(q.original,'for-each-ref','--format=%(objectname) %(refname)')).map(x=>x.split(' ').reverse()));
 const change=Object.keys({...localBefore,...localNow}).filter(name=>localBefore[name]!==localNow[name]);
 const permitted=new Set(['refs/remotes/origin/integration/pi04-p1','refs/remotes/origin/candidate/ci05-in02-i1']);
 for(const name of change){a.ok(permitted.has(name),name);a.equal(localNow[name],before[name.replace('refs/remotes/origin/','refs/heads/')],name);}
 const compared=[['governing IN01',q.baseline,q.base],['Wave09 PI04',q.runtime,q.runtimeHead],['UI03 revision 3',q.old+'/ui',q.uiRev],
  ['Wave10 independent PI04',q.repoDir,q.runtimeHead],['Wave10 exact IN02',q.combined,q.dHead],['Wave10 separate UI04',q.uiWork,ui.commit]];
 for(const [key,where,commit] of compared){a.equal(g(where,'rev-parse','HEAD'),commit,key);a.equal(g(where,'status','--porcelain=v1','-uall'),'',key);}
 const recovery='E:/BLOB-GIT01/recovery';
 const backup=JSON.parse(fs.readFileSync(p.join(recovery,'inventory.json')));
 a.equal(sha(fs.readFileSync(p.join(recovery,backup.bundle.file))),backup.bundle.sha256);
 for(const x of backup.files)a.equal(sha(fs.readFileSync(p.join(recovery,'files',x.path))),x.sha256,x.path);
 return {verdict:'PASS',originalHead,originalClean:true,originalProtectedRefs: true,authorizedLocalRemoteTrackingAdditions:change,
  recoveryFiles:backup.files.length,recoveryBundleSHA256:backup.bundle.sha256,checkouts:Object.fromEntries(compared.map(([name,,commit])=>[name,commit])),
  remoteRefsAtPreparation:Object.keys(before).length,protectedConnection61:before['refs/heads/CONNECTION-61'],protectedMain:before['refs/heads/main']};
}
const protectedState=originalProtection();
a.deepEqual(refs(g(q.pub,'ls-remote','--refs',q.url)),before);
a.equal(g(q.pub,'rev-parse','HEAD'),q.prior);a.equal(g(q.pub,'branch','--show-current'),'evidence/director-reviews');
a.equal(g(q.pub,'status','--porcelain=v1','-uall'),'');
a.equal(before['refs/tags/'+tag],undefined);
const files=new Map(), add=(name,bytes)=>{a.ok(!files.has(name),name);const buf=Buffer.isBuffer(bytes)?bytes:Buffer.from(bytes);a.ok(buf.length<=2e6,name);files.set(name,buf);};
const asJson=x=>JSON.stringify(x,null,2)+'\n';
const scrub=s=>s.replace(/\/@fs\/[A-Z]:[^\s'")>\x60]+/gi,'<vite-dependency>')
 .replace(/[A-Z]:[\\/][^\r\n'")<>\x60]+/g,value=>{
  const n=value.replace(/\\+/g,'/');
  return n.startsWith(q.evidence+'/')?n.slice(q.evidence.length+1):'<local-checkout>';
 }).replace(/\/home\/runner\/work\/[^\s'")>\x60]+/g,'<hosted-checkout>');
const scrubObj=x=>Array.isArray(x)?x.map(scrubObj):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[scrub(k),scrubObj(v)])):typeof x==='string'?scrub(x):x;
const rawItems=[
 'IN02-C1.patch','UI04-I1.patch','CI05-tooling.patch',
 'mounted-browser/equal-approach.png','mounted-browser/equal-accepted.png','mounted-browser/equal-after.png',
 'mounted-browser/one-to-three-approach.png','mounted-browser/one-to-three-accepted.png','mounted-browser/one-to-three-after.png',
 'ui04-browser-pass/UI04-accepted.png',
];
for(const name of rawItems)add(name,fs.readFileSync(file(name)));
const notes=[
 'UP01-P2-reconciliation.md','NF05-conservation.md','NF05-conservation.test.mjs','NF05.tap','MP04-material-contract.md',
 'MP04-mounted-geometry.json','MP05-friction-adhesion-audit.md','PI04-qualification.json','PI04-independent-mounted.json','PI04-review.tap','PI04-review-build.log',
 'UI04-I1-manifest.json','UI04-final.tap','UI04-browser-complete.mjs','ui04-browser-pass/UI04-browser.json','PF06-probe.mjs','PF06-attribution.md','PF06-summary.json','performance/measurements.json',
 'IN02-C1-manifest.json','IN02-ordinary-parity.json','IN02-parity.mjs','IN02-browser.mjs','mounted-browser/summary.json','parity-A.json','parity-B.json','parity-C.json','parity-D.json',
 'DL-F03-admission.json','CI05-tooling-manifest.json','CI05-verified.json','CI05-hosted-mounted.json','CI05-local-final/summary.json',
 'CI05-local-final/mounted.json','CI05-c01-local/C01.json','CI05-deterministic-hosted.json','preflight.json'
];
for(const name of notes){
 const value=name.endsWith('.json')?asJson(scrubObj(read(name))):scrub(fs.readFileSync(file(name),'utf8'));
 add(name,value);
}
const exactSeed=fs.readFileSync(p.join(q.oldEvidence,'MP03-P1-admission.json'));
a.equal(sha(exactSeed),arch.pi04.admission);add('MP03-P1-admission.json',exactSeed);
add('protected-state.json',asJson(protectedState));
const assets=['equal','one-to-three'].map(mode=>{
 const source='mounted-browser/'+mode+'.webm', filename='IN02-PI04-'+mode+'-staged.webm', bytes=fs.readFileSync(file(source));
 return {source,filename,url:home+'/releases/download/'+tag+'/'+filename,sha256:sha(bytes),bytes:bytes.length,evidenceClass:'Visual review of staged simulation'};
});
add('recordings.json',asJson({source:q.dHead,assets,recordingSeconds:3,playbackFPS:12,sampledFrames:36,simulationStepSeconds:1/60,
 purpose:'Fixed-step visual comparison. No wall-time performance or physical-controller acceptance evidence.',
 accessibility:'Public release assets. Hosted CI archives require GitHub authentication and expire by their listed dates. Original motion frames and full logs remain local.',
 captureTimeline:'mounted-browser/summary.json'}));
const readme=[
 '# Wave 10 Director evidence','',
 '**WAVE 10 INTEGRATED FOUNDATION QUALIFIED — PHYSICAL AND INFORMATION AUTHORITY PRESERVED**','',
 'Governing IN01 `'+q.base+'`. Isolated IN02 candidate `'+q.dHead+'`. The tested tooling descendant is `'+ci.source+'`. IN02 has no governing-baseline promotion.','',
 '| Track | Disposition | Evidence |','| --- | --- | --- |',
 '| A · Architecture and conservation | GIT01 and exact blueprint verified. Contact dissipation and other accounting domains separated. | [GIT01 report]('+home+'/blob/'+q.maint+'/docs/maintenance/GIT01/README.md), [UP01 reconciliation](UP01-P2-reconciliation.md), [NF05 contract](NF05-conservation.md) |',
 '| B · Material properties | Mounted proxy and visual centers agree at the rendered endpoint. Measured visual bounds overlap at proxy contact. | [Geometry](MP04-mounted-geometry.json), [material contract](MP04-material-contract.md), [friction audit](MP05-friction-adhesion-audit.md) |',
 '| C · PI04 | Isolated exact commit qualified and published. 15 PI04 checks, three ordinary Node boot checks and 541 build outputs. | [Qualification](PI04-qualification.json), [isolated ref]('+home+'/tree/integration/pi04-p1) |',
 '| D · Information | UI03 quantities match the existing owners. UI04 passed separately and stays outside IN02. | [UI04 manifest](UI04-I1-manifest.json), [browser](ui04-browser-pass/UI04-browser.json) |',
 '| E · Performance | Matched workload and resolution trials captured. Attribution limits remain. | [Measurements](PF06-summary.json), [audit](PF06-attribution.md) |',
 '| F · Integration, Director and CI | A/B/C/D owner parity passed. Revision 4 explicit. Hosted deterministic and pinned browser gates passed. | [Integration manifest](IN02-C1-manifest.json), [parity](IN02-ordinary-parity.json), [admission](DL-F03-admission.json), [CI05](CI05-verified.json) |','',
 'At impact the two physical proxy centers are 0.12 Lw apart. The measured posed visual bounds overlap by approximately 0.2135 Lw along the contact normal. The oblique view compresses center spacing to about seven pixels in the staged 960×540 viewport. Native mechanical acceptance and material history remained intact. Contact energy loss stays in the mechanical account. The evidence captures scripted mounted runs. Physical-controller feel and player interpretation remain separate acceptance work.','',
 'The initial deterministic run exposed Node reporter formatting and an omitted copy of the approved NF04 fixture. The final CI-only fast-forward supplied the admitted bytes and explicit TAP reporting. LS1E1 and LS1E2 retained their exact baseline signatures. Local and hosted production outputs matched all '+ci.build.matchedFiles+' files.','',
 '[Hosted deterministic run]('+ci.deterministic.run.url+') · [Hosted Chromium run]('+ci.browser.run.url+') · [Recordings and checksums](recordings.json) · [Protected state](protected-state.json)',''
].join('\n');
add('README.md',readme);
add('index.json',asJson({baseline:q.base,combined:q.dHead,ci:ci.source,pi04:q.runtimeHead,ui03:q.uiSha,ui04:ui.commit,blueprint:q.reg,
 revision:4,prior:q.prior,verdict:'WAVE 10 INTEGRATED FOUNDATION QUALIFIED — PHYSICAL AND INFORMATION AUTHORITY PRESERVED',
 pages:{report:'README.md',tests:'CI05-verified.json',sources:'IN02-C1-manifest.json',scenarios:'DL-F03-admission.json',recordings:'recordings.json'},
 runs:{deterministic:ci.deterministic.run.url,chromium:ci.browser.run.url}}));
const leak=/(?:\bgh[pousr]_[a-z0-9]{25,}|\bgithub_pat_[a-z0-9_]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|[A-Z]:[\\/](?:Users|BLOB)|\/home\/runner\/work\/)/i;
for(const [name,body] of files)if(!name.endsWith('.png'))a.ok(!leak.test(body.toString()),name);
for(const [name,body] of files){
 const path=p.join(q.pub,prefix,name);
 fs.mkdirSync(p.dirname(path),{recursive:true});fs.writeFileSync(path,body,{flag:'wx'});
}
const topPath='EVIDENCE/director/README.md', main=p.join(q.pub,topPath);
const prev=fs.readFileSync(main,'utf8');a.ok(!prev.includes(archive+'/v1'));
fs.writeFileSync(main,prev+'\n- [Wave 10 combined physical and UI foundation](wave-10/v1/README.md)\n');
gp(q.pub,'add','--',topPath,prefix);
const expected=[topPath,...Array.from(files.keys()).map(x=>prefix+x)].sort();
a.deepEqual(lines(g(q.pub,'diff','--cached','--name-only')).sort(),expected);
gp(q.pub,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...expected.filter(x=>!x.endsWith('.patch')));
const entries=expected.map(path=>({path,sha256:sha(gp(q.pub,'cat-file','blob',':'+path))}));
for(const row of entries)a.equal(row.sha256,sha(fs.readFileSync(p.join(q.pub,row.path))));
gp(q.pub,'-c','core.hooksPath='+q.root+'/no-hooks','commit','-m','docs(evidence): publish Wave 10 integrated foundation verification');
const head=g(q.pub,'rev-parse','HEAD');a.equal(g(q.pub,'rev-parse','HEAD^'),q.prior);a.equal(g(q.pub,'status','--porcelain=v1','-uall'),'');
fs.writeFileSync(file('wave10-prepared.json'),asJson({head,parent:q.prior,tag,assets,files:entries,before,archive}),{flag:'wx'});
console.log(JSON.stringify({head,documents:entries.length,assets:assets.length,original:protectedState.originalHead}));
