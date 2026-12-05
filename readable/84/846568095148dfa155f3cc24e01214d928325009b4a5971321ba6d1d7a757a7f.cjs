const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/evidence","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/sources","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","w11":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/publication","pi":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/pi06","baseDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in03","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in04","ciDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/ci08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","ten":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"310b827c5a2f446beb33c60545bdf17a9b6e204d","prior":"18491dcdd608d5e06868a7da573de106ba25647d","ci":"cb4b746f4e677e8bc104b9bdd42eb8de4029980f","ev":"1448ede43b5d650b2c7e2829970d0ef1548a291d","ev11":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","work":"C:/Users/vrocc_000/.codex/attachments/1ae28b97-961f-40fb-8eea-24d88b4069d2/Pasted text.txt"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const file=(...n)=>p.join(q.e,...n), read=(...n)=>JSON.parse(fs.readFileSync(file(...n)));
const sha=x=>c.createHash('sha256').update(x).digest('hex'), json=x=>JSON.stringify(x,null,2)+'\n';
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const refs=()=>Object.fromEntries(g(q.git,'ls-remote','--refs',q.url).split(/\r?\n/).filter(Boolean).map(row=>row.split('\t').reverse()));
const pre=read('preflight.json'), source=pre.actionManifest, origin=process.cwd();
const baseRef='refs/heads/integration/in03-p1', evidenceRef='refs/heads/evidence/director-reviews';
a.equal(pre.verdict,'PASS');a.equal(pre.promotable,q.base);a.equal(pre.before[baseRef],undefined);
a.deepEqual(refs(),pre.before);
g(q.git,'worktree','add','--quiet','-b','local/wave13-evidence',q.pub,q.ev);
a.equal(g(q.pub,'rev-parse','HEAD'),q.ev);a.equal(g(q.pub,'status','--porcelain=v1','-uall'),'');
const ci=JSON.parse(raw(q.pub,'cat-file','blob',q.ev+':EVIDENCE/director/wave-12/v1/CI07-verified.json'));
const record={status:'promoted',authority:'Wave 13 Director work order, IN03-P1',branch:'integration/in03-p1',
 commit:q.base,previous:q.prior,tree:pre.sourceTree,parents:[source.pi05,source.ui04],sourceFiles:source.files,
 patchSHA256:source.patchSHA256,independentReconstruction:true,qualificationTooling:q.ci,toolingExcludedFromGameplayRef:true,
 previousEvidence:pre.inheritedEvidence,ci:{counts:ci.counts,build:ci.build,assertions:18,supplemental:9,
  hostedDeterministic:ci.hosted.deterministic.run.url,hostedChromium:ci.hosted.chromium.run.url,exceptions:ci.exceptions},
 scenario:{revision:pre.directorRevision,fingerprint:pre.directorFingerprint},
 archiveChecks:{git01:pre.protected.archiveFiles,ci06:2,ci07:4},protected:pre.protected,
 shelfHarnessReview:'CI07-Shelf-correction-review.json',authorityHashes:pre.authority};
const doc='EVIDENCE/director/wave-13/v1/IN03-P1-promotion.json';
const shelf='EVIDENCE/director/wave-13/v1/CI07-Shelf-correction-review.json';
fs.mkdirSync(p.dirname(p.join(q.pub,doc)),{recursive:true});
fs.writeFileSync(p.join(q.pub,doc),json(record),{flag:'wx'});
fs.copyFileSync(file('CI07-Shelf-correction-review.json'),p.join(q.pub,shelf),fs.constants.COPYFILE_EXCL);
fs.writeFileSync(file('IN03-P1-promotion.json'),json(record),{flag:'wx'});
g(q.pub,'add','--',doc,shelf);
a.deepEqual(g(q.pub,'diff','--cached','--name-only').split(/\r?\n/).sort(),[doc,shelf].sort());
g(q.pub,'diff','--cached','--check');
g(q.pub,'commit','-m','docs(evidence): register qualified IN03 governing baseline');
const promoted=g(q.pub,'rev-parse','HEAD');
a.equal(g(q.pub,'rev-parse','HEAD^'),q.ev);
a.equal(g(origin,'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(origin,'.git','index'))),pre.originalIndex);
a.deepEqual(refs(),pre.before);
g(q.pub,'-c','push.followTags=false','push','--atomic','--porcelain',q.url,q.base+':'+baseRef,promoted+':'+evidenceRef);
const expected={...pre.before,[baseRef]:q.base,[evidenceRef]:promoted};a.deepEqual(refs(),expected);
g(q.git,'fetch','--no-tags',q.url,baseRef);a.equal(g(q.git,'rev-parse','FETCH_HEAD'),q.base);
g(q.pub,'fetch','--no-tags',q.url,evidenceRef);a.equal(g(q.pub,'rev-parse','FETCH_HEAD'),promoted);
a.equal(sha(raw(q.pub,'cat-file','blob',promoted+':'+doc)),sha(Buffer.from(json(record))));
fs.writeFileSync(file('IN03-P1-verified.json'),json({verdict:'PASS',governing:q.base,branch:'integration/in03-p1',
 evidenceCommit:promoted,evidencePath:doc,sha256:sha(Buffer.from(json(record))),expectedRemote:expected}),{flag:'wx'});
console.log(JSON.stringify({governing:q.base,promotionEvidence:promoted}));
