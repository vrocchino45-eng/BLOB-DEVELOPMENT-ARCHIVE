const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.root,'evidence',...n), r=(...n)=>JSON.parse(fs.readFileSync(e(...n)));
const sha=b=>c.createHash('sha256').update(b).digest('hex');
const g=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{encoding:'utf8',windowsHide:true,maxBuffer:96e6}).trimEnd();
const refs=(s,d)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(row=>row.split(d).reverse()));
const pre=r('preflight.json'), plan=r('wave15-prepared.json'), fresh=r('wave15-published','publication-verified.json'),
 ci=r('CI10-publication.json'), candidate=r('IN06-C1-manifest.json');
a.equal(fresh.head,plan.head);a.equal(fresh.parent,q.ev);a.equal(fresh.commitBlobParity,true);
a.equal(fresh.anonymousIndexHTTPStatus,200);a.equal(fresh.downloads.length,2);
a.ok(fresh.downloads.every(asset=>asset.anonymousHTTPStatus===200));
const expected={...ci.expected,'refs/heads/evidence/director-reviews':fresh.head,['refs/tags/'+plan.tag]:fresh.head};
a.deepEqual(refs(g(q.root+'/publication','ls-remote','--refs',q.url),'\t'),expected);
a.equal(expected['refs/heads/main'],pre.protected.main);a.equal(expected['refs/heads/CONNECTION-61'],pre.protected.connection61);
a.equal(expected['refs/heads/integration/in04-p1'],q.prior);a.equal(expected['refs/heads/integration/in05-p1'],q.base);
a.equal(expected['refs/heads/integration/in06-p1'],undefined);
const original=g(process.cwd(),'rev-parse','--show-toplevel');
a.equal(g(original,'rev-parse','HEAD'),pre.original.head);a.equal(g(original,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(original,'.git','index'))),pre.original.index);
const current=refs(g(original,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const allowed={'refs/remotes/origin/integration/in05-p1':q.base,'refs/remotes/origin/candidate/ci10-in06-c1':ci.commit,
 'refs/remotes/origin/evidence/director-reviews':fresh.head,['refs/tags/'+plan.tag]:fresh.head};
const tracking=[];
for(const key of Object.keys({...pre.local,...current}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&pre.local[k]!==current[k])){
 a.ok(Object.hasOwn(allowed,key),key);a.equal(current[key],allowed[key],key);tracking.push(key);
}
const dir='E:/BLOB-GIT01/recovery', inv=JSON.parse(fs.readFileSync(p.join(dir,'inventory.json')));
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(dir,'files',row.path))),row.sha256,row.path);
a.equal(sha(fs.readFileSync(p.join(dir,inv.bundle.file))),inv.bundle.sha256);a.equal(inv.files.length,91);
const hosted=r('CI10-verified.json').hosted;
const archives=[...pre.archives,...Object.values(hosted).flatMap(row=>row.artifacts.map(artifact=>({group:row.archive,...artifact})))];
for(const row of archives)a.equal(sha(fs.readFileSync(e('hosted-archive',row.group,row.filename))),row.sha256,row.filename);
for(const [name,head] of [['in05',q.base],['in06',candidate.candidate],['ci10',ci.commit],['publication',fresh.head]]){
 a.equal(g(q.root+'/'+name,'rev-parse','HEAD'),head,name);a.equal(g(q.root+'/'+name,'status','--porcelain=v1','-uall'),'');
}
const proof={verdict:'PASS',governing:q.base,isolatedCandidate:candidate.candidate,tooling:ci.commit,evidence:fresh.head,
 publicIndex:fresh.index,release:fresh.release,publishedFiles:fresh.files,publicVideos:fresh.downloads.length,
 originalHead:pre.original.head,originalClean:true,originalIndexIdentical:true,protectedRefs:true,tracking,
 main:pre.protected.main,connection61:pre.protected.connection61,recoveryFiles:inv.files.length,archiveZips:archives.length,
 checkedRemoteRefs:Object.keys(expected).length};
fs.writeFileSync(e('protected-after-publication.json'),JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(proof));