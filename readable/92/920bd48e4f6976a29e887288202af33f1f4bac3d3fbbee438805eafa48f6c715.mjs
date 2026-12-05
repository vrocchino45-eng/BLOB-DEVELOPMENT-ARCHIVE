
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
const [root,out,base,baseRepo,baseEvidence,wc01Evidence]=process.argv.slice(2);
const read=(folder,file)=>JSON.parse(fs.readFileSync(path.join(folder,file),'utf8').replace(/^\uFEFF/,''));
const prior=read(baseEvidence,'native-results.json');
const logs=path.join(out,'gates');
fs.mkdirSync(logs,{recursive:true});
function run(label,args,{cwd=root,input,timeout=240000}={}){
 return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,args,{cwd,windowsHide:true,env:{...process.env,NO_COLOR:'1'},stdio:['pipe','pipe','pipe']});
  const chunks=[],errors=[];
  child.stdout.on('data',chunk=>chunks.push(chunk));
  child.stderr.on('data',chunk=>errors.push(chunk));
  child.on('error',reject);
  child.stdin.on('error',()=>{});
  child.stdin.end(input);
  const timer=setTimeout(()=>child.kill(),timeout);
  child.on('close',(exit,signal)=>{
   clearTimeout(timer);
   const stdout=Buffer.concat(chunks).toString('utf8'),stderr=Buffer.concat(errors).toString('utf8');
   fs.writeFileSync(path.join(logs,label+'.log'),stdout+stderr);
   const tap=Object.fromEntries([...stdout.matchAll(/^# (tests|pass|fail|skipped|todo) (\d+)$/gm)].map(row=>[row[1],Number(row[2])]));
   const result={label,args,exit,signal,...tap};
   console.log(JSON.stringify(result));
   resolve({result,stdout,stderr});
  });
 });
}
const calibration=await run('focused-ch03',['--test','--test-reporter=tap','scripts/testCH03GraveRecoilSettling.mjs']);
assert.equal(calibration.result.exit,0);
assert.equal(calibration.result.pass,29);
const suite=await run('maintained-ch02-and-ch03',[...prior.maintained.args,'scripts/testCH03GraveRecoilSettling.mjs']);
assert.equal(suite.result.exit,0);
assert.equal(suite.result.pass,210);
assert.equal(suite.result.skipped,0);
const names=output=>[...output.matchAll(/^ok \d+ - (.+)$/gm)].map(row=>row[1].trim());
const oldNames=names(fs.readFileSync(path.join(baseEvidence,'gates','maintained-ch01-and-ch02.log'),'utf8'));
assert.equal(oldNames.length,181);
const newNames=names(suite.stdout);
for(const name of oldNames) assert.ok(newNames.includes(name),name);
const checks=await Promise.all(prior.supplemental.map(row=>run(row.label,row.args)));
assert.equal(checks.length,9);
for(const check of checks) assert.equal(check.result.exit,0,check.result.label);
const hub=await run('mounted-hub',['--input-type=module','-'],{input:fs.readFileSync(path.join(wc01Evidence,'reference','fixtures','p1-mounted-hub-replay.mjs'))});
assert.equal(hub.result.exit,0);
assert.deepEqual(JSON.parse(hub.stdout),read(wc01Evidence,'hub-matrix.json'));
assert.equal(JSON.parse(hub.stdout).cases,18);

const historic=[
 'validateHC016FGraveRoundtrip','validateHC031A1GraveIIOctaveResonance','validateHC031BGraveIIResonanceGameplay',
 'validateHC024C1CoreWorkReadability','validateHC024C2RetainedAnatomyManipulation'
];
const historical=[];
const normalize=(text,cwd)=>text.replaceAll(cwd.replaceAll('\\','/'),'<checkout>').replaceAll(cwd,'<checkout>')
 .replaceAll(cwd.replaceAll('\\','\\\\'),'<checkout>').replace(/\r\n/g,'\n').trim();
for(const name of historic){
 const args=['scripts/'+name+'.mjs'];
 const after=await run(name,args),before=await run('ch02-'+name,args,{cwd:baseRepo});
 assert.equal(after.result.exit,before.result.exit,name);
 assert.equal(normalize(after.stdout+after.stderr,root),normalize(before.stdout+before.stderr,baseRepo),name);
 historical.push({name,exit:after.result.exit,status:after.result.exit?'reproduced_ch02_p1_exception':'pass'});
}

const outDir=path.join(out,'dist-verified');
const build=await run('production-build',['node_modules/vite/bin/vite.js','build','--outDir',outDir]);
assert.equal(build.result.exit,0);
const manifest=root=>fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(row=>row.isFile()).map(row=>{
 const file=path.join(row.parentPath,row.name);
 return { path:path.relative(root,file).replaceAll('\\','/'),sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex') };
}).sort((a,b)=>a.path.localeCompare(b.path));
const before=manifest(path.join(baseEvidence,'dist-verified'));
const next=manifest(outDir);
const generated=row=>/^assets\/[^/]+-[A-Za-z0-9_-]+\.js$/.test(row.path);
const statics=rows=>rows.filter(row=>row.path!=='index.html'&&!generated(row));
const scriptRoles=rows=>rows.filter(generated).map(row=>row.path.replace(/-[A-Za-z0-9_-]+\.js$/,'.js')).sort();
assert.equal(next.length,541);
assert.deepEqual(statics(next),statics(before));
assert.deepEqual(scriptRoles(next),scriptRoles(before));
const buildComparison={...build.result,files:next.length,unchangedStaticFiles:statics(next).length,
 generatedScripts:next.filter(generated),matchedCH02ScriptRoles:true};
fs.writeFileSync(path.join(out,'build-comparison.json'),JSON.stringify(buildComparison,null,2)+'\n');
const report={base,focused:calibration.result,maintained:{...suite.result,sharedCH02P1:181,newCH03:29},supplemental:checks.map(check=>check.result),
 mountedHub:18,historical,build:buildComparison};
fs.writeFileSync(path.join(out,'native-results.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({focused:29,maintained:210,supplemental:9,mountedHub:18,build:next.length,historical}));
