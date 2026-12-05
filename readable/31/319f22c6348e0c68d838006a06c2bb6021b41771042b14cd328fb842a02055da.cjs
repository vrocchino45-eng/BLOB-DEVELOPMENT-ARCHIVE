const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),c=require('crypto'),a=require('assert/strict'),cp=require('child_process');
const e=(...n)=>p.join(q.e,...n), read=(...n)=>JSON.parse(fs.readFileSync(e(...n),'utf8').replace(/^\ufeff/,'')), j=x=>JSON.stringify(x,null,2)+'\n';
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const b=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{maxBuffer:96e6,windowsHide:true,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>b(cwd,...args).toString().trimEnd();
const lines=x=>x.split(/\r?\n/).filter(Boolean), refs=(str,sep)=>Object.fromEntries(lines(str).map(x=>x.split(sep).reverse()));
const pre=read('preflight.json'), promotion=read('IN04-P1-promotion.json'), manifest=read('IN05-C1-manifest.json');
const ci=read('CI09-verified.json'), ciBranch=read('CI09-publication.json'), contract=read('Contract-registration.json');
const visual=read('MP09-qualification.json'), performanceReport=read('PF10-qualification.json'), media=read('recordings-local.json');
const journeyDir=fs.existsSync(e('foundation-journey-retry','summary.json'))?'foundation-journey-retry':'foundation-journey';
const journey=read(journeyDir,'summary.json'), gate=read('foundation-gate.json');
for(const x of [pre,promotion,manifest,ci])a.equal(x.verdict,'PASS');
a.equal(manifest.base,q.base);a.equal(manifest.candidate,ci.candidate);
a.equal(ci.source,ciBranch.commit);a.equal(media.assets.length,3);a.equal(gate.pass,10);
a.equal(visual.verdict,'DIAGNOSTIC_ONLY');a.equal(performanceReport.verdict,'INCONCLUSIVE');
const remote=refs(git(q.g,'ls-remote','--refs',q.url),'\t');
a.deepEqual(remote,ciBranch.expected);a.equal(remote['refs/heads/integration/in04-p1'],q.base);
a.equal(git(q.v,'rev-parse','HEAD'),q.ev);
const original=git(process.cwd(),'rev-parse','--show-toplevel');
function checkOriginal(){
 a.equal(git(original,'rev-parse','HEAD'),pre.original.head);
 a.equal(git(original,'status','--porcelain=v1','-uall'),'');
 a.equal(sha(fs.readFileSync(p.join(original,'.git','index'))),pre.original.index);
 const current=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ');
 const allowed={'refs/remotes/origin/integration/in04-p1':q.base,'refs/remotes/origin/candidate/ci09-in05-c1':ciBranch.commit};
 for(const key of Object.keys({...pre.local,...current}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&pre.local[k]!==current[k])){
  a.equal(current[key],allowed[key],key);a.ok(Object.hasOwn(allowed,key),key);
 }
}
checkOriginal();
const recovery='E:/BLOB-GIT01/recovery', inv=JSON.parse(fs.readFileSync(p.join(recovery,'inventory.json')));
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(recovery,'files',row.path))),row.sha256,row.path);
a.equal(sha(fs.readFileSync(p.join(recovery,inv.bundle.file))),inv.bundle.sha256);
const byTrack=Object.fromEntries(contract.commits.map(x=>[x.track,x.test??x.doc]));
const checkoutHeads=[];
const checkouts=[...read('Isolation-manifest.json'),{worktree:'in05',source:manifest.candidate},{worktree:'ci09',source:ciBranch.commit},{worktree:'revision3',source:'133c979aa0fd420eeede40d51df55c7bda668663'}];
for(const {worktree,source} of checkouts){
 const head=worktree==='flow'?manifest.candidate:byTrack[worktree]??source, where=p.join(q.root,worktree);
 a.equal(git(where,'rev-parse','HEAD'),head,worktree);
 if(worktree!=='publication')a.equal(git(where,'status','--porcelain=v1','-uall'),'',worktree);
 checkoutHeads.push({worktree,head});
}
const archives=[...pre.archive,...Object.values(ci.hosted).flatMap(x=>x.artifacts.map(y=>({group:x.archive,...y})))];
a.equal(archives.length,10);
for(const x of archives){
 const data=fs.readFileSync(e('hosted-archive',x.group,x.filename));a.equal(sha(data),x.sha256);a.equal(data.length,x.bytes);
}
const version='EVIDENCE/director/wave-14/v1/', tag='director-wave-14-evidence-v1', baseUrl='https://github.com/'+q.repo;
const assets=media.assets.map(asset=>{
 const data=fs.readFileSync(e(asset.source));a.equal(sha(data),asset.sha256);a.equal(data.length,asset.bytes);
 a.ok(asset.durationSeconds>=60&&asset.durationSeconds<=120);
 return {...asset,url:baseUrl+'/releases/download/'+tag+'/'+asset.filename};
});
const payload=new Map();
function add(name,content){
 a.ok(!payload.has(name),name);const data=Buffer.isBuffer(content)?content:Buffer.from(content);
 a.ok(data.length<3e6,name);payload.set(name,data);
}
const redact=s=>s.replace(/\/@fs\/[A-Z]:[^\s'")>]+/gi,'<vite-dependency>')
 .replace(/(?<![a-z])[A-Z]:[\\/](?![\\/])[^\r\n'")<>\x60]+/gi,'<local-checkout>')
 .replace(/\/home\/runner\/work\/[^\s'")>\x60]+/gi,'<hosted-checkout>');
function clean(value){
 if(Array.isArray(value))return value.map(clean);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[redact(k),clean(v)]));
 return typeof value==='string'?redact(value):value;
}

const reports=[ 'Pass-register.md',
 'IN04-P1-promotion.json','Isolation-manifest.json','Contract-registration.json','FL-I01-manifest.json','FL-I01-final.tap',
 'FL-I01-IN05.tap','FL-I01-IN05-measurements.json','PI07-N01.md','PI07-N01.tap','pi07-sliding-reference.mjs',
 'pi07-sliding-reference.test.mjs','PI08-N01.md','FL-I01.md','FL-N03.md','FL-N03.tap','fl-n03-reference.test.mjs',
 'MP09-report.md','MP09-qualification.json','MP09-browser.mjs','MP09-pixels.json','mp09/summary.json',
 'PF10-report.md','PF10-timings.json','PF10-qualification.json','PF10-stage-hooks.mjs',
 'IN05-C1-manifest.json','CI09-tooling-manifest.json','CI09-hosted-verified.json','CI09-verified.json',
 'CI09-hosted-impact.json','CI09-hosted-legacy.json','CI09-hosted-shelf.json','CI09-local/summary.json','CI09-local-UI04.tap',
 'IN05-production.log','foundation-journey.mjs','foundation-journey/summary.json','foundation-gate.tap','foundation-gate.json',
 'ordinary-in04/summary.json','ordinary-in05/summary.json','CI09-C01-local/summary.json','CI09-C01-local/browser.log',
 ci.c01.windowsDirectory+'/C01.json'
];
if(journeyDir!=='foundation-journey')reports.push(journeyDir+'.mjs',journeyDir+'/summary.json');
if(ci.c01.windowsDirectory!=='CI09-C01-local')reports.push(ci.c01.windowsDirectory+'/summary.json',ci.c01.windowsDirectory+'/browser.log');
for(const name of reports){
 const data=name.endsWith('.json')?j(clean(read(name))):redact(fs.readFileSync(e(name),'utf8')).replace(/^\ufeff/,'').replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'').trimEnd()+'\n';
 add(version+name,data);
}
for(const name of ['IN05-C1.patch','CI09-tooling.patch'])add(version+name,fs.readFileSync(e(name)));
for(const row of contract.commits.find(x=>x.track==='architecture').files){
 const data=fs.readFileSync(e('architecture',p.basename(row.path)));a.equal(sha(data),row.sha256);add(row.path,data);
}
for(const {files} of visual.cases)for(const row of files){
 const data=fs.readFileSync(e('mp09',row.name));a.equal(sha(data),row.sha256);add(version+'mp09/'+row.name,data);
}
for(const folder of new Set(['foundation-journey',journeyDir]))for(const row of read(folder,'summary.json').images??[])
 add(version+folder+'/'+row.file,fs.readFileSync(e(folder,row.file)));
for(const file of ['ordinary-in04/disabled-approach.png','ordinary-in05/disabled-approach.png','CI09-hosted-shelf.png'])
 add(version+file,fs.readFileSync(e(file)));
add(version+'recordings.json',j({assets,policy:media.policy,retention:'Three public evidence release assets. Actions artifact access can expire or require GitHub sign-in.'}));
add(version+'hosted-archive-manifest.json',j({archives,count:archives.length,policy:'The complete ZIP files are preserved by checksum in the external archive.'}));
add(version+'protected-state.json',j({verdict:'PASS',source:q.base,originalHead:pre.original.head,indexIdentical:true,
 originalClean:true,main:pre.protected.main,connection61:pre.protected.connection61,protectedRefsIdentical:true,
 recoveryFiles:inv.files.length,priorEvidenceFiles:pre.priorEvidenceFiles,verifiedWorktreeHeads:checkoutHeads}));
const verdict='WAVE 14 PARTIAL QUALIFICATION — ISOLATED MATERIAL PATHWAY QUALIFIED, CONTACT ARCHITECTURE ADVANCED';
const index={verdict,governing:q.base,previous:q.before,isolatedCandidate:manifest.candidate,tooling:ciBranch.commit,
 scenarioRevision:7,fingerprint:ciBranch.scenario.fingerprint,priorEvidence:q.ev,regression:'CI09-verified.json',
 manifest:'IN05-C1-manifest.json',patch:'IN05-C1.patch',publishedArchitectureStatus:'PARTIAL_SOURCE',recordings:'recordings.json',protected:'protected-state.json'};
add(version+'index.json',j(index));
const arch=name=>'../../../../docs/architecture/BLOB_'+name+'_Blueprint_v1.md';
const text=[
 '# Wave 14 Director evidence','', '**'+verdict+'**','',
 'Governing IN04 '+q.base+'. Isolated IN05 '+manifest.candidate+'. CI09 tooling '+ciBranch.commit+'. Director scenario revision 7 was preserved.','',
 '| Pass | Disposition | Evidence |','| --- | --- | --- |',
 '| IN04-P1 | Qualified exact promotion. Reconstructed five-file tree and verified URL activation paths absent. Original Windows timeout and successful retry retained. | [Promotion](IN04-P1-promotion.json) |',
 '| PI07-N01 | Contract-only. Seven analytical checks passed. Native free-grain normal-load ownership is missing, so PI07-I1 was held. | [Contract](PI07-N01.md) · [Tests](PI07-N01.tap) |',
 '| PI08-N01 | Contract-only. Authored adhesion and Silt custody are mapped. General attachment awaits separate load and persistence contracts. | [Contract](PI08-N01.md) |',
 '| FL-I01 | Qualified in isolation and in IN05. Twelve checks and exact standalone/integration numerical equality. Production output remained identical. | [Contract](FL-I01.md) · [Measurements](FL-I01-IN05-measurements.json) |',
 '| FL-N03 | Contract-only. Seven analytical cases under declared linear passive and polyphase assumptions. | [Contract](FL-N03.md) · [Tests](FL-N03.tap) |',
 '| MP09 | Diagnostic-only. Matched owner state and accepted-only identity cue. Permanent art and human recognition remain open. | [Comparisons](MP09-report.md) |',
 '| LP / LE | Partial registration. Complete catalogs, proposed laws, fixture definitions and implementation sequences await the consolidated sources. | [LP]('+arch('Player_Learning_Progression_and_Autonomy')+') · [LE]('+arch('Living_Systems_and_Ecology')+') |',
 '| PF10 | Inconclusive attribution. The prior stop occurred in application readiness after browser launch and before assertions. | [Timings](PF10-report.md) |',
 '| IN05 / CI09 | Windows and Linux gates passed. 389 categorized, nine supplemental, 45 UI04, 18 C01 and 12 FL-I01 checks. All 541 build outputs matched. Promotion awaits Director review. | [Manifest](IN05-C1-manifest.json) · [Patch](IN05-C1.patch) · [CI09](CI09-verified.json) |',
 '',
 'Foundation evidence includes '+(journey.movement?.pass?'90 simulated seconds of native movement':'a partial movement witness')+' and '+(journey.journey?.pass?'prepared Surface → Scar → Hub handoffs':'a partial prepared journey')+'. Ten independent Silt gate test runs passed with prepared conditions. Player learning, unassisted gate repetition, controller feel and listening comfort remain open. [Journey]('+journeyDir+'/summary.json) · [Gate tests](foundation-gate.json).','',
 'The numerical Flow model uses synthetic materials and its own settlement budgets. It grants no Core energy owner, mechanical attachment or production feature. [Pass register](Pass-register.md) · [Recordings](recordings.json) · [Hosted archive inventory](hosted-archive-manifest.json) · [Protected state](protected-state.json).',''
].join('\n');
add(version+'README.md',text);
const top='EVIDENCE/director/README.md', originalText=b(q.v,'cat-file','blob','HEAD:'+top).toString();
a.ok(!originalText.includes('wave-14/v1'));
add(top,originalText.trimEnd()+'\n\n- [Wave 14 elementary connection foundations](wave-14/v1/README.md)\n');

const sensitive=/\bgh[pousr]_[a-z0-9]{25,}|\bgithub_pat_[a-z0-9_]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|[A-Z]:[\\/](?:Users|BLOB)|\/home\/runner\/work\//i;
for(const [file,data] of payload)if(!file.endsWith('.png'))a.ok(!sensitive.test(data.toString()),file);
const paths=[...payload.keys()].sort(), current=lines(git(q.v,'status','--porcelain=v1','-uall'));
if(current.length){
 a.deepEqual(current.map(row=>row.slice(3)).sort(),paths);
 for(const path of paths)a.equal(sha(fs.readFileSync(p.join(q.v,path))),sha(payload.get(path)),path);
}
for(const [file,data] of payload){
 const destination=p.join(q.v,file);
 if(!current.length){fs.mkdirSync(p.dirname(destination),{recursive:true});fs.writeFileSync(destination,data,file===top?{}:{flag:'wx'});}
 if(!file.endsWith('.md'))continue;
 for(const match of data.toString().matchAll(/\]\(([^()\s]+)\)/g)){
  const link=match[1].split('#')[0];
  if(!link||link.includes('://'))continue;
  const target=p.posix.normalize(p.posix.join(p.posix.dirname(file),link));
  a.ok(payload.has(target)||fs.existsSync(p.join(q.v,target)),file+' -> '+link);
 }
}
git(q.v,'add','--',...paths);
a.deepEqual(lines(git(q.v,'diff','--cached','--name-only')).sort(),paths);
try{git(q.v,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...paths.filter(x=>!x.endsWith('.patch')));}
catch(err){console.error(err.stdout?.toString());throw err;}
const files=paths.map(path=>({path,sha256:sha(b(q.v,'cat-file','blob',':'+path))}));
for(const row of files)a.equal(sha(fs.readFileSync(p.join(q.v,row.path))),row.sha256,row.path);
git(q.v,'commit','-m','docs(evidence): record Wave 14 material pathway and contact architecture');
const head=git(q.v,'rev-parse','HEAD');
a.equal(git(q.v,'rev-parse','HEAD^'),q.ev);a.equal(git(q.v,'status','--porcelain=v1','-uall'),'');
fs.writeFileSync(e('wave14-prepared.json'),j({head,parent:q.ev,tag,assets,files,before:ciBranch.expected,archive:'wave-14',verdict}),{flag:'wx'});
console.log(JSON.stringify({head,files:files.length,assets:assets.length,verdict}));
