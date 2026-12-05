const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.e,...n), read=(...n)=>JSON.parse(fs.readFileSync(e(...n),'utf8'));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const git=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{encoding:'utf8',windowsHide:true,maxBuffer:96e6}).trimEnd();
const refs=(value,sep)=>Object.fromEntries(value.split(/\r?\n/).filter(Boolean).map(x=>x.split(sep).reverse()));
const pre=read('preflight.json'), plan=read('wave14-prepared.json'), checked=read('wave14-published','publication-verified.json'),
 ci=read('CI09-publication.json'), manifest=read('IN05-C1-manifest.json');
a.equal(checked.head,plan.head);a.equal(checked.parent,q.ev);a.equal(checked.commitBlobParity,true);
a.equal(checked.anonymousIndexHTTPStatus,200);a.equal(checked.downloads.length,3);
a.ok(checked.downloads.every(x=>x.anonymousHTTPStatus===200));
const exp={...ci.expected,'refs/heads/evidence/director-reviews':checked.head,['refs/tags/'+plan.tag]:checked.head};
a.deepEqual(refs(git(q.v,'ls-remote','--refs',q.url),'\t'),exp);
a.equal(exp['refs/heads/main'],pre.protected.main);a.equal(exp['refs/heads/CONNECTION-61'],pre.protected.connection61);
a.equal(exp['refs/heads/integration/in03-p1'],q.before);a.equal(exp['refs/heads/integration/in04-p1'],q.base);
a.equal(exp['refs/heads/integration/in05-p1'],undefined);
const orig=git(process.cwd(),'rev-parse','--show-toplevel');
a.equal(git(orig,'rev-parse','HEAD'),pre.original.head);a.equal(git(orig,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(orig,'.git','index'))),pre.original.index);
const current=refs(git(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const allowed={'refs/remotes/origin/integration/in04-p1':q.base,
 'refs/remotes/origin/candidate/ci09-in05-c1':ci.commit,'refs/remotes/origin/evidence/director-reviews':checked.head,
 ['refs/tags/'+plan.tag]:checked.head};
const tracking=[];
for(const key of Object.keys({...pre.local,...current}).filter(key=>!key.startsWith('refs/codex/turn-diffs/')&&pre.local[key]!==current[key])){
 a.ok(Object.hasOwn(allowed,key),key);a.equal(current[key],allowed[key],key); tracking.push(key);
}
const archive='E:/BLOB-GIT01/recovery', inv=JSON.parse(fs.readFileSync(p.join(archive,'inventory.json')));
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(archive,'files',row.path))),row.sha256,row.path);
a.equal(inv.files.length,91);a.equal(sha(fs.readFileSync(p.join(archive,inv.bundle.file))),inv.bundle.sha256);
const archived=read('CI09-verified.json').hosted;
for(const [head,source] of [['in04',q.base],['flow',manifest.candidate],['in05',manifest.candidate],['ci09',ci.commit],['publication',checked.head]]){
 const dir=p.join(q.root,head);a.equal(git(dir,'rev-parse','HEAD'),source,head);a.equal(git(dir,'status','--porcelain=v1','-uall'),'',head);
}
for(const row of [...pre.archive,...Object.values(archived).flatMap(w=>w.artifacts.map(x=>({group:w.archive,...x})))])
 a.equal(sha(fs.readFileSync(e('hosted-archive',row.group,row.filename))),row.sha256,row.filename);
const proof={verdict:'PASS',governing:q.base,isolatedCandidate:manifest.candidate,tooling:ci.commit,
 evidence:checked.head,publicIndex:checked.index,release:checked.release,
 originalHead:pre.original.head,originalClean:true,originalIndexIdentical:true,protectedRefs:true,
 main:pre.protected.main,connection61:pre.protected.connection61,tracking,recoveryFiles:inv.files.length,archiveZips:10,
 publishedFiles:checked.files,publicVideos:checked.downloads.length,remoteRefCount:Object.keys(exp).length};
fs.writeFileSync(e('protected-after-publication.json'),JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(proof));