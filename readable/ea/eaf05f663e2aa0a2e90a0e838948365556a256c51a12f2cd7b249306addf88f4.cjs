const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),c=require('child_process'),a=require('assert/strict'),u=require('url');
const e=(...n)=>p.join(q.root,"evidence",...n), {pathToFileURL}=u;
const hook=pathToFileURL(e('PF11-stage-hooks.mjs')).href;
const output=e('pf11');
fs.mkdirSync(output,{recursive:true});
const work=q.root+'/pf11', old=q.prev+'/ci09/scripts/verifyCI05Chromium.mjs';
const trialPlan=[
  ['warm-seed','warm-shared',true],['warm-a','warm-shared',true],['warm-b','warm-shared',true],['warm-c','warm-shared',true]
];
const results=[];
for (const [name,cache,instrumented] of trialPlan){
 const dir=p.join(output,name);
 a.ok(!fs.existsSync(dir),name);
 const start=performance.now(), env={...process.env,NODE_OPTIONS:'--import='+hook,BLOB_PF11_CACHE:p.join(output,'vite-'+cache)};
 const run=c.spawnSync(process.execPath,[old,dir],{cwd:work,env,encoding:'utf8',timeout:270000,maxBuffer:16e6,windowsHide:true});
 const wallMs=performance.now()-start;
 const stderr=(run.stderr??'').replaceAll(q.root,'<wave14>').replaceAll(q.prev,'<wave13>');
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(p.join(dir,'wrapper.log'),(run.stdout??'')+stderr+(run.error?.message??''),{flag:'wx'});
 const file=p.join(dir,'summary.json'), log=p.join(dir,'browser.log');
 const text=fs.existsSync(log)?fs.readFileSync(log,'utf8'):'';
 const stages=text.split(/\r?\n/).filter(s=>s.startsWith('[PF11]')).map(s=>JSON.parse(s.slice(6)));
 const summary=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null;
 const record={name,cache,instrumented,wallMs,exitCode:run.status,summary,stages,timeoutObserved:/Timeout/.test(text+stderr)};
 console.log(JSON.stringify({name,outcome:summary?.verdict??'WRAPPER_FAILURE',assertions:summary?.assertions??0,stages:stages.map(s=>s.phase),wallMs}));
 results.push(record);
 fs.writeFileSync(p.join(dir,'stages.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
}
const start=JSON.parse(fs.readFileSync(p.join(q.prev,'evidence','PF10-timings.json'))).original;
fs.writeFileSync(e('PF11-timings.json'),JSON.stringify({verdict:'MEASURED',source:q.base,original:start,results,phaseTiming:'Node monotonic execution and cumulative process CPU paired with pinned browser WebGL renderer identification. No GPU timer in this probe.',guard:'Unchanged C01 wrapper and assertions, unchanged navigation and readiness limits.'},null,2)+'\n',{flag:'wx'});
