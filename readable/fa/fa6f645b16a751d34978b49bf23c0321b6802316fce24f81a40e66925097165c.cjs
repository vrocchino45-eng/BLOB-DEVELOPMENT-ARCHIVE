const fs=require('fs'),p=require('path'),a=require('assert/strict');
const [previous,out]=process.argv.slice(2);
let source=fs.readFileSync(previous,'utf8');
const swap=(from,to)=>{a.ok(source.includes(from),from);source=source.replace(from,to);};
swap("['close',vec([.14,.12,.72])]", "['normal-facing',vec([.14,.12,.72])]");
swap("['normal',direction.clone().multiplyScalar(1.15)]","['along-normal',direction.clone().multiplyScalar(1.15)]");
swap('     const grainParts=',String.raw`     const contactMark = new W.Mesh(new W.SphereGeometry(.012,12,8),
       new W.MeshBasicMaterial({color:0xf0dbc1,depthWrite:false}));
     contactMark.position.copy(latest ? route.root.localToWorld(vec(latest.point)) : center);
     contactMark.visible=false;
     r.scene.add(contactMark);
     const grainParts=`);
swap("[['A',false,false],['B',true,false],['C',true,true]]",
 "[['A',false,false],['B',true,false],['C',true,true],['D',true,true]]");
swap("         probes.visible=overlay;","         probes.visible=overlay;\n         contactMark.visible=mode==='D'&&label==='accepted';");
swap('         probes.children.forEach(pair=>{ pair.children[0].visible=aligned; });',
 '         probes.children.forEach(pair=>{ pair.children[0].visible=aligned; pair.children[1].visible=mode!==\'D\'; });');
swap('           overlay,aligned,view,camera:',String.raw`           overlay,aligned,view,contactMark:contactMark.visible,
           projectedCenterSeparationPx:Math.hypot((a.clone().project(r.camera).x-b.clone().project(r.camera).x)*480,
            (a.clone().project(r.camera).y-b.clone().project(r.camera).y)*270),camera:`);
swap('     r.scene.remove(probes);','     r.scene.remove(probes, contactMark);\n     contactMark.geometry.dispose();contactMark.material.dispose();');
swap('revision:2,commit:rev','revision:3,commit:rev');
fs.writeFileSync(out,source,{flag:'wx'});
