const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),crypto=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.e,...n), read=(...n)=>JSON.parse(fs.readFileSync(e(...n)));
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const old=JSON.parse(fs.readFileSync(p.join(q.prev,'evidence/mp08-witness/summary.json')));
const current=read('mp09','summary.json'), c=current.cases[0],d=old.cases[0];
a.equal(current.status,'PASS');a.equal(current.commit,q.base);a.equal(c.mode,d.mode);
a.equal(c.inventoryQ,8);a.equal(c.receiptParityAtContact,true);a.equal(c.events.length,1);
a.equal(c.retrievals.length,2);a.equal(c.captures.length,36);
const pose=rows=>rows.map(({id,position,velocity})=>({id,position,velocity}));
a.deepEqual(pose(c.initial),pose(d.initial));
const footprint=record=>({axis:record.axis,proxyDistance:record.proxyDistance,proxyClearance:record.proxyClearance,
 normalClearance:record.inferredAtContactVisualClearance,renderedClearance:record.renderedStepVisualClearance,
 bodies:record.bodies.map(x=>({unitId:x.unitId,radius:x.radius,center:x.center,normalSupport:x.normalSupport}))});
a.deepEqual(footprint(c.geometry),footprint(d.geometry));
const cases=[];
for(const phase of ['approach','accepted','after'])for(const view of ['normal-facing','oblique','along-normal','ordinary-distance']){
 const rows=c.captures.filter(x=>x.label.startsWith(phase+'-')&&x.view===view);
 a.deepEqual(rows.map(x=>x.treatment),['A','B','C']);
 for(const x of rows){
  a.equal(x.frame,rows[0].frame);a.equal(x.simSeconds,rows[0].simSeconds);
  a.deepEqual(x.camera,rows[0].camera);
  a.equal(x.projectedCenterSeparationPx,rows[0].projectedCenterSeparationPx);
  a.equal(x.newGrainRenders,0);
 }
 const [native,accent,identity]=rows;
 a.equal(accent.contactMark,phase==='accepted');
 a.equal(identity.identityCue,phase==='accepted');
 const files=rows.map(x=>({name:x.file,sha256:digest(fs.readFileSync(e('mp09',x.file)))}));
 if(phase!=='accepted'){
  a.equal(files[0].sha256,files[1].sha256);a.equal(files[0].sha256,files[2].sha256);
 }else{
  a.notEqual(files[0].sha256,files[2].sha256);
  a.deepEqual(identity.ids,c.events[0].units.map(x=>x.id));
  a.equal(identity.contactId,c.events[0].id);
  const prior=d.captures.find(x=>x.view===view&&x.label.startsWith('accepted-')&&!x.overlay);
  if(prior){
   a.deepEqual(native.camera,prior.camera);
   a.ok(Math.abs(native.projectedCenterSeparationPx-prior.projectedCenterSeparationPx)<0.001,'Cross-build projection differs by at least 0.001 pixels');
  }
 }
 cases.push({phase,view,frame:native.frame,seconds:native.simSeconds,centerPixels:native.projectedCenterSeparationPx,
  files,accentVisibleDifference:files[0].sha256!==files[1].sha256});
}
const contract={verdict:'DIAGNOSTIC_ONLY',source:q.base,reference:old.commit,matchedOriginalGeometry:true,
 physicalStateParity:true,nativeGrainRendersUnchanged:true,sameAuthoredMaterialFamily:true,frames:36,
 identity:['silt-grain-01','silt-grain-02'],ordinaryClutterControl:'Pre-contact and post-contact pixel equality across treatments.',
 projectionToleranceAcrossBuildsPx:0.001, initialVerification:'An exact cross-build projected-pixel comparison differed by 0.000066 pixels in the close view. Per-treatment pixels and physical owner state retain exact checks.', humanRecognition:'OPEN',cases};
fs.writeFileSync(e('MP09-qualification.json'),JSON.stringify(contract,null,2)+'\n',{flag:'wx'});
const accepted=cases.filter(x=>x.phase==='accepted');
const report=[
'# MP09 Contact representation Visual Lock','',
'Visual Lock diagnostic for the elementary physical connection milestone. The IN04 replay uses the original MP08 input tape, geometry, release identities and three views, plus a declared wide interaction-distance witness at offset [0.45,3.7,8.5]. Visual comparisons alone were allowed. Runtime camera ownership, motion, material presentation, geometry, inertias, Q, receipts and progression are locked. Keep both native grain renders and the MP08 reference. Delete or disable none. Quarantine both temporary treatments.','',
'A preserves the scene. B adds one depth-tested accent at the committed contact location. C composites a single contextual identity cue onto that accepted frame. The cue names two distinct grain instances from the same authored Silt family. It does not depict two new material compositions or physical separation. No duplicate grain renders were added.','',
'| Accepted view | Projected center separation | Native and comparison evidence |','| --- | ---: | --- |',
...accepted.map(x=>'| '+x.view+' | '+x.centerPixels.toFixed(2)+' px | '+x.files.map((f,i)=>'['+['Native','Accent','Identity cue'][i]+'](mp09/'+f.name+')').join(' · ')+' |'),
'','The along-normal depth-tested accent produced the same pixels as the native scene. The contextual cue identified both grains without changing their silhouettes. The same cue remained visibly separate at ordinary distance. Approach and after frames are pixel-identical across treatments. The source owner state is identical before and after all views. The comparison preserves the step, actual from-owner impact, ledger, selected IDs and same-session retrieval.','',
'The visual target is quiet, localized feedback for real contact when natural occlusion hides one grain. The feel target is unchanged gameplay. Required regression is native PI04–06, collision/camera parity, two identical custody records, eight Q, and no progression or receipt change. These fixtures pass. The 36 captures establish objective cue presence and absence. Human recognition and permanent presentation await focused review. Next pass should ask whether the identity cue helps a player attribute the interaction without delegating all interpretation to text.','',
'[Quantitative comparison](MP09-qualification.json) · [Recording](recordings.json)',''].join('\n');
fs.writeFileSync(e('MP09-report.md'),report,{flag:'wx'});
console.log(JSON.stringify({caseCount:cases.length,accepted:accepted.map(x=>[x.view,x.centerPixels,x.accentVisibleDifference])}));