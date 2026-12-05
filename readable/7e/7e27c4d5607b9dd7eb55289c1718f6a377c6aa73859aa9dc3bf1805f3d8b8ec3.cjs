const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict');
const e=(...n)=>p.join(q.e,...n), input=JSON.parse(fs.readFileSync(e('PF10-timings.json')));
a.equal(input.source,q.base);a.equal(input.results.length,5);
const median=x=>[...x].sort((a,b)=>a-b).reduce((v,s,i,arr)=>i===Math.floor(arr.length/2)?(arr.length%2?s:(s+arr[i-1])/2):v,0);
const spans=[
 ['Vite','script-start','vite-ready'],['Browser','browser-request','browser-ready'],
 ['Navigation','navigation-start','network-idle'],['Probe waiting','network-idle','application-probe-ready'],
 ['Scenario readiness','mount-replay-start','assertion-execution'],['18 assertions','assertion-execution','assertion-results']
];
const samples=input.results.map(r=>{
 const phases=Object.fromEntries(r.stages.map(s=>[s.phase,s]));
 const stages=Object.fromEntries(spans.map(([label,from,to])=>{
  const x=phases[from],y=phases[to];
  return [label,x&&y?{wallMs:y.ms-x.ms,nodeCpuMs:(y.cpu.user-x.cpu.user+y.cpu.system-x.cpu.system)/1e3}:null];
 }));
 return {name:r.name,outcome:r.summary?.verdict??'WRAPPER_FAILURE',assertions:r.summary?.assertions??0,stages,timeoutObserved:r.timeoutObserved,
  renderer:r.summary?.webGLRendererOnSameLaunchFlags??null,wallMs:r.wallMs,phaseRows:r.stages.length};
});
const cold=samples.filter(r=>r.name.startsWith('cold-')), warm=samples.filter(r=>r.name.startsWith('warm-')&&r.name!=='warm-seed');
const ranges=rows=>Object.fromEntries(spans.map(([key])=>{
 const vals=rows.map(r=>r.stages[key]?.wallMs).filter(x=>Number.isFinite(x));
 return [key,vals.length?{count:vals.length,min:Math.min(...vals),median:median(vals),max:Math.max(...vals)}:null];
}));
const repeat=12000, start=performance.now();
for(let i=0;i<repeat;i++)JSON.stringify({phase:'overhead-probe',ms:performance.now(),cpu:process.cpuUsage(),rss:process.memoryUsage().rss});
const sampleOverheadMs=(performance.now()-start)/repeat;
const result={verdict:'INCONCLUSIVE',source:q.base,inputPlan:['warm-seed','cold-a','warm-a','cold-b','warm-b'],
 originalFailure:'Navigation had returned before application probe wait exceeded the original effective 30-second limit. Zero recorded assertions.',
 carriedPins:input.original.invariantKeys,samples,ranges:{cold:ranges(cold),warm:ranges(warm)},
 sampleOverheadMs,overheadScope:'Node timestamp, CPU/RSS sampling and JSON formatting only. Log pipe and browser scheduling costs unmeasured.',
 note:'Bounded serialized cache trials, two per treatment. The process CPU counters exclude Chromium children. GPU backend identity is available but GPU occupancy is unmeasured.'};
const distinct=samples.filter(r=>r.assertions===18).length;
const secs=x=>x===null?'—':(x.wallMs/1000).toFixed(2);
const report=[
 '# PF10 C01 startup reliability and bounded cache attribution','',
 'Audit for release reliability. IN04 '+q.base+'. Preserve PF09, game scheduling, timing, rendering quality, physics, browser pins, assertions and timeouts. Allowed scope is phase instrumentation and Vite cache-warmth comparison in isolated test execution. Keep timing and readiness owners. Delete or disable none. The renderer, runtime and C01 case stayed unchanged in source. Ordinary visual and feel targets remain governed by IN04.','',
 'The retained Wave 13 failure stopped in the application probe wait after navigation, before scenario mount readiness and assertions. The original suite passes the timeout object in the argument position of Playwright waitForFunction, which is consistent with the observed default 30-second wait. No timeout was altered. The original retry passed all 18 assertions. The new stage samples retain process-relative times and distinguish Vite, browser launch, navigation, app probe visibility, staged mount readiness and assertion execution.','',
 '| Trial | Vite (s) | Browser (s) | Navigation (s) | Probe wait (s) | Mount readiness (s) | Assertions (s) | Passed |','| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
 ...samples.map(r=>'| '+r.name+' | '+spans.map(([k])=>secs(r.stages[k])).join(' | ')+' | '+r.assertions+' |'),
 '',
 distinct+' of 5 trials obtained the original 18 C01 assertions. The seed warms the named cache; two alternating cold/warm brackets measure the same source and launcher. Small sample size and overlapping Vite, browser and host costs leave cache attribution inconclusive. CPU values are Node process counters, outside Chromium CPU/GPU occupancy. The pinned software WebGL renderer is recorded by every completed wrapper. A '+repeat+'-sample local formatting/measurement probe averaged '+sampleOverheadMs.toFixed(4)+' ms per stage record. Console I/O and native browser scheduling costs are unmeasured. No data supports a scheduler, render quality or timeout change.','',
 'Acceptance evidence keeps failed and successful original attempts, phase counts, workload identity, input pins and fixed regression conditions. Re-run longer paired trials with isolated Chromium-process and system counters before any causal startup optimization. Keep PF09 as a separate hidden-object audit.','',
 '[Stage telemetry](PF10-qualification.json) · [Matched trials](PF10-timings.json) · [Instrument](PF10-stage-hooks.mjs)',''
].join('\n');
fs.writeFileSync(e('PF10-qualification.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
fs.writeFileSync(e('PF10-report.md'),report,{flag:'wx'});
console.log(JSON.stringify({trials:samples.length,passed:distinct,ranges:result.ranges,sampleOverheadMs}));