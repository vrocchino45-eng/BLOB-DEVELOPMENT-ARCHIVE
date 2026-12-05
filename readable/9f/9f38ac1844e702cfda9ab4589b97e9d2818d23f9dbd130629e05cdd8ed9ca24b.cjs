const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto');
const e=p.join(__dirname,'evidence'),f=(...n)=>p.join(e,...n),read=(...n)=>JSON.parse(fs.readFileSync(f(...n)));
const put=(n,v)=>fs.writeFileSync(f(n),JSON.stringify(v,null,2)+'\n',{flag:'wx'});
const m=read('IN04-C1-manifest.json'), raw=read('mp08-witness','summary.json');
a.equal(raw.commit,m.base);a.equal(raw.status,'PASS');a.equal(raw.cases.length,1);
const pair=raw.cases[0], geo=pair.geometry;
a.equal(pair.inventoryQ,8);a.equal(pair.events.length,1);a.equal(pair.retrievals.length,2);a.equal(pair.captures.length,36);
a.ok(Math.abs(geo.inferredAtContactVisualClearance+0.213476512579039)<1e-10);
const views=['normal-facing','oblique','along-normal'].map(view=>{
 const shots=pair.captures.filter(x=>x.view===view&&x.label.startsWith('accepted-'));
 a.equal(shots.length,4);a.equal(new Set(shots.map(x=>x.frame)).size,1);
 a.equal(new Set(shots.map(x=>x.projectedCenterSeparationPx)).size,1);
 return {view,centerPixels:shots[0].projectedCenterSeparationPx,shots:shots.map(s=>s.file)};
});
put('MP08-qualification.json',{verdict:'QUALIFIED_DIAGNOSTIC_WITH_OCCLUSION_LIMIT',source:raw.commit,physicalSeparation:geo.proxyDistance,
 visualOverlap:-geo.inferredAtContactVisualClearance,radii:geo.bodies.map(x=>x.radius),views,
 projectionLimit:'Along-normal front/rear occlusion remains',stateParity:'Exact across treatments',
 initial:'Navigation timeout before capture; sequential rerun preserved scenario and timeout.'});
const doc="# MP08 Physical representation qualification\n\nExact IN03. Four presentations were rendered at matched approach, accepted contact and after-contact intervals in normal-facing, oblique and along-normal views. The harness restored the camera and meshes and verified identical owner trajectories, inventory, receipts and progression after each view matrix. Both grains were retrieved.\n\nPhysical centers were PLACE1 Lw apart at contact for radii of 0.06 Lw. Posed native vertex extents imply PLACE2 Lw of overlap along the contact normal. This translates the rendered bounds back to the actual contact centers. Native visual origins agree with the trajectory endpoint.\n\n| View | Projected center separation | Matched accepted frame |\n| --- | ---: | --- |\nVIEWS\n\nA is native. B adds the proxy diagnostic. C aligns the colored body and wire to the proxy. D uses the aligned colored body and a temporary owner-contact point. The close normal-facing view separates the colored bodies. Oblique presentation still compresses the interval. Along the normal, the front silhouette can hide the rear grain and obscure a local contact accent. The pair represents distinct grain identities within one Silt material family. Keep native presentation and development diagnostics. Delete or disable nothing. Permanent art needs a depth-respecting cue for occluded contact and separate human evaluation. The comparison admits no changes to camera, collision or material geometry.\n\nThe first local attempt timed out in navigation. The sequential rerun kept the same launch timeout and fixture and delivered 36 matched images.\n\n[ED02 regional identity, ED03 effects and ED09 camera](../../../../docs/architecture/experience/BLOB_Unified_Experience_Architecture_Blueprint_v1.md) · [Numerical summary](MP08-qualification.json) · [Matched recording](recordings.json)\n";
const table=views.map(x=>'| '+x.view+' | '+x.centerPixels.toFixed(2)+' px | '+
 x.shots.map(s=>'['+s.at(-5)+'](mp08-witness/'+s+')').join(' ')+' |').join('\n');
fs.writeFileSync(f('MP08-representation.md'),doc.replace('PLACE1',geo.proxyDistance.toFixed(3))
 .replace('PLACE2',(-geo.inferredAtContactVisualClearance).toFixed(4)).replace('VIEWS',table),{flag:'wx'});
const fa='functional/BLOB_Functional_Architecture_and_Living_Machinery_Blueprint_v1.md',
 ed='experience/BLOB_Unified_Experience_Architecture_Blueprint_v1.md', cat='experience/ED-T01-80-experience-qualification.md';
const names=[fa,ed,cat,'ARCHITECTURE_DEPENDENCIES_W13.md'];
const txt=n=>fs.readFileSync(f('architecture',n),'utf8');
for(let i=1;i<=9;i++)a.match(txt(fa),new RegExp('^## FA'+String(i).padStart(2,'0')+' ','m'));
for(let i=1;i<=10;i++)a.match(txt(ed),new RegExp('^## ED'+String(i).padStart(2,'0')+' ','m'));
a.deepEqual([...txt(cat).matchAll(/^\| ED-T(\d+) \|/gm)].map(x=>Number(x[1])),Array.from({length:80},(_,i)=>i+1));
for(const id of ['FA-C01','FA-C02','FA-C03','FA-F01','FA-F02','FA-F03','FA-CE01','FA-AN01','FC-01'])a.ok(txt(fa).includes(id),id);
put('Architecture-registration.json',{verdict:'REGISTERED_DESIGN',source:m.base,functionalSections:9,experienceSections:10,
 proposedExperienceChecks:80,humanGate:'OPEN',files:names.map(n=>({path:'docs/architecture/'+n,
 sha256:c.createHash('sha256').update(fs.readFileSync(f('architecture',n))).digest('hex')}))});
console.log(JSON.stringify({views:views.map(x=>[x.view,x.centerPixels]),functionalSections:9,experienceSections:10,criteria:80}));
