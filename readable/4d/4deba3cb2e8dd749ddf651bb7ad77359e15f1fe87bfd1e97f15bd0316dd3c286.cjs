const fs=require('node:fs'), path=require('node:path'), a=require('node:assert/strict'), cp=require('node:child_process'), c=require('node:crypto');
const root='E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10', e=path.join(root,'evidence');
const read=(...names)=>JSON.parse(fs.readFileSync(path.join(e,...names)));
const g=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,encoding:'utf8',maxBuffer:64e6}).trimEnd();
const lines=x=>x.trim().split(/\r?\n/).filter(Boolean);
const refs=(x,delimiter)=>Object.fromEntries(lines(x).map(line=>line.split(delimiter).reverse()));
const pub=read('wave10-published','publication-verified.json'), plan=read('wave10-prepared.json');
const protection=read('wave10-published','fresh-remote','EVIDENCE','director','wave-10','v1','protected-state.json'), pre=read('preflight.json');
a.equal(pub.head,plan.head);a.equal(pub.commitBlobParity,true);a.equal(pub.downloads.length,2);
const expected={...plan.before,'refs/heads/evidence/director-reviews':pub.head,['refs/tags/'+pub.releaseTag]:pub.head};
a.deepEqual(refs(g(root+'/publication','ls-remote','--refs','https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'),'\t'),expected);
const orig=process.cwd();
a.equal(g(orig,'branch','--show-current'),'feature/f1-flow-silt-circuit');
a.equal(g(orig,'status','--porcelain=v1','-uall'),'');
a.equal(g(orig,'rev-parse','HEAD'),protection.originalHead);
const original=refs(fs.readFileSync(path.join(e,'original-refs.txt'),'utf8'),' ');
const current=refs(g(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const permitted={'refs/remotes/origin/integration/pi04-p1':pre.pi04.commit,
 'refs/remotes/origin/candidate/ci05-in02-i1':expected['refs/heads/candidate/ci05-in02-i1'],
 'refs/remotes/origin/evidence/director-reviews':pub.head,['refs/tags/'+pub.releaseTag]:pub.head};
for(const name of Object.keys({...original,...current}).filter(key=>original[key]!==current[key])) {
  a.ok(Object.hasOwn(permitted,name),name);a.equal(current[name],permitted[name],name);
}
const archive='E:/BLOB-GIT01/recovery';
const inv=JSON.parse(fs.readFileSync(path.join(archive,'inventory.json')));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
a.equal(sha(fs.readFileSync(path.join(archive,inv.bundle.file))),inv.bundle.sha256);
for(const row of inv.files)a.equal(sha(fs.readFileSync(path.join(archive,'files',row.path))),row.sha256,row.path);
const checkpoints=[['E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline',pre.baseline],['E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/runtime',pre.pi04.commit],
 ['E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ui',pre.ui03.readmission],[root+'/in02',read('IN02-C1-manifest.json').candidate]];
for(const [cwd,head] of checkpoints){a.equal(g(cwd,'rev-parse','HEAD'),head);a.equal(g(cwd,'status','--porcelain=v1','-uall'),'');}
const report={verdict:'PASS',published:pub.head,originalClean:true,protectedRefsIdentical:true,protectedCheckouts:checkpoints.length,
 archiveFilesVerified:inv.files.length,governing:pre.baseline,connection61:pre.protectedConnection61,remoteRefs:Object.keys(expected).length};
fs.writeFileSync(path.join(e,'protected-after-publication.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(report));