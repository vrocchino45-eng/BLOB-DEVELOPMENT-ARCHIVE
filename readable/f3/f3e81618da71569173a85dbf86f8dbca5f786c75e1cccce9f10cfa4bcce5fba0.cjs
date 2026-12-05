
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const [root,out,mode,expectedCommit]=process.argv.slice(2);
const git=(...args)=>execFileSync('git',['--no-optional-locks','-c','safe.directory='+root.replaceAll('\\','/'),'-C',root,...args],{encoding:'utf8',windowsHide:true}).trimEnd();
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pre=JSON.parse(fs.readFileSync(path.join(out,'preflight-manifest.json'),'utf8').replace(/^\uFEFF/,''));
const current=()=>git('status','--porcelain=v1','--untracked-files=all').split(/\r?\n/).filter(Boolean);
assert.equal(pre.checkout,root);
assert.equal(hash(pre.patch),pre.patchSha256);
assert.equal(git('config','--local','--get','core.autocrlf'),'false');
if(mode==='apply'){
 assert.equal(git('rev-parse','HEAD'),pre.base);
 assert.equal(git('branch','--show-current'),'');
 assert.deepEqual(current(),[]);
 git('-c','core.whitespace=cr-at-eol','apply','--check','--whitespace=error',pre.patch);
 git('-c','core.whitespace=cr-at-eol','apply','--whitespace=error',pre.patch);
}
if(mode==='committed'){
 assert.equal(git('rev-parse','HEAD'),expectedCommit);
 assert.equal(git('branch','--show-current'),'integration/ch03-p1');
 assert.equal(git('show','-s','--format=%P','HEAD'),pre.base);
 const expected=pre.files.map(row=>(row.change==='add'?'A':'M')+'\t'+row.path).sort();
 assert.deepEqual(git('diff-tree','--no-commit-id','--name-status','-r','HEAD').split(/\r?\n/).sort(),expected);
 assert.deepEqual(current(),[]);
}else{
 assert.equal(git('rev-parse','HEAD'),pre.base);
 assert.equal(git('branch','--show-current'),'');
 assert.deepEqual(current(),pre.expectedStatus);
 assert.equal(git('diff','--cached','--name-only'),'');
 git('-c','core.whitespace=cr-at-eol','diff','--check');
}
for(const row of pre.files){
 const file=path.join(root,row.path);
 assert.equal(hash(file),row.afterSha256,row.path);
 assert.equal(fs.statSync(file).size,row.bytes,row.path);
 assert.equal(git('hash-object','--no-filters','--',row.path),row.rawGitBlob,row.path);
 if(mode==='committed') assert.equal(git('rev-parse','HEAD:'+row.path),row.rawGitBlob,row.path);
}
console.log(JSON.stringify({mode,checkout:root,head:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),patchSha256:pre.patchSha256,files:pre.files.length}));

