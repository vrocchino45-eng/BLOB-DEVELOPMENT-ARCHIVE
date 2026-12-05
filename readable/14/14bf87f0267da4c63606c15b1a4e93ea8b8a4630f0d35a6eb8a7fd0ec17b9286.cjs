const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const root=__dirname.replaceAll('\\','/'), e=p.join(root,'evidence');
const g=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{encoding:'utf8',maxBuffer:96e6,windowsHide:true}).trimEnd();
const read=(...n)=>JSON.parse(fs.readFileSync(p.join(e,...n))), sha=x=>c.createHash('sha256').update(x).digest('hex');
const refs=(s,by)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(row=>row.split(by).reverse()));
const pre=read('preflight.json'),plan=read('wave13-prepared.json');
const final=read('wave13-published','publication-verified.json'),p1=read('IN03-P1-verified.json'),ci=read('CI08-publication.json'),candidate=read('IN04-C1-manifest.json');
a.equal(final.head,plan.head);a.equal(final.commitBlobParity,true);a.equal(final.downloads.length,4);
a.equal(final.protectedRemoteRefsIdentical,true);a.equal(final.anonymousIndexHTTPStatus,200);
a.ok(final.downloads.every(asset=>asset.anonymousHTTPStatus===200));
const expected={...plan.before,'refs/heads/evidence/director-reviews':final.head,['refs/tags/'+plan.tag]:final.head};
a.deepEqual(refs(g(root+'/publication','ls-remote','--refs','https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'),'\t'),expected);
a.equal(expected['refs/heads/integration/in03-p1'],p1.governing);a.equal(expected['refs/heads/integration/in02-p1'],pre.baseline);
a.equal(expected['refs/heads/CONNECTION-61'],pre.protected.connection61);a.equal(expected['refs/heads/main'],pre.protected.main);
a.equal(expected['refs/heads/candidate/ci08-in04-c1'],ci.commit);
a.ok(!Object.hasOwn(expected,'refs/heads/integration/in04-p1'));
const orig=g(process.cwd(),'rev-parse','--show-toplevel');
a.equal(g(orig,'rev-parse','HEAD'),pre.originalHead);a.equal(g(orig,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(orig,'.git','index'))),pre.originalIndex);
const current=refs(g(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const allowed={
 'refs/remotes/origin/integration/in03-p1':[p1.governing],
 'refs/remotes/origin/candidate/ci08-in04-c1':[ci.commit],
 'refs/remotes/origin/evidence/director-reviews':[p1.evidenceCommit,final.head],
 ['refs/tags/'+plan.tag]:[final.head]
};
const tracking=[];
for(const k of Object.keys({...pre.local,...current}).filter(x=>!x.startsWith('refs/codex/turn-diffs/')&&pre.local[x]!==current[x])){
 a.ok(Object.hasOwn(allowed,k),k);a.ok(allowed[k].includes(current[k]),k);tracking.push(k);
}
const arc='E:/BLOB-GIT01/recovery',i=JSON.parse(fs.readFileSync(p.join(arc,'inventory.json')));
a.equal(sha(fs.readFileSync(p.join(arc,i.bundle.file))),i.bundle.sha256);
for(const row of i.files)a.equal(sha(fs.readFileSync(p.join(arc,'files',row.path))),row.sha256,row.path);
const checkouts=[...read('Isolation-manifest.json').map(x=>[x.checkout,x.source]),
  ['pi06',candidate.pi06],['in04',candidate.candidate],['ci08',ci.commit],['publication',final.head]];
for(const [name,head] of checkouts){
 const cwd=p.join(root,name);
 a.equal(g(cwd,'rev-parse','HEAD'),head,name);a.equal(g(cwd,'status','--porcelain=v1','-uall'),'',name);
}
const inherited=read('Inherited-hosted-archive.json').artifacts;
for(const row of inherited)a.equal(sha(fs.readFileSync(p.join(e,'hosted-archive',row.group,row.filename))),row.sha256,row.filename);
const proof={verdict:'PASS',governing:p1.governing,isolatedCandidate:candidate.candidate,tooling:ci.commit,evidence:final.head,
 main:pre.protected.main,connection61:pre.protected.connection61,originalHead:pre.originalHead,originalClean:true,indexIdentical:true,
 observedTrackingChanges:tracking,historyRefsMatch:true,checkoutsVerified:checkouts.length,git01FilesVerified:i.files.length,
 archivedInheritedArtifacts:inherited.length,remoteRefCount:Object.keys(expected).length};
fs.writeFileSync(p.join(e,'protected-after-publication.json'),JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(proof));