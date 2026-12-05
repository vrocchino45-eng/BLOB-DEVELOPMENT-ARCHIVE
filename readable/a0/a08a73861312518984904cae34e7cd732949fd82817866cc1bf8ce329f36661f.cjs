const fs=require('fs'),p=require('path'),a=require('assert/strict');
const e=p.join(__dirname,'evidence'),r=JSON.parse(fs.readFileSync(p.join(e,'PF11-timings.json')));
a.equal(r.results.length,4);
const pairs=[
 ['Vite','script-start','vite-ready'],['Browser launch','browser-request','browser-ready'],
 ['Main response','main-fetch-start','main-response-received'],['Navigation','navigation-start','network-idle'],
 ['App probe','network-idle','application-probe-ready'],['Scenario mount readiness','mount-replay-start','assertion-execution'],
 ['Scenario assertions','assertion-execution','assertion-results']
];
const rows=r.results.map(item=>{
 const phases=Object.fromEntries(item.stages.map(stage=>[stage.phase,stage]));
 const timing=Object.fromEntries(pairs.map(([name,first,last])=>{
  const a=phases[first],b=phases[last];
  return [name,a&&b?{wallMs:b.ms-a.ms,cpuMs:(b.cpu.user-a.cpu.user+b.cpu.system-a.cpu.system)/1000}:null];
 }));
 return {name:item.name,verdict:item.summary?.verdict??'WRAPPER_FAILURE',assertions:item.summary?.assertions??0,
  phases:timing,phaseCount:item.stages.length,wallMs:item.wallMs,backend:item.summary?.webGLRendererOnSameLaunchFlags,
  timeoutObserved:item.timeoutObserved};
});
const conditions=rows.slice(1);
const range=values=>values.length?{n:values.length,min:Math.min(...values),median:[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)],max:Math.max(...values)}:null;
const n=10000,start=performance.now();
for(let i=0;i<n;i++)JSON.stringify({phase:'calibration',ms:performance.now(),cpu:process.cpuUsage(),rss:process.memoryUsage().rss});
const overhead=(performance.now()-start)/n, measured=conditions.filter(x=>x.assertions===18).length;
const record={verdict:'INCONCLUSIVE',source:r.source,matchedTrials:conditions.length,successfulMatched:measured,rows,
 distribution:Object.fromEntries(pairs.map(([key])=>[key,range(conditions.map(row=>row.phases[key]?.wallMs).filter(Number.isFinite))])),
 instrumentationOverheadMsPerSample:overhead,overheadScope:'Node timestamp, CPU/RSS sampling and formatting. Console pipe and browser scheduling overhead unmeasured.',
 controlledHypothesis:'Delayed Vite main module response versus later native app readiness in the pinned C01 browser path.',
 retainedOriginalTimeout:r.original.fail,retainedOriginalRetry:r.original.retry,
 finding:'A small matched sample documents stage times. It cannot establish the cause of the earlier sporadic timeout.'};
fs.writeFileSync(p.join(e,'PF11-qualification.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
const number=x=>x?(x.wallMs/1000).toFixed(2):'—';
const report=[
 '# PF11 C01 application-readiness phase attribution','',
 'Audit for M01 release reliability. Scope is diagnostic instrumentation on exact promoted IN05. Preserve PF09/10, browser pins, existing timeouts, 18 assertions, render profile and native scheduling. Keep application readiness and simulation ownership. Delete or disable none. Quarantine hook and caches. No production optimization. Visual and feel target is unchanged.','',
 'The bounded hypothesis was delay before delivery of the routed main module versus later readiness. One run warms a shared Vite cache; three subsequent trials use the same browser profile and pinned C01 workload. Module timings measure the requested server response. They overlap navigation. Application probe visibility, scenario mounts and the 18 assertion outcomes remain separate.','',
 '| Trial | Vite (s) | Browser (s) | Main response (s) | Navigation (s) | App probe (s) | Scenario readiness (s) | Assertions (s) | Passed |',
 '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
 ...rows.map(row=>'| '+row.name+' | '+pairs.map(([key])=>number(row.phases[key])).join(' | ')+' | '+row.assertions+' |'),
 '', measured+' of '+conditions.length+' scored runs passed 18 assertions. Source, timings and failed history are retained. Node process CPU does not include Chromium. The actual WebGL backend is recorded and GPU occupancy is unmeasured. The local instrumentation sampling/formatting cost was '+overhead.toFixed(4)+' ms per record, excluding console and browser overhead. A limited set of normal runs supplies no causal attribution for the prior intermittent timeout.','',
 'The first PF11 driver stopped before starting a browser due to its missing local evidence-directory binding. Only that driver path was corrected. Existing C01 logic, arguments and timeout behavior were preserved. Acceptance is a phase-resolved witness and unweakened regression. Next pass may isolate module-cache, runtime boot and renderer startup with independent browser-side counters if another incident supplies a matching failure.','',
 '[Phase record](PF11-qualification.json) · [Raw timings](PF11-timings.json) · [Hook](PF11-stage-hooks.mjs)',''
].join('\n');
fs.writeFileSync(p.join(e,'PF11-report.md'),report,{flag:'wx'});
console.log(JSON.stringify({result:record.verdict,matched:measured,of:conditions.length,measured:overhead}));
