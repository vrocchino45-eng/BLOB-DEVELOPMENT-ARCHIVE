const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/evidence","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/sources","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","w11":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/publication","pi":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/pi06","baseDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in03","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in04","ciDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/ci08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","ten":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"310b827c5a2f446beb33c60545bdf17a9b6e204d","prior":"18491dcdd608d5e06868a7da573de106ba25647d","ci":"cb4b746f4e677e8bc104b9bdd42eb8de4029980f","ev":"1448ede43b5d650b2c7e2829970d0ef1548a291d","ev11":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","work":"C:/Users/vrocc_000/.codex/attachments/1ae28b97-961f-40fb-8eea-24d88b4069d2/Pasted text.txt"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.e,...n), j=(...n)=>JSON.parse(fs.readFileSync(p.join(...n)));
const sha=x=>c.createHash('sha256').update(x).digest('hex'), json=x=>JSON.stringify(x,null,2)+'\n';
const buf=(cwd,args,env={})=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{env:{...process.env,...env},windowsHide:true,maxBuffer:128e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>buf(cwd,args).toString().trimEnd();
const lines=x=>x.trim().split(/\r?\n/).filter(Boolean), ref=(x,d)=>Object.fromEntries(lines(x).map(r=>r.split(d).reverse()));
const put=(name,value)=>fs.writeFileSync(e(name),json(value),{flag:'wx'});
const orig=process.cwd(), index=p.join(orig,'.git','index'), prior=j(q.pe,'protected-after-publication.json');
a.equal(g(orig,'branch','--show-current'),'feature/f1-flow-silt-circuit');
a.equal(g(orig,'rev-parse','HEAD'),prior.originalHead);a.equal(g(orig,'status','--porcelain=v1','-uall'),'');
const pre12=j(q.pe,'preflight.json'), originalIndex=sha(fs.readFileSync(index));a.equal(originalIndex,pre12.originalIndexSHA256);
const local=ref(g(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const before=ref(g(orig,'ls-remote','--refs',q.url),'\t');
const wave12=j(q.pe,'wave12-prepared.json'), wave11=j(q.w11,'evidence','wave11-prepared.json');
a.equal(wave12.head,q.ev);a.equal(wave11.head,q.ev11);
a.deepEqual(before,{...wave12.before,'refs/heads/evidence/director-reviews':q.ev,['refs/tags/'+wave12.tag]:q.ev});
a.equal(before['refs/heads/integration/in02-p1'],q.prior);
a.equal(before['refs/heads/candidate/ci07-in03-c1'],q.ci);
a.equal(before['refs/heads/main'],prior.main);a.equal(before['refs/heads/CONNECTION-61'],prior.connection61);
const rec='E:/BLOB-GIT01/recovery', inv=j(rec,'inventory.json');a.equal(inv.files.length,91);
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(rec,'files',row.path))),row.sha256,row.path);
a.equal(sha(fs.readFileSync(p.join(rec,inv.bundle.file))),inv.bundle.sha256);
g(q.root,'clone','--quiet','--shared','--no-checkout','--no-tags',q.prev+'/ci07',q.git);
g(q.git,'config','core.autocrlf','false');g(q.git,'config','core.longpaths','true');g(q.git,'config','core.hooksPath',q.root+'/no-hooks');
g(q.git,'remote','set-url','origin',q.url);
g(q.git,'fetch','--no-tags',q.url,
 'refs/heads/candidate/ci07-in03-c1:refs/archive/ci07','refs/heads/evidence/director-reviews:refs/archive/wave12',
 'refs/heads/integration/in02-p1:refs/archive/in02','refs/heads/maintenance/git01-reconciliation:refs/archive/maintenance');
const cat=(head,path)=>buf(q.git,['cat-file','blob',head+':'+path]);
a.equal(g(q.git,'rev-parse','refs/archive/ci07'),q.ci);a.equal(g(q.git,'rev-parse','refs/archive/wave12'),q.ev);
for(const [head,rows] of [[q.ev,wave12.files],[q.ev11,wave11.files]])for(const row of rows)a.equal(sha(cat(head,row.path)),row.sha256,row.path);
const tree='EVIDENCE/director/wave-12/v1/';
const cite=(name)=>JSON.parse(cat(q.ev,tree+name));
const manifest=cite('IN03-C1-manifest.json'), tooling=cite('CI07-tooling-manifest.json'), ci=cite('CI07-verified.json');
a.equal(manifest.base,q.prior);a.equal(manifest.candidate,q.base);a.equal(manifest.files.length,9);
a.equal(tooling.source,q.base);a.equal(tooling.commit,q.ci);a.equal(ci.source,q.base);a.equal(ci.tooling,q.ci);
a.equal(ci.verdict,'PASS');a.equal(ci.build.matchingFiles,541);a.equal(ci.supplemental,9);
a.equal(Object.values(ci.counts).reduce((x,y)=>x+y,0),363);
for(const x of [ci.pinnedC01.local,ci.pinnedC01.hosted]){
 a.equal(x.assertions,18);a.equal(x.timeoutSeconds,240);a.equal(x.chromiumRevision,'1234');a.equal(x.playwright,'1.62.1');
}
a.deepEqual(g(q.git,'rev-list','--parents','-n','1',q.base).split(' '),[q.base,manifest.pi05,manifest.ui04]);g(q.git,'merge-base','--is-ancestor',q.prior,q.base);
for(const [parent,head,m] of [[q.prior,q.base,manifest],[q.base,q.ci,tooling]]){
 a.deepEqual(lines(g(q.git,'diff','--name-only',parent,head)).sort(),m.files.map(x=>x.path).sort());
 for(const x of m.files)a.equal(sha(cat(head,x.path)),x.sha256,x.path);
}
const patch=cat(q.ev,tree+'IN03-C1.patch');a.equal(sha(patch),manifest.patchSHA256);
const patchPath=e('IN03-C1-verified.patch');fs.writeFileSync(patchPath,patch,{flag:'wx'});
const env={GIT_INDEX_FILE:p.join(q.root,'tmp','wave13-in03-reconstruction.index')};
buf(q.git,['read-tree',q.prior],env);
buf(q.git,['-c','core.whitespace=cr-at-eol','apply','--cached','--check',patchPath],env);
buf(q.git,['-c','core.whitespace=cr-at-eol','apply','--cached',patchPath],env);
const treeId=buf(q.git,['write-tree'],env).toString().trim();
a.equal(treeId,manifest.tree);a.equal(treeId,g(q.git,'rev-parse',q.base+'^{tree}'));
for(const x of ['src','public','index.html','package.json','package-lock.json'])
 a.equal(g(q.git,'rev-parse',q.base+':'+x),g(q.git,'rev-parse',q.ci+':'+x),x);
a.equal(g(q.git,'rev-parse',q.ci+'^'),tooling.runnerAncestor);
a.equal(g(q.git,'diff','--name-only',tooling.runnerAncestor,q.ci),'scripts/verifyCI07Shelf.mjs');
const oldScript=cat(tooling.runnerAncestor,'scripts/verifyCI07Shelf.mjs').toString(), newScript=cat(q.ci,'scripts/verifyCI07Shelf.mjs').toString();
for(const check of [
 'assert.equal(active.model.actualRecipient,active.owner.receiverId)',
 'assert.equal(active.model.current01,active.owner.acceptedCurrent01)',
 'assert.equal(active.model.pressure01,active.owner.pressure01)',
 'assert.equal(variations.interrupted,\'\')','assert.equal(variations.labelsOff,\'\')']){
 a.ok(oldScript.includes(check),check);a.ok(newScript.includes(check),check);
}
a.ok(oldScript.includes('await page.waitForFunction(()=>window.__UI04_RUNTIME__.frameState.coreFlow?.result?.acceptedCurrent01>0'));
a.ok(newScript.includes('if(!(f.coreFlow?.result?.acceptedCurrent01>0))'));
a.ok(newScript.includes('assert.match(active.text,/current accepted|current limited/i)'));
const timeout=["2026-11-26T06:38:26.6014207Z {\"verdict\":\"PASS\",\"assertions\":18,\"version\":\"151.0.7922.34\",\"observed\":\"ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)\"}","2026-11-26T06:38:32.9982201Z e0-equal contact 1 2","2026-11-26T06:40:22.0854453Z page.waitForFunction: Timeout 60000ms exceeded.","2026-11-26T06:40:22.0854906Z     at scripts/verifyCI07Shelf.mjs:42:13 {"];
a.ok(timeout.some(x=>x.includes('Timeout 60000ms exceeded')));a.ok(timeout.some(x=>x.includes('verifyCI07Shelf.mjs:42:13')));
put('CI07-Shelf-correction-review.json',{failedRun:'https://github.com/'+q.repo+'/actions/runs/45769464664',
 correctedRun:ci.hosted.chromium.run.url,excerpt:timeout,onlyChanged:'scripts/verifyCI07Shelf.mjs',
 sameAcceptance:'Positive receiver current, same actual recipient/current/pressure, accepted contextual instruction and visibility/fallback gates.',
 correction:'Fixed replay ticks sample existing owners. Intermediate software submissions are omitted; the actual accepted frame renders once.'});
const parity=cite('IN03-four-configuration-parity.json');
a.equal(parity.verdict,'PASS');a.equal(parity.exactPhysicalEquality,true);
const director=cite('Director-revision-6-admission.json');
a.equal(director.revision,6);a.equal(director.source.commit,q.base);a.equal(director.scenarios.length,6);
const dpath='BLOB_BOT_SERIES1/director/scenarios/in03-revision-6/admission.json';
a.equal(sha(cat(q.ci,dpath)),tooling.admissionSHA256);
const ci06=cite('CI06-preserved-artifacts.json'), artifacts=[];
function preserve(name,folder,row){
 const b=fs.readFileSync(p.join(folder,row.filename));a.equal(sha(b),row.sha256);a.equal(b.length,row.bytes);
 const dir=e('hosted-archive',name);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(p.join(dir,row.filename),b,{flag:'wx'});
 artifacts.push({group:name,filename:row.filename,sha256:row.sha256,bytes:row.bytes,url:row.url??row.artifact,expiresAt:row.expiresAt});
}
for(const row of ci06.available)preserve('CI06',p.join(q.pe,'ci06-archive'),row);
for(const name of ['CI07-deterministic','CI07-chromium','CI07-final-deterministic','CI07-final-chromium']){
 const report=j(q.pe,name+'-hosted.json');for(const row of report.artifacts)preserve(name,q.pe,row);
}
put('Inherited-hosted-archive.json',{verdict:'PASS',artifacts});
const strategy=fs.readFileSync('G:/My Drive/BUILD_STRATEGY_REFERENCE.md'), archive='G:/My Drive/BLOB_HOST_CORE_REBUILD_BLUEPRINT_v0_1.zip';
const blueprint=cp.execFileSync('tar',['-xOf',archive,'BLOB_HOST_CORE_BLUEPRINT_v0_1/BLOB_HOST_CORE_REBUILD_BLUEPRINT_v0_1.md']);
const bpFile='docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md';
g(q.git,'merge-base','--is-ancestor',q.blue,'refs/archive/maintenance');
a.equal(sha(strategy),cite('authority-manifest.json').buildStrategy);
a.equal(sha(fs.readFileSync(archive)),'571dd401832208b2350617b1025626a4facf323ac0be73eb2e2dcca47f44cbd5');
const authority={strategySHA256:sha(strategy),rebuildArchiveSHA256:sha(fs.readFileSync(archive)),rebuildDocumentSHA256:sha(blueprint),
 universalCommit:q.blue,universalSHA256:sha(cat(q.blue,bpFile)),directorWorkOrderSHA256:sha(fs.readFileSync(q.work)),
 flowFoundationSHA256:sha(cat(q.ev,tree+'BLOB_Flow_Engineering_Foundation_v1.md')),
 roadmapSHA256:sha(cat(q.ev,tree+'BLOB_Architecture_Roadmap_Supplement_v1.md'))};
put('Authority-manifest.json',authority);
put('preflight.json',{verdict:'PASS',baseline:q.prior,promotable:q.base,tooling:q.ci,sourceTree:treeId,actionManifest:manifest,
 inheritedEvidence:{wave11:q.ev11,wave11Files:wave11.files.length,wave12:q.ev,wave12Files:wave12.files.length},
 directorRevision:6,directorFingerprint:director.source.fingerprint,originalHead:prior.originalHead,originalIndex,local,before,
 protected:{connection61:prior.connection61,main:prior.main,archiveFiles:inv.files.length},authority});
console.log(JSON.stringify({tree:treeId,source:q.base,verification:'PASS',previousEvidenceFiles:wave11.files.length+wave12.files.length,archives:artifacts.length}));
