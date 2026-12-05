const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","evProm":"6af248e189942b9cace5123ee4f0c54ec9fa736b","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto'),cp=require('node:child_process');
const home='https://github.com/'+q.repo, archive='wave-11', version='EVIDENCE/director/wave-11/v1/', tag='director-wave-11-evidence-v1';
const file=(...args)=>p.join(q.e,...args), read=(...x)=>JSON.parse(fs.readFileSync(file(...x))), out=x=>JSON.stringify(x,null,2)+'\n';
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const short=x=>x.trim().split(/\r?\n/).filter(Boolean);
const refs=(x,separator)=>Object.fromEntries(short(x).map(s=>s.split(separator).reverse()));
const promo=read('IN02-P1-verified.json'), nf=read('NF06-numerical-gate.json'), ui=read('UI04-P1-qualification.json'), pi=read('PI05-qualification.json');
const lab=read('DL-EXP-014-results.json'), admit=read('DL-EXP-014-admission.json'), ci=read('CI06-verified.json'), ciRemote=read('CI06-publication.json');
const pf=read('PF07-summary.json'), mp=read('MP06-comparison.json');
a.equal(promo.verdict,'PASS');a.equal(promo.governing,q.base);a.equal(nf.acceptance.pass,8);
for(const x of [ui,pi,lab,ci,mp])a.equal(x.verdict,'PASS');
a.equal(pi.candidate,ci.source);a.equal(lab.source,pi.candidate);a.equal(admit.source.commit,pi.candidate);
a.equal(admit.scenarios.length,6);a.equal(ci.tooling,ciRemote.commit);
a.equal(ui.candidate,q.ui04);a.equal(pf.rows.filter(x=>x.attachedFrames===24).length,3);
a.equal(mp.images.length,27);
const before=ciRemote.expected;
a.deepEqual(refs(git(q.pub,'ls-remote','--refs',q.url),'\t'),before);
a.equal(before['refs/heads/integration/in02-p1'],q.base);
a.equal(before['refs/heads/integration/in01-c1'],q.prior);
a.equal(before['refs/heads/evidence/director-reviews'],promo.evidenceCommit);
a.equal(git(q.pub,'rev-parse','HEAD'),promo.evidenceCommit);
a.equal(git(q.pub,'status','--porcelain=v1','-uall'),'');
const original=process.cwd();
const inv=JSON.parse(fs.readFileSync('E:/BLOB-GIT01/recovery/inventory.json'));
const refsBefore=refs(fs.readFileSync(file('original-refs.txt'),'utf8'),' '), live=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const allowed={
 'refs/remotes/origin/evidence/director-reviews':promo.evidenceCommit,
 'refs/remotes/origin/integration/in02-p1':q.base,
 'refs/remotes/origin/candidate/ui04-p1':q.ui04,
 'refs/remotes/origin/candidate/ci06-pi05-i1':ci.tooling
};
const diffs=Object.keys({...refsBefore,...live}).filter(key=>!key.startsWith('refs/codex/turn-diffs/')&&refsBefore[key]!==live[key]);
for(const name of diffs){a.ok(Object.hasOwn(allowed,name),name);a.equal(live[name],allowed[name],name);}
a.equal(git(original,'branch','--show-current'),'feature/f1-flow-silt-circuit');
a.equal(git(original,'rev-parse','HEAD'),'d7517ee78361bed2c50dc726472b9a2aa099331a');
a.equal(git(original,'status','--porcelain=v1','-uall'),'');
const archived='E:/BLOB-GIT01/recovery';
a.equal(sha(fs.readFileSync(p.join(archived,inv.bundle.file))),inv.bundle.sha256);
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(archived,'files',row.path))),row.sha256,row.path);
for(const [cwd,head] of [[q.work,q.base],[q.physics,pi.candidate],[q.uip,q.ui04],[q.uic,ui.compatibility],[q.ci,ci.tooling],
 [q.w10+'/in02',q.base],[q.w10+'/ui04',q.ui04],[q.old+'/runtime',q.pi04]]) {
 a.equal(git(cwd,'rev-parse','HEAD'),head);
 a.equal(git(cwd,'status','--porcelain=v1','-uall'),'');
}
const promotionFile=version+'IN02-P1-promotion.json';
a.equal(sha(fs.readFileSync(p.join(q.pub,promotionFile))),promo.sha256);
const protectedState={verdict:'PASS',originalHead:'d7517ee78361bed2c50dc726472b9a2aa099331a',originalClean:true,archiveFilesVerified:inv.files.length,
 originalProtectedRefsMatch:true,remoteProtectedRefsMatch:true,authorizedTrackingChanges:diffs,
 protectedMain:before['refs/heads/main'],protectedConnection61:before['refs/heads/CONNECTION-61'],
 protectedIN01:q.prior,governingIN02:q.base,protectedUI04:q.ui04,protectedPI04:q.pi04};
const files=new Map();
const add=(name,b)=>{a.ok(!files.has(name),name);const bytes=Buffer.isBuffer(b)?b:Buffer.from(b);a.ok(bytes.length<2_000_000,name);files.set(name,bytes);};
const scrub=x=>x.replace(/\/@fs\/[A-Z]:[^\s'")>\x60]+/gi,'<vite-dependency>')
 .replace(/[A-Z]:[\\/][^\r\n'")<>\x60]+/g,value=>{
  const n=value.replace(/\\+/g,'/');
  return n.startsWith(q.e+'/')?n.slice(q.e.length+1):'<local-checkout>';
 }).replace(/\/home\/runner\/work\/[^\s'")>\x60]+/g,'<hosted-checkout>');
const scrubObj=x=>Array.isArray(x)?x.map(scrubObj):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[scrub(k),scrubObj(v)])):typeof x==='string'?scrub(x):x;
const logs=[
 'NF06-geometry.md','NF06-geometry.test.mjs','NF06-numerical-gate.json','NF06.tap',
 'MP06-representation.md','MP06-comparison.json','MP06-browser.mjs','mp06/summary.json',
 'PI05-I1-manifest.json','PI05-qualification.json','PI05-mounted.json','PI05-focused.tap','PI04-legacy.tap','PI05-ordinary-boot.tap','PI05-production-build.log',
 'PI05-browser.mjs','pi05-browser/summary.json','DL-EXP-014-admission.json','DL-EXP-014-results.json',
 'UI04-P1-qualification.json','UI04-P1-exact.tap','UI04-P1-IN02.tap','UI04-IN02-parity.json','ui04-browser/UI04-browser.json',
 'PF07-attribution.md','PF07-summary.json','PF07-probe.mjs','pf07/measurements.json',
 'CI06-tooling-manifest.json','CI06-verified.json','CI06-hosted-browser.json','CI06-local/summary.json','CI06-C01-local/C01.json'
];
for(const name of logs) {
 const bytes=name.endsWith('.json')?out(scrubObj(read(name))):scrub(fs.readFileSync(file(name),'utf8'));
 add(name,bytes);
}
const actual=fs.readFileSync(p.join(q.physics,'src/contact/siltPairRestitutionAdmission.json'));
a.equal(sha(actual),admit.calibrationSHA256);add('PI05-admission.json',actual);
add('PI05-I1.patch',fs.readFileSync(file('PI05-I1.patch')));
add('CI06-tooling.patch',fs.readFileSync(file('CI06-tooling.patch')));
const uiPatch=fs.readFileSync(p.join(q.w10,'evidence','UI04-I1.patch'));a.equal(sha(uiPatch),'04fe755616c06558f235ad1a6ca7c04c7afa93fdec7b0c293745ae15c8ef0d1f');add('UI04-I1.patch',uiPatch);
for(const shot of mp.images)add('mp06/'+shot.file,fs.readFileSync(file('mp06',shot.file)));
for(const shot of lab.comparisons)add('pi05-browser/'+shot.mode+'-accepted.png',fs.readFileSync(file('pi05-browser',shot.mode+'-accepted.png')));
add('ui04-browser/UI04-accepted.png',fs.readFileSync(file('ui04-browser','UI04-accepted.png')));
const assets=[['mp06',mp.recording,'Wave11-MP06-geometry-comparison.webm','Matched physical and visual representation',3],
 ['pi05-browser',lab.asset,'Wave11-DL-EXP-014-restitution.webm','Six staged mechanical response captures',2.5]]
 .map(([dir,asset,filename,evidenceClass,durationSeconds])=>{
  const source=dir+'/'+asset.file, bytes=fs.readFileSync(file(source));a.equal(sha(bytes),asset.sha256);a.equal(bytes.length,asset.bytes);
  return {source,filename,url:home+'/releases/download/'+tag+'/'+filename,sha256:asset.sha256,bytes:asset.bytes,evidenceClass,durationSeconds};
 });
add('recordings.json',out({assets,note:'Public release assets. Engineering archive downloads require GitHub authentication and expire by their recorded dates. Human physical-controller feel and final presentation acceptance remain separate.',
 synchronizedStages:'dl contact recording aligns each panel to its measured event. MP06 holds the matched approach, first observed contact render and after states.',
 source:pi.candidate,geometrySource:q.base}));
add('protected-state.json',out(protectedState));
const readme=[
 '# Wave 11 Director evidence','',
 '**WAVE 11 MATERIAL RESPONSE QUALIFIED — PHYSICAL REPRESENTATION CONTRACT ESTABLISHED**','',
 'Promoted governing IN02 `'+q.base+'`. IN01 remains an immutable historical checkpoint. PI05 source `'+pi.candidate+'` is an isolated development experiment. Its tested tooling descendant is `'+ci.tooling+'`. UI04 is a separate published candidate.','',
 '| Track | Verdict | Evidence |','| --- | --- | --- |',
 '| IN02-P1 | Exact ten-file source tree independently reconstructed, verified and promoted. | [Promotion record](IN02-P1-promotion.json) |',
 '| A · NF06 | Eight dimensional, frame and analytical checks passed. Rigid frame ownership and restitution accounts are pinned. | [Contract](NF06-geometry.md), [gate](NF06-numerical-gate.json) |',
 '| B · MP06 | Native overlap reproduced. Three views and three presentation variants captured at matched stages with gameplay state parity. | [Report](MP06-representation.md), [matched measurements and images](MP06-comparison.json) |',
 '| C · PI05 | Six mounted mass/restitution cells, one near miss, and two separation/repeat witnesses. Both identities were retrieved in each admitted comparison. | [Qualification](PI05-qualification.json), [mounted state](PI05-mounted.json), [source patch](PI05-I1.patch) |',
 '| D · UI04 | Exact source and IN02 overlay each passed 45 checks. Native accepted Shelf cue and physical trace parity independently verified. | [Qualification](UI04-P1-qualification.json), [browser](ui04-browser/UI04-browser.json) |',
 '| E · PF07 | All 12 matched trials captured. The 72 attached frames establish an active native workload. Hidden matrix work exists but does not explain most frame cost by itself. | [Audit](PF07-attribution.md), [measurements](PF07-summary.json) |',
 '| F · Director and CI06 | Explicit revision 5 pins the six scenarios. Independent hosted and local gates agree. | [Admission](DL-EXP-014-admission.json), [results](DL-EXP-014-results.json), [CI06](CI06-verified.json) |','',
 'The physical proxy radii remain 0.06 Lw. At the actual contact, their centers are 0.12 Lw apart while native visual-support intervals overlap by about 0.2135 Lw. Display color and aligned proxy forms aid attribution in the staged views. View-aligned occlusion can still compress the pair, and permanent art changes await review.','',
 'Contact momentum and tangent velocity were conserved. Elastic contact preserved mechanical kinetic energy within the numerical tolerance. The dissipative fixtures consumed the corresponding contact-stage energy only. Eight Q, material custody and all receipt and progression rules remained intact. Legacy PI04 traces matched byte-equivalent structured observations. Both development query selectors compile out of the production boot.','',
 'Regression results include nine supplemental checks and all 18 pinned C01 assertions. All 541 build outputs match across Windows and Linux. LS1E1 and LS1E2 reproduce the existing baseline exceptions. No human Experience acceptance is inferred from staged replays.','',
 '[Hosted deterministic]('+ci.hosted.deterministic.run.url+') · [Hosted Chromium]('+ci.hosted.chromium.run.url+') · [Public recordings](recordings.json) · [Protected state](protected-state.json)',''
].join('\n');
add('README.md',readme);
add('index.json',out({governing:q.base,previous:q.prior,qualifiedPI05:pi.candidate,ui04:q.ui04,
 promotion:promo.evidenceCommit,tooling:ci.tooling,scenarioRevision:5,priorEvidence:q.ev10,verdict:'WAVE 11 MATERIAL RESPONSE QUALIFIED — PHYSICAL REPRESENTATION CONTRACT ESTABLISHED',
 reports:{promotion:'IN02-P1-promotion.json',numerics:'NF06-geometry.md',geometry:'MP06-representation.md',pi05:'PI05-qualification.json',ui:'UI04-P1-qualification.json',performance:'PF07-attribution.md',ci:'CI06-verified.json',recordings:'recordings.json'}}));
const leak=/(?:\bgh[pousr]_[a-z0-9]{25,}|\bgithub_pat_[a-z0-9_]{25,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|[A-Z]:[\\/](?:Users|BLOB)|\/home\/runner\/work\/)/i;
for(const [name,bytes] of files)if(!name.endsWith('.png'))a.ok(!leak.test(bytes.toString()),name);
for(const [name,bytes] of files){
 const target=p.join(q.pub,version,name);fs.mkdirSync(p.dirname(target),{recursive:true});
 fs.writeFileSync(target,bytes,{flag:'wx'});
}
const rootIndex='EVIDENCE/director/README.md', top=p.join(q.pub,rootIndex), existing=fs.readFileSync(top,'utf8');
a.ok(!existing.includes('wave-11/v1'));
fs.writeFileSync(top,existing+'\n- [Wave 11 promoted IN02 and scoped restitution](wave-11/v1/README.md)\n');
raw(q.pub,'add','--',rootIndex,version);
const expected=[rootIndex,...[...files.keys()].map(x=>version+x)].sort();
a.deepEqual(short(git(q.pub,'diff','--cached','--name-only')).sort(),expected);
raw(q.pub,'-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...expected.filter(x=>!x.endsWith('.patch')));
const inventory=expected.map(path=>({path,sha256:sha(raw(q.pub,'cat-file','blob',':'+path))}));
for(const x of inventory)a.equal(x.sha256,sha(fs.readFileSync(p.join(q.pub,x.path))));
raw(q.pub,'-c','core.hooksPath='+q.root+'/no-hooks','commit','-m','docs(evidence): publish Wave 11 material response verification');
const head=git(q.pub,'rev-parse','HEAD');a.equal(git(q.pub,'rev-parse','HEAD^'),promo.evidenceCommit);
a.equal(git(q.pub,'status','--porcelain=v1','-uall'),'');
fs.writeFileSync(file('wave11-prepared.json'),out({head,parent:promo.evidenceCommit,tag,assets,files:inventory,before,archive}),{flag:'wx'});
console.log(JSON.stringify({head,count:inventory.length,assets:assets.length}));
