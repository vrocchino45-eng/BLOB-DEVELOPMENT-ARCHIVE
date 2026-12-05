const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"18491dcdd608d5e06868a7da573de106ba25647d","pi":"e25cb89a7b5f1c90fd162eb0c8649fa56afefac2","ci":"0ce25cb38a303a63bcb86adb3be6c820fcde182f","ui":"d2236ace722f9d3449035c0125bc5d493c983934","ev":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","attachment":"C:/Users/vrocc_000/.codex/attachments/0926624f-ce65-4fa6-ab21-2123c0ddf6f5/Pasted text.txt","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/sources","a":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in02","b":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/pi05","c":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-in02","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in03","u":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-exact","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ci07","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/publication"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto'),cp=require('node:child_process');
const buf=(cwd,args,env=process.env)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{encoding:null,windowsHide:true,maxBuffer:100e6,env,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>buf(cwd,args).toString().trimEnd();
const j=(...f)=>JSON.parse(fs.readFileSync(p.join(...f)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const map=(text,by)=>Object.fromEntries(text.trim().split(/\r?\n/).filter(Boolean).map(x=>x.split(by).reverse()));
const put=(path,value)=>fs.writeFileSync(p.join(q.e,path),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const priorPub=j(q.pe,'wave11-published','publication-verified.json');
const priorPlan=j(q.pe,'wave11-prepared.json');
const priorCheck=j(q.pe,'protected-after-publication.json');
const originalRefs=map(g(q.original,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const remoteRefs=map(g(q.original,'ls-remote','--refs',q.url),'\t');
a.deepEqual(remoteRefs,{...priorPlan.before,'refs/heads/evidence/director-reviews':q.ev,['refs/tags/'+priorPlan.tag]:q.ev});
a.equal(remoteRefs['refs/heads/integration/in02-p1'],q.base);
a.equal(remoteRefs['refs/heads/candidate/ui04-p1'],q.ui);
a.equal(remoteRefs['refs/heads/candidate/ci06-pi05-i1'],q.ci);
a.equal(remoteRefs['refs/heads/CONNECTION-61'],priorCheck.connection61);
a.equal(remoteRefs['refs/heads/main'],priorCheck.main);
a.equal(g(q.original,'status','--porcelain=v1','-uall'),'');
a.equal(g(q.original,'rev-parse','HEAD'),priorCheck.originalHead);
const archive='E:/BLOB-GIT01/recovery', recovery=j(archive,'inventory.json');
a.equal(sha(fs.readFileSync(p.join(archive,recovery.bundle.file))),recovery.bundle.sha256);
for(const row of recovery.files)a.equal(sha(fs.readFileSync(p.join(archive,'files',row.path))),row.sha256,row.path);
const fresh=p.join(q.pe,'wave11-published','fresh-remote');
a.equal(g(fresh,'rev-parse','HEAD'),q.ev);
a.equal(priorPub.head,q.ev);a.equal(priorPub.commitBlobParity,true);
for(const row of priorPlan.files){
 a.equal(sha(fs.readFileSync(p.join(fresh,row.path))),row.sha256,row.path);
}
const prevEvidence=p.join(fresh,'EVIDENCE','director','wave-11','v1');
const ci06=j(prevEvidence,'CI06-verified.json');
const dir=p.join(q.e,'ci06-archive');fs.mkdirSync(dir,{recursive:true});
const assets=[];
for(const [id,run] of Object.entries(ci06.hosted)){
 const art=run.artifact;
 const file=p.join(q.pe,art.filename);
 const bytes=fs.readFileSync(file);
 a.equal(sha(bytes),art.sha256);a.equal(bytes.length,art.bytes);
 fs.writeFileSync(p.join(dir,art.filename),bytes,{flag:'wx'});
 const listing=cp.execFileSync('tar',['-tf',p.join(dir,art.filename)],{encoding:'utf8'});
 a.ok(listing.includes('summary.json'));
 assets.push({id,run:run.run.url,artifact:art.url,filename:art.filename,sha256:art.sha256,
  bytes:art.bytes,expiresAt:art.expiresAt,access:art.access,localArchive:'ci06-archive/'+art.filename});
}
put('CI06-preserved-artifacts.json',{status:'verified and archived',available:assets,unavailable:[]});
g(q.root,'clone','--shared','--no-checkout','--no-tags',q.prev+'/ci06',q.git);
g(q.git,'config','core.autocrlf','false');g(q.git,'config','core.longpaths','true');g(q.git,'config','core.hooksPath',q.root+'/no-hooks');
g(q.git,'remote','set-url','origin',q.url);
g(q.git,'fetch','--no-tags',q.url,'+refs/heads/integration/in02-p1:refs/archive/in02','+refs/heads/candidate/ui04-p1:refs/archive/ui04',
 '+refs/heads/candidate/ci06-pi05-i1:refs/archive/ci06','+refs/heads/evidence/director-reviews:refs/archive/wave11',
 '+refs/heads/maintenance/git01-reconciliation:refs/archive/maintenance');
const checkout=[['in02',q.base],['ui04',q.ui],['ci06',q.ci],['wave11',q.ev]];
for(const [name,head] of checkout)a.equal(g(q.git,'rev-parse','refs/archive/'+name),head,name);
a.equal(g(q.git,'rev-parse',q.pi+'^'),q.base);
a.equal(g(q.git,'rev-parse',q.ci+'^'),q.pi);
g(q.git,'merge-base','--is-ancestor',q.blue,'refs/archive/maintenance');
const ui=j(prevEvidence,'UI04-P1-qualification.json'), pi=j(prevEvidence,'PI05-I1-manifest.json');
const promotion=j(prevEvidence,'IN02-P1-promotion.json');
a.equal(ui.candidate,q.ui);a.equal(pi.candidate,q.pi);a.equal(promotion.commit,q.base);
a.equal(g(q.git,'rev-parse',q.ui+'^'),ui.base);
g(q.git,'merge-base','--is-ancestor',ui.base,q.base);
const diff=(from,to)=>g(q.git,'diff','--name-only',from,to).split(/\r?\n/).sort();
for(const [manifest,head,parent,len,patchFile] of [[pi,q.pi,q.base,5,'PI05-I1.patch'],[ui,q.ui,ui.base,4,'UI04-I1.patch']]){
 a.equal(manifest.files.length,len);
 a.deepEqual(diff(parent,head),manifest.files.map(x=>x.path).sort());
 for(const row of manifest.files)a.equal(sha(buf(q.git,['cat-file','blob',head+':'+row.path])),row.sha256,row.path);
 const patch=p.join(prevEvidence,patchFile);
 if(manifest.patchSHA256)a.equal(sha(fs.readFileSync(patch)),manifest.patchSHA256);
 const env={...process.env,GIT_INDEX_FILE:p.join(q.root,'tmp',patchFile+'.index')};
 buf(q.git,['read-tree',parent],env);
 buf(q.git,['-c','core.whitespace=cr-at-eol','apply','--cached','--check',patch],env);
 buf(q.git,['-c','core.whitespace=cr-at-eol','apply','--cached',patch],env);
 a.equal(buf(q.git,['write-tree'],env).toString().trim(),g(q.git,'rev-parse',head+'^{tree}'));
}
a.equal(new Set([...pi.files,...ui.files].map(x=>x.path)).size,9);
for(const row of promotion.sourceHashes)a.equal(sha(buf(q.git,['cat-file','blob',q.base+':'+row.path])),row.sha256,row.path);
for(const tree of ['src','public','index.html','package.json','package-lock.json'])
 a.equal(g(q.git,'rev-parse',q.ci+':'+tree),g(q.git,'rev-parse',q.pi+':'+tree));
const proof=j(prevEvidence,'DL-EXP-014-admission.json');
a.equal(proof.source.commit,q.pi);a.equal(proof.revision,5);
a.equal(proof.scenarios.length,6);
a.equal(sha(buf(q.git,['cat-file','blob',q.pi+':src/contact/siltPairRestitutionAdmission.json'])),proof.calibrationSHA256);
const bluePath='docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md';
const blueprint=buf(q.git,['cat-file','blob',q.blue+':'+bluePath]);
fs.writeFileSync(p.join(q.root,'Universal-Blueprint.reference.md'),blueprint,{flag:'wx'});
put('preflight.json',{verdict:'PASS',baseline:q.base,pi05:q.pi,ui04:q.ui,ci06:q.ci,evidenceCommit:q.ev,blueprint:q.blue,
 blueprintHash:sha(blueprint),wave11FilesVerified:priorPlan.files.length,governingSourceFilesVerified:promotion.sourceHashes.length,
 originalHead:priorCheck.originalHead,originalIndexSHA256:sha(fs.readFileSync(p.join(q.original,'.git','index'))),
 protectedMain:priorCheck.main,protectedConnection61:priorCheck.connection61,git01FilesVerified:recovery.files.length,
 originalRefs,remoteRefs});
console.log('Wave 12 preflight verified source, candidate trees, '+priorPlan.files.length+' Wave 11 files and '+assets.length+' CI06 archives.');
