const a=require('node:assert/strict'), fs=require('node:fs'), p=require('node:path'), cp=require('node:child_process'), c=require('node:crypto');
const [root,out]=process.argv.slice(2);
const g=(...args)=>cp.execFileSync('git',['-C',root,...args],{windowsHide:true,maxBuffer:24e6});
const text=(...args)=>g(...args).toString('utf8').trimEnd();
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const evidence=JSON.parse(fs.readFileSync(p.join(out,'UI03-source.json')));
const sources=evidence.files.map(row=>row.path);
a.equal(text('rev-parse','HEAD'),evidence.parent);
a.deepEqual(text('status','--porcelain','-uall').split(/\r?\n/).map(row=>row.slice(3)).sort(),sources.sort());
a.match(fs.readFileSync(p.join(out,'UI03-focused.tap'),'utf8'),/^# pass 5$/m);
a.match(fs.readFileSync(p.join(out,'UI03-build.log'),'utf8'),/built in/);
for(const f of evidence.files)a.equal(sha(fs.readFileSync(p.join(root,f.path))),f.sha256);
g('add','--',...sources);g('diff','--cached','--check');
g('commit','-m','feat(ui03): publish shared read-only player information');
const checkpoint=text('rev-parse','HEAD');
for(const f of evidence.files)a.equal(sha(g('cat-file','blob',checkpoint+':'+f.path)),f.sha256);
a.equal(text('status','--porcelain','-uall'),'');
g('branch','candidate/ui03-source',checkpoint);
const top='BLOB_BOT_SERIES1/director';
const edit=(name,replacements)=>{
 const file=p.join(root,top,name);let source=fs.readFileSync(file,'utf8');
 for(const [from,to] of replacements){a.ok(source.includes(from),'Missing tooling anchor '+name);source=source.replace(from,to);}
 fs.writeFileSync(file,source);
};
edit('scenario-contract.mjs',[
 [`const scenarioCheckpoints = Object.freeze({ 1: CHECKPOINT, 2: ACTIVE_CHECKPOINT });`,
  `export const UI03_CHECKPOINT = '${checkpoint}';
const scenarioCheckpoints = Object.freeze({ 1: CHECKPOINT, 2: ACTIVE_CHECKPOINT, 3: UI03_CHECKPOINT });`],
 ['revision: oneOf(1, 2),','revision: oneOf(1, 2, 3),'],
 ['  const errors = [];\n  if (!validateShape',`  if (scenario?.revision === 3 && scenario.build?.checkpoint !== UI03_CHECKPOINT) {
    return { status: 'INVALID_SETUP', code: 'UNSUPPORTED_UI03_CHECKPOINT', errors: ['Revision 3 is scoped to the explicitly admitted UI03 checkpoint'] };
  }
  const errors = [];
  if (!validateShape`]
]);
edit('handoff.mjs',[
 ["import {ACTIVE_CHECKPOINT,loadScenario}","import {ACTIVE_CHECKPOINT,UI03_CHECKPOINT,loadScenario}"],
 ['const [outputArg,flag]=process.argv.slice(2);',
  `const [outputArg,flag,revisionFlag]=process.argv.slice(2);
assert.ok(revisionFlag === undefined || revisionFlag === '--ui03-revision-3', 'Unsupported Director admission option');
const readmittedUI = revisionFlag === '--ui03-revision-3';
const checkpoint = readmittedUI ? UI03_CHECKPOINT : ACTIVE_CHECKPOINT;
const scenarioFolder = readmittedUI ? './scenarios/ui03-revision-3/' : './scenarios/';`],
 ['const build=readBuildIdentity(root,ACTIVE_CHECKPOINT), admission=buildCompatibility(build,ACTIVE_CHECKPOINT);',
  'const build=readBuildIdentity(root,checkpoint), admission=buildCompatibility(build,checkpoint);'],
 ["new URL('./scenarios/'+id+'.json',import.meta.url)","new URL(scenarioFolder+id+'.json',import.meta.url)"]
]);
const scenarioDir=p.join(root,top,'scenarios/ui03-revision-3');
fs.mkdirSync(scenarioDir);
for(const layout of ['deep','balanced','membrane']){
 const filename=layout+'.json';
 const body=JSON.parse(fs.readFileSync(p.join(root,top,'scenarios',filename),'utf8'));
 body.revision=3; body.build.checkpoint=checkpoint;
 fs.writeFileSync(p.join(scenarioDir,filename),JSON.stringify(body,null,2)+'\n',{flag:'wx'});
}
const manifest={...evidence,checkpoint,authoritativeParent:evidence.parent,scope:'Local candidate source commit only; promotion conditional.'};
fs.writeFileSync(p.join(out,'UI03-source-candidate.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(checkpoint);
