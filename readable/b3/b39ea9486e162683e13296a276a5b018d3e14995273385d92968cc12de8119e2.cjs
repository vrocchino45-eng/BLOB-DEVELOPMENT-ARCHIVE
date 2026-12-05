const fs=require('fs'),p=require('path'),a=require('assert/strict');
const root=__dirname,e=p.join(root,'evidence'),input=JSON.parse(fs.readFileSync(p.join(e,'cx01','summary.json')));
a.equal(input.verdict,'OBSERVED');a.equal(input.cases.length,4);
const norm=x=>Math.hypot(...x), delta=(a,b)=>a.map((x,i)=>x-b[i]), dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
const max=(values)=>Math.max(0,...values), ratio=(x, n)=>+(x/n).toFixed(6);
const cases=input.cases.map(c=>{
 const rows=c.trace, held=rows.slice(0,108), start=c.baseline.state, end=held.at(-1), tail=rows.at(-1);
 a.equal(rows.length,120);a.equal(c.baseline.retained.material.mass,8);a.equal(c.after.material.mass,8);
 a.deepEqual(c.baseline.retained.progression,c.after.progression);a.deepEqual(c.baseline.retained.receipts,c.after.receipts);
 const environment=max(held.map(r=>norm(r.environmentAcceleration))), motion=held.filter(r=>norm(r.desiredAcceleration)>1e-7);
 const displacement=norm(delta(end.relative,start.relative)), peak=max(held.map(r=>norm(delta(r.relative,start.relative))));
 const score=r=>r.flow?.effect?.acceptedCurrent01??0;
 const accepted=held.filter(r=>score(r)>0);
 const firstLoss=held.find(r=>score(r)===0);
 const settled=rows.findIndex((r,i)=> i>=(c.profile==='outward-correct-release'?42:0)
   &&i+15<=108&&rows.slice(i,i+15).every(v=>norm(v.velocity)<=0.05));
 const toward=delta(rows[13].relative,start.relative);
 const overshoot=c.profile==='outward-correct-release'&&norm(toward)>0
  ? max(rows.slice(42,108).map(r=>-dot(delta(r.relative,start.relative),toward)/norm(toward))):null;
 const grainsStart=new Map(start.grain.map(grain=>[grain.id,grain.world]));
 const material=max(rows.flatMap(r=>r.grain.map(g=>norm(delta(g.world,grainsStart.get(g.id))))));
 const debit=rows.reduce((sum,r)=>sum+(r.settlement?.actualDebit??0),0);
 return {profile:c.profile,scope:'108 matched held steps followed by 12 released steps at 1/60 Ts',
  poseStart:start.pose,shelf:c.initial.patch.center,relativeStart:start.relative,relativeEnd:end.relative,
  relativeDisplacement:displacement,peakRelativeDisplacement:peak,velocityStart:start.velocity,velocityEnd:end.velocity,
  maxSpeed:max(held.map(r=>norm(r.velocity))),finalSpeed:norm(tail.velocity),
  nonzeroInputAccelerationSteps:motion.length,nonzeroResolvedSteeringSteps:held.filter(r=>Math.hypot(r.inputResolved.x??0,r.inputResolved.y??0,r.inputResolved.z??0)>1e-8).length,
  maxEnvironmentAcceleration:environment,fluidSlipEnd:norm(end.fluidSlip),settledSeconds:settled<0?null:(settled+(c.profile==='outward-correct-release'?-42:0))/60,
  settlingDefinition:'15 consecutive held-window samples at or below 0.05 Lw/Ts, counted after correction release when applicable',
  excursionOvershootLw:overshoot,overshootDefinition:'Maximum opposite signed displacement past the initial pose along the measured outward excursion axis, after correction release',
  acceptedCount:accepted.length,acceptanceFraction:ratio(accepted.length,108),firstLoss:firstLoss?{step:firstLoss.index+1,reason:firstLoss.flow?.reason}:null,
  contactCount:held.filter(r=>r.flow?.contact).length,targetHistory:[...new Set(rows.map(r=>r.selected))],
  positiveAfterRelease:rows.slice(108).filter(r=>score(r)>0).length,shelfCredit:accepted.reduce((sum,r)=>sum+score(r),0)/60,
  reserve:{start:start.reserve,end:tail.reserve,net:tail.reserve-start.reserve,chargedForFlow:debit},
  farViewMovement:norm(delta(end.camera.position,start.camera.position)),near:false,
  nearbyMaterial:{maxRenderedPositionDelta:material,tracked:start.grain.length,mountedCycle:c.after.material.nativeAwake,Q:c.after.material.mass},
  retainedContactParity:{identities:true,progression:true,receipts:true},shots:c.shots};
});
const a0=cases[0],control=cases[1],look=cases[3];
a.equal(a0.nonzeroResolvedSteeringSteps,0);a.equal(control.nonzeroResolvedSteeringSteps,0);a.equal(look.nonzeroResolvedSteeringSteps,0);
a.ok(a0.acceptedCount>0);a.equal(control.acceptedCount,0);
a.ok(a0.relativeDisplacement>0.001&&control.relativeDisplacement>0.001);
a.ok(a0.maxEnvironmentAcceleration>0&&control.maxEnvironmentAcceleration>0);
a.ok(cases.every(x=>x.positiveAfterRelease===0));
const verdict={verdict:'OBSERVED',source:input.source,pin:{chromium:input.chromium,fixture:'balanced revision 2',nativeStep:1/60},
 scope:input.scope,commonInitialPatchAndStagedPose:input.cases.every(x=>JSON.stringify(x.initial.patch.center)===JSON.stringify(input.cases[0].initial.patch.center)
  &&JSON.stringify(x.initial.state.pose)===JSON.stringify(input.cases[0].initial.state.pose)),
 cases,meaning:'Neutral drift reproduced with and without accepted transfer. Read authoritative environment acceleration, steering, relative velocity, targeting, receiver state and reserve separately. Controller comfort requires physical testing.'};
fs.writeFileSync(p.join(e,'CX01-measurements.json'),JSON.stringify(verdict,null,2)+'\n',{flag:'wx'});
const f=n=>Number(n).toFixed(4), report=[
 '# CX01-A native drift measurements','',
 'Matched staged release identities and native controller routing. The Core starts from the same prescribed Shelf pose and balanced preparation. The 108 held samples span 1.8 Ts, followed by 0.2 Ts released. Movement and scheduler owners are native. Inputs use the standard gamepad mapping. The no-RT control runs neutral LT for the same acquisition interval. No persistent lock or drag toggle is present.','',
 '| Test | Relative drift Lw | Peak speed Lw/Ts | Reference current accepted steps | Max environment acceleration Lw/Ts² | Reserve charged |',
 '| --- | ---: | ---: | ---: | ---: | ---: |',
 ...cases.map(x=>'| '+x.profile+' | '+f(x.relativeDisplacement)+' | '+f(x.maxSpeed)+' | '+x.acceptedCount+'/108 | '+f(x.maxEnvironmentAcceleration)+' | '+f(x.reserve.chargedForFlow)+' |'),
 '', 'Fluid advection and damping relative to fluid slip continue under zero steering. The no-RT control measures this independently from Shelf acceptance. Compare actual input acceleration, not pad state alone. Drift, finite settling, accepted current and reserve are separate. No positive current after release, no Q loss or receipt/progression delta. Rendered nearby grain positions are reported separately from living-cycle activity. No claims about mobile sediment under populated conditions.','',
 'Settling is the first qualifying 0.25 Ts run at or below 0.05 Lw/Ts. A null observation means no settling within the measured held window. The correction overshoot is measured along the native outward excursion axis. The look-only test moved the camera while movement intent remained neutral. The data does not establish unassisted acquisition or physical-controller feel.','',
 '[Per-step diagnostics](CX01-measurements.json) · [Controller and CX02 contracts](CX01-A.md)',''
].join('\n');
fs.writeFileSync(p.join(e,'CX01-results.md'),report,{flag:'wx'});
console.log(JSON.stringify(cases.map(x=>({profile:x.profile,drift:x.relativeDisplacement,accepted:x.acceptedCount,firstLoss:x.firstLoss,
 reserve:x.reserve.chargedForFlow,overshoot:x.excursionOvershootLw,grains:x.nearbyMaterial,maxSpeed:x.maxSpeed,settled:x.settledSeconds}))));
