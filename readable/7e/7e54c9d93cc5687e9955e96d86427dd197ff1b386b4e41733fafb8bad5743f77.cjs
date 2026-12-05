const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [repo,archive,out]=process.argv.slice(1);
fs.mkdirSync(out,{recursive:true});
const dist=path.join(out,'dist');
const run=spawnSync(process.execPath,['node_modules/vite/bin/vite.js','build','--outDir',dist],{cwd:repo,encoding:'utf8',maxBuffer:16*1024*1024,timeout:240000});
fs.writeFileSync(path.join(out,'build.log'),(run.stdout??'')+(run.stderr??'')+(run.error?.message??''));
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function inventory(dir){
 return Object.fromEntries(fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>{
  const file=path.join(x.parentPath,x.name);return [path.relative(dir,file).replaceAll('\\','/'),hash(file)];
 }));
}
const result={timeoutSeconds:240,status:run.status,error:run.error?.code??null,byteParity:false};
try{
 if(run.status!==0)throw new Error('Pinned production build failed');
 const a=inventory(archive),b=inventory(dist);
 result.files=Object.keys(a).length;
 assert.deepEqual(b,a);result.byteParity=true;
}catch(error){result.failure=error.message.slice(0,300);process.exitCode=1;}
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(result,null,2)+'\n');
console.log(result);
