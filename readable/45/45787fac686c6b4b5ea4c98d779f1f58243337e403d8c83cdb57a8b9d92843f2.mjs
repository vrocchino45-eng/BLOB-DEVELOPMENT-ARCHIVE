import fs from 'node:fs';
const [baseline, out] = process.argv.slice(2);
let script = fs.readFileSync(baseline, 'utf8');
function amend(from, to) {
  if (script.split(from).length !== 2) throw new Error('Expected unique harness text: ' + from);
  script = script.replace(from, () => to);
}
amend("['neutral-flow','neutral-no-flow','outward-correct-release','camera-look-only']",
      "['neutral-flow','outward-correct-release','matched-native','matched-lock']");
amend('    const trace=[], shots=[];', [
  "    const {createIntentLock}=await import('/BLOB_BOT_SERIES1/director/experiments/cx02/intent-lock.mjs');",
  "    const {readFlowStep,readFlowAim,siltFlowUnavailableReason}=await import('/src/interaction/SiltFlowContract.js');",
  "    const trace=[], shots=[], layer=createIntentLock({enabled:profile==='matched-lock'});",
  "    const owner=r.coreFlowSystem, nativeUpdate=owner.update;",
  "    let stepIndex=-1, observed;",
  "    owner.update=function(dt,frame){",
  "      const input=frame.input, step=readFlowStep(frame), aim=readFlowAim(frame);",
  "      const patch=this.readPatch(frame), prior=frame.coreFlow;",
  "      const body=this.playerRoot.getObjectByName('player_seed_body_frame');",
  "      const bodyPoint=body?.position.clone().set(0,0,-.43);",
  "      const origin=bodyPoint&&body.localToWorld(bodyPoint.clone());",
  "      const forward=bodyPoint&&body.localToWorld(bodyPoint.clone().setZ(-1.43)).sub(origin).normalize();",
  "      const alignment=patch&&forward?forward.dot(patch.center.clone().sub(origin).normalize()):null;",
  "      const raw=input?.flowDemand01??0, action=input?.flowActionSequence??0;",
  "      const decision=stepIndex>=0&&step?layer.advance({step,endpoint:{targetId:aim?.targetId,receiverId:patch?.id},",
  "        established:prior?.result?.acceptedCurrent01>0,demand:raw,action,physicalReleased:pad.values[7]===0,",
  "        unavailable:siltFlowUnavailableReason(frame)!==null,priorReason:prior?.reason,",
  "        competition:Boolean(frame.siltMaterialAim?.heldId||frame.siltMaterialAim?.candidateId||frame.hubRouteCommit?.available),",
  "        lockEdge:stepIndex===0}):null;",
  "      if(decision&&decision.demand!==raw)frame.input={...input,flowDemand01:decision.demand};",
  "      try{nativeUpdate.call(this,dt,frame);}finally{frame.input=input;}",
  "      observed={step,raw,action,alignment,origin:origin?.toArray(),forward:forward?.toArray(),",
  "        target:aim?.targetId,receiver:patch?.id,attention:aim?.attentionSequence,cameraYaw:r.cameraYaw,decision};",
  "    };"
].join('\n'));
amend("      r.tick();\n      trace.push", [
 "      if(profile.startsWith('matched-')){",
 "       pad.axes[0]=i<14?.42:i>=30&&i<42?-.42:0;",
 "       pad.axes[2]=i>=70&&i<85?.48:0;",
 "       if(i===1||i===64)pad.values[7]=0;",
 "       if(i===2||i===65)pad.values[7]=scenario.input.demand;",
 "      }",
 "      stepIndex=i;",
 "      r.tick();",
 "      trace.push"
].join('\n'));
amend("trace.push(snap(i<108?'held-window':'released',i));",
      "trace.push({...snap(i<108?'held-window':'released',i),observation:observed});");
amend("r.clock.getDelta=clock;r.renderer.render=nativeRender;","r.clock.getDelta=clock;r.renderer.render=nativeRender;owner.update=nativeUpdate;");
fs.writeFileSync(out, script);
