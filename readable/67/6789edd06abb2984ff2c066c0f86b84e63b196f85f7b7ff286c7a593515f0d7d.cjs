const a=require('node:assert/strict'),p=require('node:path'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const [root,out,parent]=process.argv.slice(2);
const files=['.github/workflows/blob-ci03.yml','scripts/ci02-verify.mjs','BLOB_BOT_SERIES1/director/numerics/NF02-contract.json',
  'BLOB_BOT_SERIES1/director/numerics/NF02-contract.test.mjs','BLOB_BOT_SERIES1/director/numerics/NF02-verify.mjs',
  'BLOB_BOT_SERIES1/director/numerics/PI04-reference.mjs','BLOB_BOT_SERIES1/director/numerics/PI04-reference.test.mjs'];
const git=(...args)=>cp.execFileSync('git',['-C',root,...args],{windowsHide:true,maxBuffer:12e6});
const gitText=(...args)=>git(...args).toString('utf8').trimEnd();
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
a.equal(gitText('rev-parse','HEAD'),parent);
a.deepEqual(gitText('status','--porcelain','-uall').split(/\r?\n/).map(x=>x.slice(3)).sort(),files.sort());
git('add','--',...files);git('diff','--cached','--check');
const fileRows=files.map(path=>({path,sha256:sha(fs.readFileSync(p.join(root,path)))}));
for(const f of fileRows)a.equal(sha(git('cat-file','blob',':'+f.path)),f.sha256);
git('commit','-m','ci: validate the Wave 08 numerical contract and PI04 reference');
const head=gitText('rev-parse','HEAD');
a.equal(gitText('status','--porcelain','-uall'),'');
fs.writeFileSync(p.join(out,'CI03-candidate.json'),JSON.stringify({branch:'candidate/ci03-i1',head,base:parent,files:fileRows},null,2)+'\n');
console.log(head);