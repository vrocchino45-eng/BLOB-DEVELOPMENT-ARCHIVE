const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/evidence","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/sources","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","w11":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/publication","pi":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/pi06","baseDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in03","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in04","ciDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/ci08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","ten":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"310b827c5a2f446beb33c60545bdf17a9b6e204d","prior":"18491dcdd608d5e06868a7da573de106ba25647d","ci":"cb4b746f4e677e8bc104b9bdd42eb8de4029980f","ev":"1448ede43b5d650b2c7e2829970d0ef1548a291d","ev11":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","work":"C:/Users/vrocc_000/.codex/attachments/1ae28b97-961f-40fb-8eea-24d88b4069d2/Pasted text.txt"};
const fs=require('fs'), p=require('path'), a=require('assert/strict'), cp=require('child_process'), c=require('crypto');
const read=(...args)=>JSON.parse(fs.readFileSync(p.join(...args)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const git=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{
 windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']}).toString().trimEnd();
const pre=read(q.e,'preflight.json'), promotion=read(q.e,'IN03-P1-verified.json');a.equal(promotion.governing,q.base);
a.equal(git(q.git,'rev-parse',q.base+'^{tree}'),pre.sourceTree);
git(q.git,'worktree','add','--quiet','-b','experiment/pi06-i1',q.pi,q.base);
a.equal(git(q.pi,'status','--porcelain=v1','-uall'),'');
const get=n=>fs.readFileSync(p.join(q.pi,n),'utf8');
const set=(n,s)=>fs.writeFileSync(p.join(q.pi,n),s);
function replace(s,before,after){
 a.ok(s.includes(before),before);a.equal(s.indexOf(before),s.lastIndexOf(before),before);
 return s.replace(before,after);
}
const n='src/contact/SiltPairMomentum.js';
const file=pre.directorRevision;
a.equal(file,6);
const previous=read(q.pi,'src/contact/siltPairRestitutionAdmission.json');
const fixtures={};
for(const [key,coefficient] of Object.entries({mu0:0,mu01:0.1,mu03:0.3,mu1:1}))
 for(const id of Object.keys(previous.fixtures))fixtures['pi06:'+key+'-'+id.slice(5)]={normalFixture:id,coefficient};
const axis=read(q.pi,'src/contact/siltPairAdmission.json').measuredCorridor;
const seed={...axis.seed,positionB:[axis.seed.positionB[0],axis.seed.positionB[1]+0.12,axis.seed.positionB[2]+0.04],
 velocityA:[1,0.6,0.2]};
const miss={...seed,positionB:[seed.positionB[0],seed.positionB[1]+0.22,seed.positionB[2]],seconds:axis.miss.seconds};
const qa='EVIDENCE/director/wave-12/v1/PI06-friction-reference.md';
const reference=git(q.git,'cat-file','blob',q.ev+':'+qa);a.ok(reference.includes('Jstop'));
const admission={schema:'blob.silt-pair-friction-admission.v1',revision:1,status:'admitted-development-only',
 governing:q.base,existingRestitutionRevision:previous.revision,authorizationSHA256:pre.authority.directorWorkOrderSHA256,
 numericalReference:{evidence:q.ev,path:qa,sha256:sha(cp.execFileSync('git',['-C',q.git,'cat-file','blob',q.ev+':'+qa]))},
 scope:{host:previous.scope.host,cell:previous.scope.cell,ids:previous.scope.ids,radiiLw:previous.scope.radiiLw,
  separationMarginLw:previous.scope.separationMarginLw,fixedSurfaceExclusionSeconds:previous.scope.fixedSurfaceExclusionSeconds},
 measuredCorridor:{seed,miss},fixtures};
set('src/contact/siltPairFrictionAdmission.json',JSON.stringify(admission,null,2)+'\n');
let s=get(n);
s=replace(s,"import restitutionAdmission from './siltPairRestitutionAdmission.json' with { type: 'json' };",
 "import restitutionAdmission from './siltPairRestitutionAdmission.json' with { type: 'json' };\nimport frictionAdmission from './siltPairFrictionAdmission.json' with { type: 'json' };");
s=replace(s,'export function siltPairFixture(mode) {',`function readFrictionFixture(mode) {
  const match = /^pi06:(mu0|mu01|mu03|mu1)-(e(?:0|05|1)-(?:equal|one-to-three))$/.exec(mode);
  const scope = frictionAdmission.scope;
  if (!match || frictionAdmission.schema !== 'blob.silt-pair-friction-admission.v1'
    || frictionAdmission.revision !== 1 || frictionAdmission.status !== 'admitted-development-only'
    || frictionAdmission.existingRestitutionRevision !== restitutionAdmission.revision
    || scope.host !== admission.scope.host || scope.cell !== admission.scope.cell
    || scope.separationMarginLw !== admission.separationMarginLw
    || scope.fixedSurfaceExclusionSeconds !== admission.fixedSurfaceExclusionSeconds
    || scope.ids.length !== siltPairIds.length || scope.radiiLw.length !== siltPairIds.length
    || !siltPairIds.every((id, index) => scope.ids[index] === id && scope.radiiLw[index] === admission.radiiLw[id])) return null;
  const [, qualifier, family] = match;
  const expected = { mu0: 0, mu01: 0.1, mu03: 0.3, mu1: 1 }[qualifier];
  const fixture = frictionAdmission.fixtures[mode];
  return fixture?.normalFixture === 'pi05:' + family && fixture.coefficient === expected ? fixture : null;
}

export function siltPairFixture(mode) {`);
s=replace(s,`  const restitution = legacy ? null : readRestitutionFixture(mode);`,
 `  const friction = legacy ? null : readFrictionFixture(mode);
  const restitution = legacy ? null : readRestitutionFixture(friction?.normalFixture ?? mode);`);
s=replace(s,`    ...(restitution ? { restitution: restitution.restitution, restitutionAdmissionRevision: restitutionAdmission.revision } : {})`,
 `    ...(restitution ? { restitution: restitution.restitution, restitutionAdmissionRevision: restitutionAdmission.revision } : {}),
    ...(friction ? { friction: friction.coefficient, frictionAdmissionRevision: frictionAdmission.revision } : {})`);
s=replace(s,`export function resolveSiltPairImpact(a, b, seconds, restitution) {`,
 `export function resolveSiltPairImpact(a, b, seconds, restitution, friction) {
  if (friction !== undefined && (restitution === undefined || ![0, 0.1, 0.3, 1].includes(friction))) return null;`);
const old=`  const velocities = [add(a.velocity, scale(normal, deltaA)), add(b.velocity, scale(normal, deltaB))];`;
s=replace(s,old,old+`\n  let frictionResult;
  if (friction !== undefined) {
    const reducedMass = impulse / -response;
    const tangent = subtract(relative, scale(normal, vn));
    const slipBefore = Math.hypot(...tangent);
    const stopImpulse = reducedMass * slipBefore;
    const limit = friction * impulse;
    if (!positive(reducedMass) || ![slipBefore, stopImpulse, limit].every(Number.isFinite)) return null;
    const magnitude = Math.min(stopImpulse, limit);
    const onB = slipBefore > 0 ? tangent.map(value => -magnitude * (value / slipBefore)) : [0, 0, 0];
    if (magnitude > 0) {
      velocities[0] = subtract(velocities[0], scale(onB, 1 / a.mass));
      velocities[1] = add(velocities[1], scale(onB, 1 / b.mass));
    }
    const outgoing = subtract(velocities[1], velocities[0]);
    const tangentAfter = subtract(outgoing, scale(normal, dot(outgoing, normal)));
    const slipAfter = Math.hypot(...tangentAfter);
    const remaining = slipBefore > 0 ? 1 - magnitude / stopImpulse : 0;
    const normalEnergyLost = 0.5 * reducedMass * vn ** 2 * (1 - coefficient ** 2);
    const tangentialEnergyLost = magnitude * (slipBefore - magnitude / (2 * reducedMass));
    if (![...onB, slipAfter, normalEnergyLost, tangentialEnergyLost].every(Number.isFinite)
      || tangentialEnergyLost < 0
      || !tangentAfter.every((value, index) => within(value, remaining * tangent[index]))) return null;
    frictionResult = { coefficient: friction, impulseOnB: onB, magnitude, stopImpulse, limit,
      slipBefore, slipAfter, normalEnergyLost, tangentialEnergyLost };
  }`);
s=replace(s,`    if (!within(separatingSpeed, -coefficient * vn) || !within(energyBefore - energyAfter, loss)) return null;`,
 `    const totalLoss = loss + (frictionResult?.tangentialEnergyLost ?? 0);
    if (!within(separatingSpeed, -coefficient * vn) || !within(energyBefore - energyAfter, totalLoss)) return null;`);
s=replace(s,`  return { time, normal, impulse, positions, velocities, momentumBefore, momentumAfter, energyBefore, energyAfter };`,
 `  return { time, normal, impulse, positions, velocities, momentumBefore, momentumAfter, energyBefore, energyAfter,
    ...(frictionResult ? { friction: frictionResult } : {}) };`);
set(n,s);
const owner='src/contact/SiltTrajectoryMemory.js';
s=replace(get(owner),`resolveSiltPairImpact(native[0], native[1], seconds, fixture.restitution);`,
 `resolveSiltPairImpact(native[0], native[1], seconds, fixture.restitution, fixture.friction);`);
s=replace(s,`      id: [this.pairLatch.key, step.frame, step.substep, microstep].join(':'),`,
`      ...(result.friction ? { impactFriction: result.friction, frictionAdmissionRevision: this.pairFixture.frictionAdmissionRevision } : {}),
      id: [this.pairLatch.key, step.frame, step.substep, microstep].join(':'),`);
set(owner,s);
const main='src/main.js', oldQuery=`  else if (pair === null && query.has('siltRestitution')) siltPairExperiment = 'pi05:' + query.get('siltRestitution');`;
set(main,replace(get(main),oldQuery,oldQuery+`\n  else if (pair === null && query.has('siltFriction')) siltPairExperiment = 'pi06:' + query.get('siltFriction');`));
const deps=p.join(q.prev,'ci07','node_modules');
a.ok(fs.existsSync(p.join(deps,'three','package.json')));fs.symlinkSync(deps,p.join(q.pi,'node_modules'),'junction');
const playwright=p.join(q.prev,'ci07','BLOB_BOT_SERIES1','node_modules');
a.ok(fs.existsSync(p.join(playwright,'playwright','package.json')));fs.symlinkSync(playwright,p.join(q.pi,'BLOB_BOT_SERIES1','node_modules'),'junction');
console.log(JSON.stringify({scope:Object.keys(fixtures).length,seed,miss,mode:'experimental-only'}));
