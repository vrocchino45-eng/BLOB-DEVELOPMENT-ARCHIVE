const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","evProm":"6af248e189942b9cace5123ee4f0c54ec9fa736b","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const a=require('node:assert/strict'), fs=require('node:fs'), p=require('node:path'), c=require('node:crypto'), cp=require('node:child_process');
const read=(...n)=>JSON.parse(fs.readFileSync(p.join(q.e,...n)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const git=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,encoding:'utf8',maxBuffer:64e6}).trimEnd();
const refs=(x,delim)=>Object.fromEntries(x.trim().split(/\r?\n/).filter(Boolean).map(row=>row.split(delim).reverse()));
const published=read('wave11-published','publication-verified.json'), plan=read('wave11-prepared.json');
const scope=read('wave11-published','fresh-remote','EVIDENCE','director','wave-11','v1','protected-state.json');
a.equal(published.head,plan.head);a.equal(published.commitBlobParity,true);a.equal(published.downloads.length,2);
const expected={...plan.before,'refs/heads/evidence/director-reviews':plan.head,['refs/tags/'+plan.tag]:plan.head};
a.deepEqual(refs(git(q.pub,'ls-remote','--refs',q.url),'\t'),expected);
const cwd=process.cwd();
a.equal(git(cwd,'branch','--show-current'),'feature/f1-flow-silt-circuit');
a.equal(git(cwd,'rev-parse','HEAD'),scope.originalHead);
a.equal(git(cwd,'status','--porcelain=v1','-uall'),'');
const original=refs(fs.readFileSync(p.join(q.e,'original-refs.txt'),'utf8'),' ');
const now=refs(git(cwd,'for-each-ref','--format=%(objectname) %(refname)'),' ');
const allowed={'refs/remotes/origin/evidence/director-reviews':plan.head,'refs/remotes/origin/integration/in02-p1':q.base,
  'refs/remotes/origin/candidate/ui04-p1':q.ui04,'refs/remotes/origin/candidate/ci06-pi05-i1':plan.before['refs/heads/candidate/ci06-pi05-i1'], ['refs/tags/'+plan.tag]:plan.head};
for(const key of Object.keys({...original,...now}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&original[k]!==now[k])) {
  a.ok(Object.hasOwn(allowed,key),key);a.equal(now[key],allowed[key],key);
}
const archive='E:/BLOB-GIT01/recovery';
const inv=JSON.parse(fs.readFileSync(p.join(archive,'inventory.json')));
a.equal(sha(fs.readFileSync(p.join(archive,inv.bundle.file))),inv.bundle.sha256);
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(archive,'files',row.path))),row.sha256,row.path);
a.equal(git(q.prom,'rev-parse','HEAD'),q.tools);
a.deepEqual(fs.readdirSync(q.prom),['.git']);
a.equal(fs.existsSync(p.join(q.prom,'.git','index')),false);
const checkouts=[[q.work,q.base],[q.physics,read('PI05-qualification.json').candidate],
  [q.uip,q.ui04],[q.uic,read('UI04-P1-qualification.json').compatibility],[q.ci,read('CI06-tooling-manifest.json').commit],
  [q.w10+'/in02',q.base],[q.w10+'/ui04',q.ui04],[q.old+'/runtime',q.pi04]];
for(const [path,head] of checkouts) {
  a.equal(git(path,'rev-parse','HEAD'),head,path);
  a.equal(git(path,'status','--porcelain=v1','-uall'),'',path);
}
const proof={verdict:'PASS',published:published.head,originalHead:scope.originalHead,originalClean:true,protectedRefsIdentical:true,
  protectedCheckouts:checkouts.length,archiveFilesVerified:inv.files.length,governing:q.base,
  main:expected['refs/heads/main'],connection61:expected['refs/heads/CONNECTION-61'],remoteRefs:Object.keys(expected).length};
fs.writeFileSync(p.join(q.e,'protected-after-publication.json'),JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(proof));