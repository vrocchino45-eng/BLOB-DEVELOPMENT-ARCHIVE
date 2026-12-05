const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const root=__dirname.replaceAll('\\','/'), e=p.join(root,'evidence'),g=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{
 encoding:'utf8',maxBuffer:96e6,windowsHide:true}).trimEnd();
const read=(...n)=>JSON.parse(fs.readFileSync(p.join(e,...n))), sha=x=>c.createHash('sha256').update(x).digest('hex');
const refs=(s,by)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(row=>row.split(by).reverse()));
const pre=read('preflight.json'),plan=read('wave12-prepared.json'),final=read('wave12-published','publication-verified.json');
const ci=read('CI07-publication-final.json'), cfg=read('IN03-configurations.json');
a.equal(final.head,plan.head);a.equal(final.commitBlobParity,true);a.equal(final.downloads.length,1);a.equal(final.protectedRemoteRefsIdentical,true);
a.equal(final.anonymousIndexHTTPStatus,200);a.equal(final.downloads[0].anonymousHTTPStatus,200);
const expected={...plan.before,'refs/heads/evidence/director-reviews':final.head,['refs/tags/'+plan.tag]:final.head};
a.deepEqual(refs(g(root+'/publication','ls-remote','--refs','https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'),'\t'),expected);
a.equal(expected['refs/heads/integration/in02-p1'],pre.baseline);
a.equal(expected['refs/heads/CONNECTION-61'],pre.protectedConnection61);a.equal(expected['refs/heads/main'],pre.protectedMain);
a.equal(expected['refs/heads/candidate/ci07-in03-c1'],ci.commit);
a.ok(!Object.hasOwn(expected,'refs/heads/integration/in03-p1'));
const orig=g(process.cwd(),'rev-parse','--show-toplevel');
a.equal(g(orig,'rev-parse','HEAD'),pre.originalHead);a.equal(g(orig,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(orig,'.git','index'))),pre.originalIndexSHA256);
const current=refs(g(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const possible={'refs/remotes/origin/candidate/ci07-in03-c1':ci.commit,
 'refs/remotes/origin/evidence/director-reviews':final.head,['refs/tags/'+plan.tag]:final.head};
const authorizedTrackingChanges=[];
for(const k of Object.keys({...pre.originalRefs,...current}).filter(x=>!x.startsWith('refs/codex/turn-diffs/')&&pre.originalRefs[x]!==current[x])){
 a.ok(Object.hasOwn(possible,k),k);a.equal(current[k],possible[k],k);authorizedTrackingChanges.push(k);
}
const arc='E:/BLOB-GIT01/recovery',i=JSON.parse(fs.readFileSync(p.join(arc,'inventory.json')));
a.equal(sha(fs.readFileSync(p.join(arc,i.bundle.file))),i.bundle.sha256);
for(const row of i.files)a.equal(sha(fs.readFileSync(p.join(arc,'files',row.path))),row.sha256,row.path);
const prev=root.replace('WAVE-12','WAVE-11');
const checkouts=[[root+'/in02',cfg.A],[root+'/pi05',cfg.B],[root+'/ui04-in02',cfg.C],[root+'/in03',cfg.D],
 [root+'/ui04-exact',cfg.UI04],[root+'/ci07',ci.commit],[prev+'/in02',pre.baseline],[prev+'/pi05',pre.pi05],[prev+'/ui04',pre.ui04],
 [prev+'/ci06',pre.ci06],[prev+'/publication',pre.evidenceCommit]];
for(const [cwd,head] of checkouts){
 a.equal(g(cwd,'rev-parse','HEAD'),head,cwd);a.equal(g(cwd,'status','--porcelain=v1','-uall'),'',cwd);
}
const proof={verdict:'PASS',governing:pre.baseline,isolatedCandidate:cfg.D,tooling:ci.commit,evidence:final.head,
 main:pre.protectedMain,connection61:pre.protectedConnection61,originalHead:pre.originalHead,originalClean:true,indexIdentical:true,
 approvedTrackingChanges:authorizedTrackingChanges,historyRefsMatch:true,checkoutsVerified:checkouts.length,git01FilesVerified:i.files.length,
 remoteRefCount:Object.keys(expected).length};
fs.writeFileSync(p.join(e,'protected-after-publication.json'),JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(proof));
