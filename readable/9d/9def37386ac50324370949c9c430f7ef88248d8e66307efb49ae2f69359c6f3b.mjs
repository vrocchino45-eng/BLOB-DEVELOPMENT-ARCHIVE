
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
const [root,out,base,baseRepo,baseEvidence,p1Evidence,priorBuildRoot]=process.argv.slice(2);
const read=(where,...parts)=>JSON.parse(fs.readFileSync(path.join(where,...parts),'utf8').replace(/^\uFEFF/,''));
const prior=read(baseEvidence,'native-results.json');
const logs=path.join(out,'gates');
fs.mkdirSync(logs,{recursive:true});

function run(label,args,{cwd=root,input,timeout=180000}={}) {
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,args,{cwd,windowsHide:true,env:{...process.env,NO_COLOR:'1'},stdio:['pipe','pipe','pipe']});
    const stdout=[],stderr=[];
    child.stdout.on('data',chunk=>stdout.push(chunk));
    child.stderr.on('data',chunk=>stderr.push(chunk));
    child.on('error',reject);
    child.stdin.on('error',()=>{});
    child.stdin.end(input);
    const timer=setTimeout(()=>child.kill(),timeout);
    child.on('close',(exit,signal)=>{
      clearTimeout(timer);
      const out=Buffer.concat(stdout).toString('utf8'),err=Buffer.concat(stderr).toString('utf8');
      fs.writeFileSync(path.join(logs,label+'.log'),out+err);
      const tap=Object.fromEntries([...out.matchAll(/^# (tests|pass|fail|skipped|todo) (\d+)$/gm)].map(row=>[row[1],Number(row[2])]));
      const result={label,args,exit,signal,...tap};
      console.log(JSON.stringify(result));
      resolve({...result,out,err});
    });
  });
}
const summary=({out,err,...record})=>record;

const maintained=await run('maintained-ch01-and-ch02',[...prior.maintained.args,'scripts/testCH02SiltShelfConsequence.mjs']);
assert.equal(maintained.exit,0);
assert.equal(maintained.pass,181);
assert.equal(maintained.skipped,0);
const names=text=>[...text.matchAll(/^ok \d+ - (.+)$/gm)].map(row=>row[1].trim());
const before=names(fs.readFileSync(path.join(priorBuildRoot,'..','gates','maintained-wc01-and-ch01.log'),'utf8'));
assert.equal(before.length,170);
const after=names(maintained.out);
for(const name of before) assert.ok(after.includes(name),name);
const supplemental=await Promise.all(prior.supplemental.map(row=>run(row.label,row.args)));
assert.equal(supplemental.length,9);
for(const check of supplemental) assert.equal(check.exit,0,check.label);

const hub=await run('mounted-hub',['--input-type=module','-'],{input:fs.readFileSync(path.join(p1Evidence,'reference','fixtures','p1-mounted-hub-replay.mjs'))});
assert.equal(hub.exit,0);
assert.deepEqual(JSON.parse(hub.out),read(p1Evidence,'hub-matrix.json'));
assert.equal(JSON.parse(hub.out).cases,18);

const vascularSource=String.raw`
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {exerciseVascularReadability,scenarios} from './scripts/testWC01VascularReadability.mjs';
import {VascularRhythmRouteSystem as Current} from './src/routes/VascularRhythmRouteSystem.js';
const sourcePath='src/routes/VascularRhythmRouteSystem.js';
const url=pathToFileURL(resolve(sourcePath));
const raw=execFileSync('git',['--no-optional-locks','show',process.argv[2]+':'+sourcePath],{encoding:'utf8'});
const code=raw.replace(/from\s+(['"])([^'"]+)\1/g,(_,q,id)=>'from '+JSON.stringify(id.startsWith('.')?new URL(id,url).href:import.meta.resolve(id)));
const {VascularRhythmRouteSystem:Baseline}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const summary=[];
for(const scenario of scenarios){
 const before=exerciseVascularReadability(Baseline,scenario), after=exerciseVascularReadability(Current,scenario);
 assert.deepEqual(after,before,scenario);
 summary.push({scenario,observations:before.trace.length});
}
console.log(JSON.stringify({cases:summary,observations:summary.reduce((sum,row)=>sum+row.observations,0)}));
`;
const vascular=await run('vascular-ch01-parity',['--input-type=module','-',base],{input:vascularSource});
assert.equal(vascular.exit,0);
assert.equal(JSON.parse(vascular.out).observations,986);

const historical=[];
for(const file of ['validateHC024C1CoreWorkReadability.mjs','validateHC024C2RetainedAnatomyManipulation.mjs']){
 const actual=await run(file,['scripts/'+file]);
 const baseline=await run('ch01-'+file,['scripts/'+file],{cwd:baseRepo});
 const normalize=(text,cwd)=>text.replaceAll(cwd.replaceAll('\\','/'),'<checkout>').replaceAll(cwd,'<checkout>')
   .replaceAll(cwd.replaceAll('\\','\\\\'),'<checkout>').replace(/[a-z]:[\\/]+(?=<checkout>)/gi,'').replaceAll('\r\n','\n').trim();
 assert.equal(actual.exit,baseline.exit,file);
 assert.equal(normalize(actual.out+actual.err,root),normalize(baseline.out+baseline.err,baseRepo),file);
 historical.push({file,status:actual.exit?'reproduced_baseline_exception':'pass'});
}

const buildRoot=path.join(out,'dist-verified');
const build=await run('production-build',['node_modules/vite/bin/vite.js','build','--outDir',buildRoot],{timeout:240000});
assert.equal(build.exit,0);
const inventory=root=>fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(entry=>entry.isFile()).map(entry=>{
 const name=path.join(entry.parentPath,entry.name);
 return {path:path.relative(root,name).replaceAll('\\','/'),sha256:createHash('sha256').update(fs.readFileSync(name)).digest('hex')};
}).sort((a,b)=>a.path.localeCompare(b.path));
const generatedScript=row=>/^assets\/[^/]+-[A-Za-z0-9_-]+\.js$/.test(row.path);
const staticRows=rows=>rows.filter(row=>row.path!=='index.html'&&!generatedScript(row));
const scriptRoles=rows=>rows.filter(generatedScript).map(row=>row.path.replace(/-[A-Za-z0-9_-]+\.js$/,'.js')).sort();
const oldInventory=inventory(priorBuildRoot), newInventory=inventory(buildRoot);
assert.equal(newInventory.length,541);
assert.deepEqual(scriptRoles(newInventory),scriptRoles(oldInventory));
assert.deepEqual(staticRows(newInventory),staticRows(oldInventory));
const buildComparison={fileCount:newInventory.length,unchangedStaticFiles:staticRows(newInventory).length,
  unchangedPaths:newInventory.filter(row=>oldInventory.some(old=>old.path===row.path&&old.sha256===row.sha256)).length,
  generatedScripts:newInventory.filter(generatedScript),matchedCH01ScriptRoles:true};
fs.writeFileSync(path.join(out,'build-comparison.json'),JSON.stringify(buildComparison,null,2)+'\n');
const report={base,maintained:{...summary(maintained),sharedCH01P1:170,newCH02:11},supplemental:supplemental.map(summary),
 parity:{hub:18,vascular:986},historical,build:{...summary(build),...buildComparison}};
fs.writeFileSync(path.join(out,'native-results.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({passing:maintained.pass,supplemental:supplemental.length,parity:report.parity,historical,build:buildComparison.fileCount}));
