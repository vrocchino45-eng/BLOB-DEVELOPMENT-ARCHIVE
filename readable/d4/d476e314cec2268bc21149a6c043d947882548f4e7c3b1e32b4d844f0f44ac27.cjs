const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const archive=process.argv[2],output=process.argv[3];
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const raw=(dir,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',dir,...args],{windowsHide:true,maxBuffer:40e6});
const git=(dir,...args)=>raw(dir,...args).toString('utf8').trimEnd();
const prior=JSON.parse(fs.readFileSync(archive,'utf8'));
const [piOriginal]=Object.entries(prior.pi02Original.head?{['E:/BLOB-PI02-I1/repository']:prior.pi02Original}:prior.pi02Original);
const expected={...prior.protected,[piOriginal[0]]:piOriginal[1]};
const authorized=new Map([
 ['refs/remotes/origin/integration/pi02-p1','2f90256a1047b748bf99f7aec39b70b2ed1aeffe'],
 ['refs/remotes/origin/integration/dl-f01-p1','d6b9b8ad13539d3be507c465ea3bb9782c718c9a'],
 ['refs/remotes/origin/evidence/director-reviews',null],
 ['refs/tags/director-wave-03-evidence-v1','84fa88d75285652f0b90378ac61dc0ee77905b4a'],
 ['refs/tags/director-wave-04-evidence-v1',null],
 ['refs/tags/director-wave-05-evidence-v1',null]
]);
authorized.set('refs/remotes/origin/candidate/ci01-i1', '16c676554bae973c16d4274c1b40c34dce3a0998');
for (const [name, sha] of Object.entries({
  'refs/remotes/origin/candidate/ci02-i1':'2b22593937f3b90af2fb8476a6426b6da0d7a5c8',
  'refs/remotes/origin/integration/dl-f02-p1':'bd8622941baac6fc74cc09f47438d205862bb053',
  'refs/remotes/origin/integration/in01-c1':'462f1278ea069b41b4c0216335f4bb9363ee38af',
  'refs/remotes/origin/integration/pi03-p1':'1c86d1f5a2466e218bc667d4a969a24d2be08797',
  'refs/tags/director-wave-06-evidence-v1':'6a3c14ce013ae9be0e09cf21360b218614d0f880',
})) authorized.set(name,sha);
authorized.set('refs/tags/director-wave-07-evidence-v1','0814d8ef20bb38e353cf73647cfe48571f90848e');
authorized.set('refs/remotes/origin/candidate/ci03-i1','c8c9136f4f4d2387a1f02f71c88908f1c5f4a65b');
if(process.argv[4]) authorized.set('refs/tags/director-wave-08-evidence-v1',process.argv[4]);
const rows=[];
for(const [dir,old] of Object.entries(expected)){
  try{
    const refs=git(dir,'for-each-ref','--format=%(refname) %(objectname)').split(/\r?\n/).filter(x=>!x.startsWith('refs/codex/'));
    const known=Array.isArray(old.refs)?old.refs:old.refs.split(/\r?\n/);
    const differences=refs.filter(x=>!known.includes(x)).filter(x=>{
      const [ref,head]=x.split(' ');
      return !authorized.has(ref)||(authorized.get(ref)&&authorized.get(ref)!==head);
    });
    const missing=known.filter(x=>!refs.includes(x)&&!authorized.has(x.split(' ')[0]));
    const index=git(dir,'rev-parse','--git-path','index');
    const dirty=old.dirty.map(x=>({path:x.path,match:digest(fs.readFileSync(path.join(dir,x.path)))===x.sha256}));
    const checks={head:git(dir,'rev-parse','HEAD')===old.head,branch:git(dir,'branch','--show-current')===old.branch,
      index:digest(fs.readFileSync(path.resolve(dir,index)))===old.index,
      status:digest(raw(dir,'status','--porcelain=v1','-z','-uall'))===old.status,
      worktrees:git(dir,'worktree','list','--porcelain')===old.worktrees,
      refs:differences.length===0&&missing.length===0,dirtyBytes:dirty.every(x=>x.match)};
    const currentStatus=raw(dir,'status','--porcelain=v1','-z','-uall').toString('utf8').split('\0').filter(Boolean);
    const extraPath='docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md';
    const extraRow='?? '+extraPath;
    const extras=currentStatus.filter(x=>x===extraRow);
    const exactKnownStatus=checks.status || (dirty.length===90&&extras.length===1
      && digest(Buffer.from(currentStatus.filter(x=>x!==extraRow).map(x=>x+'\0').join('')))===(old.status));
    const allExceptStatus=Object.entries(checks).filter(([key])=>key!=='status').every(([,result])=>result);
    const verdict=allExceptStatus&&exactKnownStatus
      ?(checks.status?'PASS':'PASS_ORIGINAL_ENTRIES_REMOTE_AND_INDEX_WITH_NEW_UNTRACKED_FILE'):'FAIL';
    rows.push({dir,head:old.head,dirtyCount:dirty.length,checks,differences,missing,exactKnownStatus,
      newUntrackedDocument:exactKnownStatus&&!checks.status?extraPath:null,verdict});
  }catch(e){rows.push({dir,verdict:'UNVERIFIED',error:e.message});}
}
fs.writeFileSync(output,JSON.stringify(rows,null,2)+'\n');
console.log(JSON.stringify(rows.map(({head,dirtyCount,checks,verdict,error})=>({head,dirtyCount,checks,verdict,error}))));
process.exitCode=Number(rows.some(x=>!x.verdict.startsWith('PASS')));



