const fs=require('fs'),p=require('path'),a=require('assert/strict'),crypto=require('crypto');
const e=p.join(__dirname,'evidence'),folder='ed13-final';
const snapshot=JSON.parse(fs.readFileSync(p.join(e,folder,'summary.json')));
a.equal(snapshot.source,'310b827c5a2f446beb33c60545bdf17a9b6e204d');
a.equal(snapshot.verdict,'OBSERVED');
a.deepEqual(snapshot.reports.map(r=>r.name),['surface-wake','silt-shelf','core-work']);
const observations=[
  'The attached cyan lines and green forms are visible around the Core. Several dark surrounding surfaces are difficult to separate in the wide framing.',
  'The cyan Shelf strips stand out against the sediment. At the prepared viewpoint they are small and sit among other bright cues. The captured Flow phase remains retracted.',
  'The close view resolves the wireframe, rings and piece shapes. Several bright lines overlap in the screen projection, so the order of selection or placement cannot be judged from this view alone.'
];
const scenes=snapshot.reports.map((r,i)=>{
  a.equal(r.captures.length,18);
  const start=r.captures[0],end=r.captures.at(-1),chosen=r.captures[8];
  a.ok(end.frame>start.frame&&end.simSeconds>start.simSeconds);
  a.ok(r.captures.every(x=>x.cell===start.cell&&x.context.work===(i===2)));
  a.ok(i!==1||r.captures.every(x=>x.context.phase==='retracted'));
  const representative=folder+'/'+chosen.file;
  const png=fs.readFileSync(p.join(e,representative));
  a.equal(png.subarray(1,4).toString(),'PNG');
  return {name:r.name,scope:r.scope,cell:start.cell,count:r.captures.length,
    representative,sha256:crypto.createHash('sha256').update(png).digest('hex'),nativeFrame:[start.frame,end.frame],
    nativeTime:[start.simSeconds,end.simSeconds],work:chosen.context.work,flowPhase:chosen.context.phase,
    visualObservation:observations[i]};
});
const report={verdict:'OBSERVED',source:snapshot.source,scenes,classification:'Native visual observations on neutral input. Prepared Shelf and Core Work contexts. No human rating, sound assessment or qualification of future ED criteria.'};
const lines=['# Wave 13 current Experience witnesses','',
  'All 54 images came from the native render path of '+report.source+'. The Surface starts from ordinary boot. Silt and Core Work start from prepared contexts. Images show the actual rendered states at the recorded native times.','',
  '| Scene | Native frames sampled | Captured window (Ts) | What the image establishes |','| --- | ---: | ---: | --- |',
  ...scenes.map(r=>'| ['+r.name+']('+r.representative+') | '+r.count+' | '+r.nativeTime.map(n=>n.toFixed(2)).join('–')+' | '+r.visualObservation+' |'),
  '', 'The clips are silent and paced for visual review. They support present-state observations about framing and overlap. Interpretation, controller comfort, audio comfort, and the 80 proposed qualification checks await human or future implementation evidence.',
  '', '[Measurements](ed13-final/summary.json) · [Capture manifest](recordings.json)',''];
fs.writeFileSync(p.join(e,'ED-current-witnesses.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
fs.writeFileSync(p.join(e,'ED-current-witnesses.md'),lines.join('\n'),{flag:'wx'});
console.log(scenes.map(r=>r.name+': '+r.count).join(', '));