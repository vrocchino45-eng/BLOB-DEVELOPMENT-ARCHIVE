const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),c=require('child_process'),a=require('assert/strict'),u=require('url');
const e=(...n)=>p.join(q.e,...n), {pathToFileURL}=u;
const hook=pathToFileURL(e('PF10-stage-hooks.mjs')).href;
const output=e('pf10');
fs.mkdirSync(output,{recursive:true});
const work=q.root+'/pf10', old=q.prev+'/ci08/scripts/verifyCI05Chromium.mjs';
const trialPlan=[
  ['warm-seed','warm-shared',true],['cold-a','cold-a',true],['warm-a','warm-shared',true],
  ['cold-b','cold-b',true],['warm-b','warm-shared',true]
];
const results=[];
for (const [name,cache,instrumented] of trialPlan){
 const dir=p.join(output,name);
 a.ok(!fs.existsSync(dir),name);
 const start=performance.now(), env={...process.env,NODE_OPTIONS:'--import='+hook,BLOB_PF10_CACHE:p.join(output,'vite-'+cache)};
 const run=c.spawnSync(process.execPath,[old,dir],{cwd:work,env,encoding:'utf8',timeout:270000,maxBuffer:16e6,windowsHide:true});
 const wallMs=performance.now()-start;
 const stderr=(run.stderr??'').replaceAll(q.root,'<wave14>').replaceAll(q.prev,'<wave13>');
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(p.join(dir,'wrapper.log'),(run.stdout??'')+stderr+(run.error?.message??''),{flag:'wx'});
 const file=p.join(dir,'summary.json'), log=p.join(dir,'browser.log');
 const text=fs.existsSync(log)?fs.readFileSync(log,'utf8'):'';
 const stages=text.split(/\r?\n/).filter(s=>s.startsWith('[PF10]')).map(s=>JSON.parse(s.slice(6)));
 const summary=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null;
 const record={name,cache,instrumented,wallMs,exitCode:run.status,summary,stages,timeoutObserved:/Timeout/.test(text+stderr)};
 console.log(JSON.stringify({name,outcome:summary?.verdict??'WRAPPER_FAILURE',assertions:summary?.assertions??0,stages:stages.map(s=>s.phase),wallMs}));
 results.push(record);
 fs.writeFileSync(p.join(dir,'stages.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
}
const start=JSON.parse(fs.readFileSync(e('preflight.json'))).c01;
fs.writeFileSync(e('PF10-timings.json'),JSON.stringify({verdict:'MEASURED',source:q.base,original:start,results,phaseTiming:'Node monotonic execution and cumulative process CPU paired with pinned browser WebGL renderer identification. No GPU timer in this probe.',guard:'Unchanged C01 wrapper and assertions, unchanged navigation and readiness limits.'},null,2)+'\n',{flag:'wx'});
