const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict');
const e='E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence',data=JSON.parse(fs.readFileSync(p.join(e,'pf07','measurements.json')));
a.equal(data.source,'18491dcdd608d5e06868a7da573de106ba25647d');a.equal(data.runs.length,12);
const sum=v=>v.filter(Number.isFinite).reduce((s,x)=>s+x,0);
const stats=v=>{const s=v.filter(Number.isFinite).sort((a,b)=>a-b);const at=q=>s[Math.ceil(q*s.length)-1]??null;return {count:s.length,p50:at(.5),p95:at(.95)};};
const rows=data.runs.map(run=>{
 const {rows:s}=run;a.equal(s.length,24);
 if(run.zone==='Attached surface')a.equal(s.filter(r=>r.attached).length,24);
 const stat=k=>stats(s.map(r=>r[k]));
 const move=Math.hypot(...s.at(-1).position.map((v,i)=>v-s[0].position[i]));
 return {zone:run.zone,pass:run.pass,renderer:run.renderer,viewport:run.measuredPixels,visible:run.visible,
 frame:stat('wallMs'),cpuRender:stat('cpuRenderMs'),gpu:stat('gpuMs'),registry:stat('registrySubstepsMs'),matrix:stat('sceneMatrixMs'),
 activeSystems:stat('ran'),skippedSystems:stat('skipped'),draws:stat('drawCalls'),transparent:stat('draw.transparent'),
 transparentCpu:stat('submit.transparent'),hiddenMatrixCalls:stat('matrix.hiddenCalls'),hiddenDirty:stat('matrix.hiddenDirty'),
 admittedMs:sum(s.map(x=>x.admittedMs)),discardedMs:sum(s.map(x=>x.discardedMs)),slices:stat('slices'),
 gc:run.gc.length,allocatedSampleBytes:sum(Object.values(run.allocated)),wholeHostBusy:run.wholeHostBusy,
 attachedFrames:s.filter(r=>r.attached).length,stagedAttachment:run.attachProof,displacementLw:move};
});
const fmt=x=>x==null?'—':Number(x).toFixed(1);
const table=rows.map(r=>'| '+[r.zone,r.pass,fmt(r.frame.p50)+' / '+fmt(r.frame.p95),fmt(r.cpuRender.p50),fmt(r.gpu.p50),fmt(r.registry.p50),fmt(r.matrix.p50),fmt(r.hiddenMatrixCalls.p50),r.draws.p50,r.attachedFrames,fmt(r.admittedMs)+' / '+fmt(r.discardedMs)].join(' | ')+' |').join('\n');
const doc=`# PF07-A1 · Scheduler and scene traversal

Twelve 24-frame trials ran on exact promoted IN02, at unchanged 768×432 resolution and one hardware renderer. Each scenario alternated ordinary control, a diagnostic that counts matrix calls and brackets transparent submission, then another control. This diagnoses cost locations and also introduces measurement overhead. It does not simulate an optimization. The native registry and simulation clocks remained in use.

| Scenario | Pass | Frame p50/p95 ms | Render CPU p50 | GPU p50 | Registry p50 | Scene matrix p50 | Hidden matrix calls p50 | Draws p50 | Attached frames | Admitted/discarded ms |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
${table}

The native owner accepted attachment on the authored Silt entry sediment shelf in all three brackets, with a low tangential stick input. The raw report records actual pose displacement and retained attachment. The initial pose and membrane layout are staged. This is a physical scheduler workload, not a player acceptance claim.

Hidden nodes do receive hundreds of matrix calls in the diagnostic frames. Ordinary whole-scene matrix brackets were around two ms at p50, while registry execution and GPU elapsed time were substantially larger. Control repeats moved with high whole-host utilization. The measurements support a mixed scheduler/render workload, with little evidence that hidden matrix propagation alone dominates. GPU elapsed and CPU render submission overlap. Matrix timings are nested in render, and registry timings contain registered updates. Transparent CPU brackets and draw counts describe workload, and allocation/GC are sampled observations.

The smallest justified follow-up is to bracket one named inactive presentation subtree and one named active registry owner in the same captured attach/locomotion replay. A later isolation could skip a redundant presentation-only matrix update after proving that attachment, targeting, culling and later reactivation have identical inputs before and after. Defer scheduler changes and mote batching pending that test.

[Probe](PF07-probe.mjs) · [Raw matrix and native timing](pf07/measurements.json)
`;
fs.writeFileSync(p.join(e,'PF07-attribution.md'),doc,{flag:'wx'});
fs.writeFileSync(p.join(e,'PF07-summary.json'),JSON.stringify({source:data.source,rows,verdict:'MEASURED_MIXED_WORKLOAD'},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(rows.filter(r=>r.attachedFrames).map(x=>({pass:x.pass,attached:x.attachedFrames,delta:x.displacementLw,hidden:x.hiddenMatrixCalls.p50}))));
