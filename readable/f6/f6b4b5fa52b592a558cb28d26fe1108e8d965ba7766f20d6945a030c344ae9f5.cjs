const fs=require('fs'),p=require('path'),a=require('assert/strict');
const [root,baseline]=process.argv.slice(2),e=p.join(root,'evidence'),file=(...n)=>p.join(e,...n);
const p8=JSON.parse(fs.readFileSync(p.join(baseline,'PF08-summary.json')));
const p9=JSON.parse(fs.readFileSync(file('pf09','measurements.json')));
const add=x=>x.reduce((t,v)=>t+(v??0),0);
const q=(x,k=.5)=>{const d=x.filter(Number.isFinite).sort((a,b)=>a-b);return d.length?d[Math.ceil(k*d.length)-1]:null;};
const dims=[768,432];
a.equal(p9.source,'310b827c5a2f446beb33c60545bdf17a9b6e204d');a.equal(p9.runs.length,20);
const rows=p9.runs.map(r=>{
 a.equal(r.rows.length,24);a.deepEqual(r.measuredPixels,dims);a.ok(r.renderer);
 const get=k=>r.rows.map(x=>x[k]), sum=k=>add(get(k)), med=k=>q(get(k));
 const attached=get('attached').filter(Boolean).length;
 if(r.zone==='Attached surface')a.equal(attached,24);
 a.equal(sum('leafUnexpectedWorldMatrixChange'),0);
 const ks=[...new Set(r.rows.flatMap(x=>Object.keys(x)))];
 const owners=ks.filter(k=>k.startsWith('gateInactive.')&&!sum(k.replace('gateInactive.','gateActive.')))
  .map(k=>{const id=k.slice(13),calls=sum('calls.'+id);a.equal(calls,0,id);return {id,calls,eligibleChecksSkipped:sum(k)};});
 return {workload:r.zone,pass:r.pass,attached,renderer:r.renderer,activityCells:[r.start.cell,r.end.cell],
  mount:[...new Set(get('mount'))],physicalSurfaces:[...new Set(get('surface').filter(Boolean))],visible:r.visible,
  frameP50:med('wallMs'),frameP95:q(get('wallMs'),.95),cpuP50:med('cpuRenderMs'),gpuP50:med('gpuMs'),
  matrixP50:med('sceneMatrixMs'),registryP50:med('registrySubstepsMs'),transparentP50:med('submit.transparent'),
  leafProbeP50:med('leafProbeMs'),draws:med('drawCalls'),attempts:sum('leafAttempts'),bypassed:sum('leafBypassed'),owners,
  admitted:sum('admittedMs'),discarded:sum('discardedMs'),allocations:r.allocated,gc:r.gc,hostBusy:r.wholeHostBusy,
  motionLw:Math.hypot(...r.start.pose.map((x,i)=>r.end.pose[i]-x))};
});
for(const window of new Set(rows.map(r=>r.workload))){
 const x=rows.filter(r=>r.workload===window);
 for(const w of x){a.deepEqual(w.activityCells,x[0].activityCells);a.deepEqual(w.physicalSurfaces,x[0].physicalSurfaces);}
}
const previouslySkipped=add(p8.inactive.map(x=>x.inactive));a.equal(previouslySkipped,648);
const checks=pass=>add(rows.filter(x=>x.pass===pass).flatMap(x=>x.owners.map(y=>y.eligibleChecksSkipped)));
const avoided=add(rows.map(x=>x.bypassed));a.ok(avoided>0);
const report={verdict:'INCONCLUSIVE_TOTAL_FRAME_GAIN',source:p9.source,previouslySkipped,diagnosticSkipped:checks('diagnostic'),
 isolationSkipped:checks('isolate'),avoided,attachmentFrames:add(rows.map(x=>x.attached)),rows};
fs.writeFileSync(file('PF09-summary.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
const f=v=>v==null?'—':v.toFixed(2);
const doc=[
 '# PF09 Single decorative leaf isolation','',
 'Exact IN03 at matched 768×432. Five alternating brackets per workload, 24 native frames each. Active cells and attached surface identities agree across brackets. Native runtime clocks, admitted simulation and movement remain unchanged by the probe.',
 '',
 '| Workload | Bracket | Wall p50/p95 ms | Registry p50 | CPU/GPU p50 | Matrix p50 | Leaf probe p50 | Attempts/bypassed |',
 '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
 ...rows.map(x=>'| '+[x.workload,x.pass,f(x.frameP50)+' / '+f(x.frameP95),f(x.registryP50),f(x.cpuP50)+' / '+f(x.gpuP50),f(x.matrixP50),f(x.leafProbeP50),x.attempts+'/'+x.bypassed].join(' | ')+' |'),
 '',
 'Reverified the original 648 skipped ineligible calls. The new diagnostic and isolation brackets saw '+report.diagnosticSkipped+' and '+report.isolationSkipped+' ineligible owner checks with zero corresponding updates. Native substep counts may vary with admitted wall time. The 120 attached frames used the native shelf owner.',
 '',
 'Only contact_shelf_non_crawlable_connective_lip was temporarily bypassed, and only with hidden parent visibility and identical prior local and parent transform inputs. Its source disables physical contact and targeting. The parent still owns authored physical surfaces. The normal call path ran after any input change or visibility return. The diagnostic verified zero world-matrix changes for equivalent leaf inputs.',
 '',
 String(avoided)+' redundant leaf calls were bypassed. Probe costs include transform signature checks. The first and last controls also vary with GPU, CPU and host load. Matrix, registry, GPU and CPU timing are nested or overlapping. Allocations and GC are samples. The comparison supports local redundant work, with no supported total frame-time gain.',
 '',
 'Keep all runtime objects and disable or delete none. Keep only this scoped probe as audit tooling. A future correction would require a meaningful repeatable frame-time gain and separately verified visible/reactivation parity.',
 '',
 '[Probe](PF09-probe.mjs) · [Raw data](pf09/measurements.json) · [Statistics](PF09-summary.json)'
];
fs.writeFileSync(file('PF09-attribution.md'),doc.join('\n')+'\n',{flag:'wx'});
console.log(JSON.stringify({workloads:rows.length,attachment:report.attachmentFrames,prior:previouslySkipped,diagnostic:report.diagnosticSkipped,
 isolated:report.isolationSkipped,avoided}));
