const fs=require('fs'),p=require('path'),a=require('assert/strict');
const e=p.join(__dirname,'evidence'),raw=JSON.parse(fs.readFileSync(p.join(e,'cx01','summary.json')));
const displacementPath=x=>x.trace.map(r=>[r.relative,r.velocity,r.environmentAcceleration,r.desiredAcceleration]);
a.deepEqual(displacementPath(raw.cases[0]),displacementPath(raw.cases[1]));
a.deepEqual(displacementPath(raw.cases[0]),displacementPath(raw.cases[3]));
const cases=raw.cases.map(c=>({profile:c.profile, initialStep:c.baseline.state.step, initialPose:c.baseline.state.pose,
 initialRelative:c.baseline.state.relative, steps:c.trace.map(r=>({
  index:r.index,step:r.step,relative:r.relative,velocity:r.velocity,environmentAcceleration:r.environmentAcceleration,
  desiredAcceleration:r.desiredAcceleration,fluidSlip:r.fluidSlip,input:r.inputResolved,selected:r.selected,
  reason:r.flow?.reason, acceptedCurrent01:r.flow?.effect?.acceptedCurrent01??0,reserve:r.reserve,reserveDebit:r.settlement?.actualDebit??0,
  cameraPosition:r.camera.position,yaw:r.camera.yaw,grain:r.grain.map(g=>[g.id,g.world])
 }))}));
const result={source:raw.source,scope:raw.scope,neutralTrajectoryExactWithoutRT:true,lookOnlyTrajectoryExact:true,cases};
fs.writeFileSync(p.join(e,'CX01-timeline.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
const report=p.join(e,'CX01-results.md'), body=fs.readFileSync(report,'utf8');
a.ok(body.includes('[Per-step diagnostics](CX01-measurements.json)'));
fs.writeFileSync(report,body.replace('[Per-step diagnostics](CX01-measurements.json)',
 '[Summary](CX01-measurements.json) · [Per-step diagnostics](CX01-timeline.json)'));
console.log(JSON.stringify({cases:cases.length,frames:480,neutralExact:true,lookOnlyExact:true}));