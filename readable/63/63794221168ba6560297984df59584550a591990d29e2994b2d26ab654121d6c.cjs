const fs=require('fs'),p=require('path'),a=require('assert/strict');
const e=p.join(__dirname,'evidence'), path=(...x)=>p.join(e,...x);
const data=JSON.parse(fs.readFileSync(path('pf08','measurements.json')));
a.equal(data.source,'18491dcdd608d5e06868a7da573de106ba25647d');a.equal(data.runs.length,12);
const quantile=(xs,q=.5)=>{const ys=xs.filter(Number.isFinite).sort((a,b)=>a-b);return ys.length?ys[Math.ceil(ys.length*q)-1]:null;};
const sum=xs=>xs.reduce((s,x)=>s+(x??0),0);
const number=x=>x==null?'—':x.toFixed(2);
const rows=data.runs.map(x=>{
 a.equal(x.rows.length,24);a.deepEqual(x.measuredPixels,[768,432]);
 const samples=k=>x.rows.map(v=>v[k]);const at=k=>quantile(samples(k));
 const attached=x.rows.filter(y=>y.attached).length;
 if(x.zone==='Attached surface')a.equal(attached,24);
 const names=[...new Set(x.rows.flatMap(row=>Object.keys(row)))];
 const hiddenRoots=names.filter(k=>k.startsWith('hiddenRootMs.')).map(k=>({name:k.slice(13),
   calls:sum(samples(k.replace('hiddenRootMs.','hiddenRootCalls.'))),totalMs:sum(samples(k))})).sort((a,b)=>b.totalMs-a.totalMs);
 const owners=names.filter(k=>k.startsWith('gateInactive.')).map(k=>{
   const id=k.slice(13), inactive=sum(samples(k)),active=sum(samples('gateActive.'+id)), calls=sum(samples('calls.'+id));
   if(!active)a.equal(calls,0,id);
   return {id,inactive,active,calls,totalUpdateMs:sum(samples('ownerMs.'+id)),gateTotalMs:sum(samples('gateMs.'+id))};
 });
 return {zone:x.zone,pass:x.pass,setup:x.attachProof,renderer:x.renderer,pixels:x.measuredPixels,frames:x.rows.length,
   p50:at('wallMs'),p95:quantile(samples('wallMs'),.95),registry:at('registrySubstepsMs'),cpu:at('cpuRenderMs'),
   gpu:at('gpuMs'),gpuSamples:samples('gpuMs').filter(Number.isFinite).length,matrix:at('sceneMatrixMs'),
   hidden:at('matrix.hiddenCalls'),draws:at('drawCalls'),transparent:at('submit.transparent'),
   attached,displacement:Math.hypot(...x.start.pose.map((v,i)=>v-x.end.pose[i])),visible:x.visible,
   admitted:sum(samples('admittedMs')),discarded:sum(samples('discardedMs')),catchup:x.rows.filter(r=>r.slices>1).length,
   hostBusy:x.wholeHostBusy,allocationSamples:x.allocated,gc:x.gc,owners,hiddenRoots};
});
const diagnosis=rows.filter(x=>x.pass==='diagnostic');
const inactive=diagnosis.flatMap(x=>x.owners.filter(o=>o.active===0).map(o=>({zone:x.zone,...o})));
a.ok(inactive.length);a.equal(new Set(rows.map(x=>x.renderer)).size,1);
const proof={source:data.source,verdict:'INCONCLUSIVE_SINGLE_CAUSE',rows,inactive};
fs.writeFileSync(path('PF08-summary.json'),JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
const lines=[
 '# PF08-A1 Registry and rendering isolation','',
 'Exact IN02. Four native workloads with control → diagnostic → control at 768×432. Each bracket scored 24 frames after warm-up. All 72 attached frames used the native owner on the Silt entry sediment shelf.','',
 '| Workload | Bracket | Frame p50/p95 | Registry p50 | Render CPU/GPU p50 | Matrix p50 | Hidden matrix calls | Admitted/discarded ms |',
 '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
 ...rows.map(x=>'| '+[x.zone,x.pass,number(x.p50)+' / '+number(x.p95),number(x.registry),number(x.cpu)+' / '+number(x.gpu),number(x.matrix),number(x.hidden),number(x.admitted)+' / '+number(x.discarded)].join(' | ')+' |'),'',
 '| Workload | Ineligible owner | Eligibility checks | Update calls | Total gate ms |','| --- | --- | ---: | ---: | ---: |',
 ...inactive.map(x=>'| '+[x.zone,x.id,x.inactive,x.calls,number(x.gateTotalMs)].join(' | ')+' |'),'',
 'The measured inactive owners skipped their updates. The largest measured hidden-root bracket per diagnostic run is below. Durations include descendants and instrumentation.',
 ...diagnosis.map(x=>'- '+x.zone+' — '+(x.hiddenRoots.length?x.hiddenRoots.slice(0,3).map(t=>t.name+' '+t.calls+' calls, '+number(t.totalMs)+' ms total').join(', '):'no invisible top-level root calls recorded')+'.'),'',
 'The mixed registry/render finding in PF03–PF07 still holds. Hidden transforms are observable, but the aggregate matrix bracket is small next to registry and GPU time. CPU submission, GPU work, and simulation clocks overlap. Matrix and draw brackets are nested. Allocation and GC are sampled and host load varies. Timing wrappers add overhead. These short matched workloads provide no defensible single bottleneck.','',
 'Keep the scheduler, render pipeline and quality. Delete or disable no subsystem. Quarantine profiling hooks in the development harness. The smallest follow-up is one measured hidden subtree with verified absence of physics, targeting, culling and reactivation consumers. Compare redundant propagation in that subtree only, restore it, and verify reactivation and owner-state parity before deciding whether to change production.','',
 '[Probe](PF08-probe.mjs) · [Summary](PF08-summary.json) · [Raw](pf08/measurements.json)'
];
fs.writeFileSync(path('PF08-attribution.md'),lines.join('\n')+'\n',{flag:'wx'});
console.log(JSON.stringify({total:rows.length,attached:sum(rows.map(x=>x.attached)),inactive,verdict:proof.verdict}));
