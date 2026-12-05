import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from "file:///E:/BLOB-CC01-I3/repository/node_modules/three/build/three.module.js";
import { NearWorldFraming } from "file:///E:/BLOB-CC01-I3/repository/src/camera/NearWorldFraming.js";
import { SessionTelemetrySystem } from "file:///E:/BLOB-CC01-I3/repository/src/core/SessionTelemetrySystem.js";
import { WorldObjectCensusSystem } from "file:///E:/BLOB-CC01-I3/repository/src/debug/WorldObjectCensusSystem.js";
import { InputSystem } from "file:///E:/BLOB-CC01-I3/repository/src/input/InputSystem.js";
import { contactFlowPatch, MAX_FLOW_REACH, readFlowCoreProfile, SILT_FLOW_CELL, SILT_FLOW_SITE } from "file:///E:/BLOB-CC01-I3/repository/src/interaction/SiltFlowContract.js";
import { CoreEngineSystem } from "file:///E:/BLOB-CC01-I3/repository/src/player/CoreEngineSystem.js";
import { CoreFlowSystem } from "file:///E:/BLOB-CC01-I3/repository/src/player/CoreFlowSystem.js";
import { CoreRadialPerformanceSystem } from "file:///E:/BLOB-CC01-I3/repository/src/player/CoreRadialPerformanceSystem.js";
import { PlayerMovementController } from "file:///E:/BLOB-CC01-I3/repository/src/player/PlayerMovementController.js";
import { SiltPressureRouteSystem } from "file:///E:/BLOB-CC01-I3/repository/src/routes/SiltPressureRouteSystem.js";
import { TargetingSystem } from "file:///E:/BLOB-CC01-I3/repository/src/targeting/TargetingSystem.js";
import { PlaytestHudSystem } from "file:///E:/BLOB-CC01-I3/repository/src/ui/PlaytestHudSystem.js";
import { RegionalTerritoryExpansion } from "file:///E:/BLOB-CC01-I3/repository/src/world/RegionalTerritoryExpansion.js";
import { c0e2SelectVolume, c0e2TerritoryPockets } from "file:///E:/BLOB-CC01-I3/repository/src/world/RegionalTerritoryVolume.js";

const step = 1 / 60;

function makeFrame() {
  return {
    frame: 0, runtimeSeconds: 0, activeHostId: 'HOST_ALPHA_WOUNDED_NURSERY', activeCellId: SILT_FLOW_CELL,
    firstSliceRuntimeMount: {
      mountSequence: 1, activeRuntimeCellId: SILT_FLOW_CELL, activeSystemIds: ['siltPressureRouteSystem']
    },
    targeting: { active: true, targetId: SILT_FLOW_SITE, attentionActive: true,
      attentionTargetId: SILT_FLOW_SITE, attentionSequence: 1, relationshipActive: false },
    playerComposition: { nutrient: 0.2 }, chemObjectState: { absorbedObjects: 0 },
    siltPressureRoute: { completed: false, returnFoldReady: false }, input: {}
  };
}

function makeMountedSilt(flowExperiment = true, counts = [1,1,1]) {
  const frame = makeFrame();
  const scene = new THREE.Scene();
  const playerRoot = new THREE.Group();
  const body = new THREE.Group();
  body.name = 'player_seed_body_frame';
  playerRoot.add(body);
  scene.add(playerRoot);
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 0, 3);
  camera.lookAt(0, 0, -5);
  camera.updateMatrixWorld(true);
  const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
  const siltPressureRouteCircuit = json("file:///E:/BLOB-CC01-I3/repository/public/data/routes/siltPressureRouteCircuit_HC012A.json");
  const cell = json("file:///E:/BLOB-CC01-I3/repository/public/data/world/localCellRecipes.json").find(recipe => recipe.id === SILT_FLOW_CELL);
  const ledger = new HostConnectionReceiptLedger();
  frame.spatialCoreChemistry = { retainedPieceCount: 3, counts: { deep_core:counts[0], inner_body:counts[1], membrane:counts[2] }, topology:{id:counts.join(':'), complete:true} };
  const radial = new CoreRadialPerformanceSystem({frameState:frame,playerRoot});
  const composition = new VerbCompositionSystem({frameState:frame});
  const obstacles = [];
  let request = null;
  const route = new SiltPressureRouteSystem({ frameState: frame, scene, playerRoot, camera, flowExperiment, hostConnectionReceiptLedger:ledger,
    recipeDataSystem: { data: { siltPressureRouteCircuit } } });
  route.init();
  route.onRuntimeMount(frame);
  frame.targeting = {};
  const targeting = new TargetingSystem({
    scene, camera, playerRoot, frameState: frame, chemObjectSystem: { objects: [] },
    readSiltFlowCandidate: current => route.territoryExpansion.readFlowCandidate(current, playerRoot.position)
  });
  targeting.init();
  const movement = new PlayerMovementController({ frameState: frame, camera, playerRoot, localCellRecipe: cell });
  const flow = new CoreFlowSystem({
    playerRoot, readPatch: current => route.territoryExpansion.readFlowPatch(current),
    acceptFlow: (sample, current) => {request=sample; return route.territoryExpansion.acceptFlow(sample, current);},
    readContactSurfaces: () => [...route.hcCrawlableSurfaceMeshes,...obstacles],
    renderReceiver: (state, progress) => route.territoryExpansion.renderFlowFeedback(state, progress)
  });
  function tick(input = {}, move = false) {
    frame.frame++;
    frame.runtimeSeconds += step;
    frame.runtimeSimulationSubstepSeconds = step;
    frame.input = input;
    frame.runtimeSimulationSubstepIndex = 0;
    frame.runtimeSimulationSubstepCount = 1;
    request = null;
    targeting.update(step, frame);
    composition.update(step,frame);
    route.update(step, frame);
    if (move) movement.update(step, frame);
    radial.update(step);
    if (flowExperiment) { flow.update(step, frame); radial.settleFlowReserve(step,frame); }
  }
  return { frame, scene, camera, playerRoot, route, tick, movement, radial, ledger, territory:route.territoryExpansion, enabled:flowExperiment, obstacles, readRequest:()=>request };
}


import { HostConnectionReceiptLedger } from "file:///E:/BLOB-CC01-I3/repository/src/core/HostConnectionReceiptLedger.js";
import { VerbCompositionSystem } from "file:///E:/BLOB-CC01-I3/repository/src/interaction/VerbCompositionSystem.js";

import { writeFileSync } from 'node:fs';
const audit = { commit: '8a15b59530733fdccc61118b4d8f14174f49566a',
  evidenceClass: 'Mounted game owners with normalized keyboard/gamepad input, authored geometry and staged approach poses. No direct grain or receiver state mutation.',
  cases: {} };
const save = () => writeFileSync(new URL('./mounted-interaction-probe.json', import.meta.url), JSON.stringify(audit, null, 2) + '\n');
const round = v => Number(v.toFixed(8));
const vec = v => v?.map(round) ?? null;
const point = v => new THREE.Vector3().fromArray(v);
const axes = [0, 0, 0, 0];
const buttons = Array.from({length:17}, () => ({value:0, pressed:false}));
const pad = {index:0, id:'PI01 standard input fixture', mapping:'standard', axes, buttons};
let padConnected = false;
Object.defineProperty(globalThis, 'navigator',{configurable:true, value:{getGamepads:() => padConnected ? [pad] : []}});
function resetControls(isPad) {
  axes.fill(0);
  padConnected = isPad;
  for (let i=0; i<buttons.length; i++) button(i,0);
}
function button(i,value) { buttons[i] = {value, pressed:value>0}; }
function keyboard(input, code, down) {
  input[down?'onKeyDown':'onKeyUp']({code, repeat:false, preventDefault(){}});
}
function summarize(game) {
  const { frame,route }=game;
  const state=frame.coreFlow;
  const delivered=state?.result;
  const last=frame.siltFlowReserveSettlement?.frame===frame.frame ? frame.siltFlowReserveSettlement : null;
  const silt=frame.siltPressureRoute;
  return {frame:frame.frame, substep:frame.runtimeSimulationSubstepIndex, mount:frame.firstSliceRuntimeMount?.mountSequence,
    canonical:frame.targeting?.targetId??null, attention:frame.targeting?.attentionSequence??null,
    gripCandidate:frame.siltMaterialAim?.candidateId??null, held:route?.siltGrip.heldId??null,
    acceptedMovement:silt?.heldMaterialMotion?.acceptedMotion??null,
    input:{pulse:frame.input.pulseReleaseKind,charge:frame.input.pulseReleaseCharge01,
      stabilize:frame.input.stabilizeHeld,absorb:frame.input.absorbHeld,flow:frame.input.flowDemand01??0,
      action:frame.input.flowActionSequence??null,cancel:frame.input.cancelPressed},
    flow:{reason:state?.reason??'disabled',phase:state?.phase??'disabled',contact:state?.contactValid??false,
      receiver:state?.receiverId??null,request:game.readRequest()?.requestedCurrent01??0,
      accepted:delivered?.acceptedCurrent01??0,pressure:delivered?.pressure01??0,resistance:delivered?.resistance01??null,
      debit:last?.actualDebit??0,strain:state?.strain01??0,overloaded:state?.overloaded??false,imprint:game.territory?.flowPatch?.site.imprint??0,
      reserve:game.radial.reserve01},
    chemistry:frame.chemObjectState?.absorbedObjects??0,
    mass:route?.materialIdentity.totalMass()??null,
    composition:frame.verbComposition?.mode??null,
    ledger:game.ledger.snapshot({withRecords:true})
  };
}
function drive(game, isPad) {
  resetControls(isPad);
  const input=new InputSystem({flowExperiment:game.enabled});
  const getCommand=(spec,active) => {
    const [index,key]=spec;
    if(isPad) button(index,active?1:0); else keyboard(input,key,active);
  };
  return {input, tick(move=false){ input.update(step,game.frame); game.tick(game.frame.input,move); },
    ticks(n,move=false){ for(let i=0;i<n;i++) this.tick(move); },
    stabilize(v){getCommand([6,'KeyQ'],v);},
    interact(v){getCommand([0,'KeyE'],v);},
    cancel(v){getCommand([1,'Escape'],v);},
    pulse(v){getCommand([2,'KeyX'],v);},
    absorb(v){if(isPad)button(7,v);else if(v) input.mouseButtons.add(2);else input.mouseButtons.delete(2);}
  };
}
function setupRoute(game, d) {
  const {playerRoot,route,frame}=game;
  playerRoot.position.copy(route.ribGroups[0].getWorldPosition(new THREE.Vector3()));
  d.stabilize(true);
  d.ticks(60);
  d.pulse(true);d.tick();d.pulse(false);d.tick();
  assert.equal(frame.siltPressureRoute.pressureRead,true);
  for(let i=0;i<160&&!route.ribsReleased;i++)d.tick();
  assert.equal(route.ribsReleased,true);
  d.stabilize(false);
  playerRoot.position.copy(route.safePacket.getWorldPosition(new THREE.Vector3()));
  const priorCanonical=frame.targeting?.targetId;
  let initialAttempt=null;
  if(game.enabled){
    d.absorb(1);d.tick();
    initialAttempt={priorCanonical,...summarize(game)};
    d.absorb(0);d.tick();
    game.camera.position.copy(playerRoot.position).add(new THREE.Vector3(0,0,0.35));
    game.camera.lookAt(playerRoot.position.clone().add(new THREE.Vector3(0,0,5)));
    game.camera.updateMatrixWorld(true);
    d.ticks(3);
  }
  d.absorb(1);
  for(let i=0;i<160&&!route.safeMatterAbsorbed;i++)d.tick();
  d.absorb(0);d.tick();
  assert.equal(route.safeMatterAbsorbed,true);
  return {initialAttempt,afterNativeAbsorb:summarize(game)};
}
function aim(game, local) {
  const world = game.route.root.localToWorld(point(local));
  game.camera.position.copy(game.playerRoot.position).add(new THREE.Vector3(0,0,0.35));
  game.camera.lookAt(world);
  game.camera.updateMatrixWorld(true);
}
function stageAcquirePose(game, local) {
  game.playerRoot.position.copy(game.route.root.localToWorld(point(local).add(new THREE.Vector3(0,0,0.76))));
  aim(game,local);
}
function nativeUnit(game, phaseList=['veins','garden_transit','settled']) {
  const {route}=game;
  return route.livingCycle.units.find((u,i)=>phaseList.includes(u.phase)&&route.livingMatterMeshes[i]?.body.visible);
}
function unitPos(game,unit) {
  return game.route.livingMatterMeshes[game.route.livingCycle.units.indexOf(unit)].body.position.toArray();
}
function mount(game, cellId) {
  const {frame,route}=game;
  if(cellId!==SILT_FLOW_CELL)route.onRuntimeUnmount(frame);
  frame.activeCellId=cellId;
  frame.firstSliceRuntimeMount={activeRuntimeCellId:cellId,mountSequence:frame.firstSliceRuntimeMount.mountSequence+1,
    activeSystemIds:cellId===SILT_FLOW_CELL?['siltPressureRouteSystem']:[]};
  if(cellId===SILT_FLOW_CELL)route.onRuntimeMount(frame);
}
function captureGrain(game,unit) {
  const {route}=game;
  const trajectory=route.siltTrajectory.get(unit.id);
  const held=route.siltTrajectory.held.get(unit.id);
  const memory=route.materialIdentity.get(unit.id);
  return {id:unit.id,generation:unit.generation,phase:unit.phase,pose:vec(unitPos(game,unit)),
    coreLocal:vec(route.root.worldToLocal(game.playerRoot.position.clone()).toArray()),
    owner:memory?.owner,gripPose:vec(route.siltGrip.position),heldVelocity:vec(held?.velocity),
    velocity:vec(trajectory?.velocity),history:route.siltTrajectory.snapshot(),seat:route.siltPlateSeat.snapshot(),
    events:game.frame.siltPressureRoute.transactionTrace.events.slice(-4),...summarize(game)};
}
function grainRun(isPad,withFlow=false) {
  const game=makeMountedSilt(withFlow);
  const d=drive(game,isPad);
  const rows=[];
  const setup=setupRoute(game,d);
  let unit;
  for(let i=0;i<700&&!unit;i++){d.tick();unit=nativeUnit(game);}
  assert.ok(unit,'Stock produced an eligible visible grain');
  rows.push({stage:'free',...captureGrain(game,unit)});
  d.stabilize(true);
  for(let i=0;i<45&&game.route.siltGrip.heldId!==unit.id;i++) {
    stageAcquirePose(game,unitPos(game,unit));
    d.tick();
    if(game.frame.siltMaterialAim.candidateId===unit.id) {
      d.interact(true); d.tick(); d.interact(false); d.tick();
    }
  }
  assert.equal(game.route.siltGrip.heldId,unit.id,'production grip accepted specific grain');
  rows.push({stage:'gripped',...captureGrain(game,unit)});
  const original=point(game.route.siltGrip.position);
  if(isPad) axes[0]=0.55; else keyboard(d.input,'KeyD',true);
  d.ticks(12,true);
  if(isPad) axes[0]=0; else keyboard(d.input,'KeyD',false);
  d.tick();
  assert.ok(point(game.route.siltGrip.position).distanceTo(original)>0.005,'held object follows actual movement');
  rows.push({stage:'after carrying through real movement controller',...captureGrain(game,unit)});
  game.camera.lookAt(game.camera.position.clone().add(new THREE.Vector3(0,0,5)));
  game.camera.updateMatrixWorld(true);
  d.tick();
  assert.notEqual(game.frame.siltMaterialAim.candidateId,unit.id);
  assert.equal(game.route.siltGrip.heldId,unit.id);
  rows.push({stage:'retargeted toward empty space while held',...captureGrain(game,unit)});
  d.cancel(true);d.tick();d.cancel(false);
  assert.equal(game.route.siltGrip.heldId,unit.id);
  rows.push({stage:'Cancel while holding grain',...captureGrain(game,unit)});
  d.pulse(true);d.ticks(75);
  assert.equal(game.route.siltGrip.heldId,unit.id);
  rows.push({stage:'charge while holding grain',...captureGrain(game,unit)});
  d.pulse(false);d.tick();
  assert.equal(game.frame.input.pulseReleaseKind,'charged');
  assert.equal(game.route.siltGrip.heldId,unit.id);
  rows.push({stage:'charged Pulse release, no throw',...captureGrain(game,unit)});
  d.absorb(1);d.ticks(12);d.absorb(0);d.tick();
  assert.equal(game.route.siltGrip.heldId,unit.id);
  rows.push({stage:'held Absorb retracted grain, no material credit',...captureGrain(game,unit)});
  d.pulse(true);d.tick();d.pulse(false);d.tick();
  rows.push({stage:'quick Pulse on same grain',...captureGrain(game,unit)});
  d.interact(true);d.tick();d.interact(false);
  assert.equal(game.route.siltGrip.heldId,null);
  assert.ok(game.route.siltTrajectory.has(unit.id));
  rows.push({stage:'A/E released to independent trajectory',...captureGrain(game,unit)});
  d.ticks(11);
  rows.push({stage:'free drift',...captureGrain(game,unit)});
  for(let i=0;i<35&&game.route.siltGrip.heldId!==unit.id;i++) {
    stageAcquirePose(game,unitPos(game,unit));
    d.tick();
    if(game.frame.siltMaterialAim.candidateId===unit.id){d.interact(true);d.tick();d.interact(false);d.tick();}
  }
  assert.equal(game.route.siltGrip.heldId,unit.id);
  rows.push({stage:'reacquired same identity',...captureGrain(game,unit)});

  if(withFlow) {
    const before=captureGrain(game,unit);
    const priorRadius=game.route.siltGripLocalOffset.length();
    const previous=game.playerRoot.position.clone();
    shelfPose(game);
    d.ticks(22);
    assert.equal(game.frame.targeting.targetId,SILT_FLOW_SITE);
    assert.equal(game.route.siltGrip.heldId,unit.id);
    rows.push({stage:'canonical aim changed from empty to Shelf while same grain held',...captureGrain(game,unit)});
    d.absorb(0.8);d.ticks(38);
    assert.ok(game.frame.coreFlow?.result?.acceptedCurrent01>0);
    assert.equal(game.route.siltGrip.heldId,unit.id);
    assert.equal(game.frame.input.absorbHeld,false);
    assert.equal(game.route.siltGripLocalOffset.length(),priorRadius);
    assert.equal(game.route.materialIdentity.get(unit.id).owner,before.owner);
    rows.push({stage:'Flow accepted by Shelf while grain stays held with same tether radius',...captureGrain(game,unit)});
    game.playerRoot.position.copy(previous);aim(game,unitPos(game,unit));d.ticks(3);
    assert.notEqual(game.frame.targeting.targetId,SILT_FLOW_SITE);
    assert.equal(game.frame.input.absorbHeld,false);
    assert.equal(game.frame.coreFlow.result,null);
    assert.equal(game.route.siltGrip.heldId,unit.id);
    rows.push({stage:'canonical Shelf aim lost while held RT remains excluded from Absorb',...captureGrain(game,unit)});
    d.absorb(0);d.tick();
  }
  const localOffset=game.route.siltGripLocalOffset;
  const garden=point(game.route.siltContact.position);
  game.playerRoot.position.copy(game.route.root.localToWorld(garden.clone().sub(localOffset)));
  aim(game,garden.toArray());
  d.ticks(15);
  for(let i=0;i<8&&!game.route.siltContact.imprinted;i++){d.pulse(true);d.tick();d.pulse(false);d.tick();d.ticks(2);}
  rows.push({stage:'authored contact after applied Pulse(s)',contact:game.route.siltContact.snapshot(),...captureGrain(game,unit)});
  assert.equal(game.route.siltContact.imprinted,true);
  if(game.route.siltContact.imprinted){
    d.interact(true);d.tick();d.interact(false);d.tick();
    assert.equal(game.route.siltPlateSeat.unitId,unit.id);
    rows.push({stage:'placement using A/E at authenticated Garden contact',...captureGrain(game,unit)});
  }
  d.stabilize(false);d.tick();
  rows.push({stage:'release Stabilize',...captureGrain(game,unit)});
  const anchor=game.route.entryAnchor.clone();
  const receiptsBefore=game.ledger.snapshot({withRecords:true});
  mount(game,'CELL_SIGNAL_CHORUS_NERVE_001');
  game.playerRoot.position.copy(anchor);
  mount(game,SILT_FLOW_CELL);d.tick();
  rows.push({stage:'same-session remount',...captureGrain(game,unit)});
  assert.equal(game.route.materialIdentity.totalMass(),8);
  assert.deepEqual(game.ledger.snapshot({withRecords:true}),receiptsBefore);
  assert.equal(game.route.siltPlateSeat.unitId,unit.id);
  stageAcquirePose(game,unitPos(game,unit));
  d.stabilize(true);d.tick();d.interact(true);d.tick();d.interact(false);d.tick();
  assert.equal(game.route.siltGrip.heldId,unit.id);
  assert.equal(game.route.siltPlateSeat.unitId,null);
  rows.push({stage:'extracted the same seated grain after remount',...captureGrain(game,unit)});
  d.stabilize(false);d.tick();
  assert.equal(game.route.siltGrip.heldId,null);
  assert.ok(game.route.siltTrajectory.has(unit.id));
  rows.push({stage:'Stabilize release while holding returned the grain to free trajectory',...captureGrain(game,unit)});
  return {input:isPad?'standard mapped gamepad mock':'actual key event handlers',setup,rows};
}
const layouts = {'deep':[3,0,0],'balanced':[1,1,1],'membrane':[0,0,3],'mixed':[2,0,1]};
function shelfPose(game) {
  const patch=game.territory.readFlowPatch(game.frame);
  game.playerRoot.position.copy(patch.center).add(new THREE.Vector3(0,0,1.18));
  game.camera.position.copy(game.playerRoot.position).add(new THREE.Vector3(0,0,0.45));
  game.camera.lookAt(patch.center);game.camera.updateMatrixWorld(true);
  return patch;
}
function shelfRun({enabled=true,blocked=false,layout='balanced',retarget=false,demand=0.8}={}) {
  const game=makeMountedSilt(enabled,layouts[layout]);
  const d=drive(game,true);
  const patch=enabled?shelfPose(game):null;
  if(!patch) {
    const reference=makeMountedSilt(true,layouts[layout]);
    shelfPose(reference);
    game.playerRoot.position.copy(reference.playerRoot.position);
    game.camera.position.copy(reference.camera.position);
    game.camera.quaternion.copy(reference.camera.quaternion);
    game.camera.updateMatrixWorld(true);
  }
  if(blocked) {
    const blocker=new THREE.Mesh(new THREE.BoxGeometry(1,1,.06),new THREE.MeshBasicMaterial());
    blocker.position.copy(patch.center).add(new THREE.Vector3(0,0,0.38));
    game.scene.add(blocker);blocker.updateMatrixWorld(true);game.obstacles.push(blocker);
  }
  d.stabilize(true);d.ticks(14);
  const before=summarize(game);
  d.absorb(demand);
  let first=null;
  for(let i=0;i<45;i++){d.tick(); if(!first&&game.frame.coreFlow?.result)first=summarize(game);}
  const held=summarize(game);
  d.pulse(true);d.tick();d.pulse(false);d.tick();
  const pulse=summarize(game);
  d.ticks(180);
  const sustained=summarize(game);
  let handoff=null;
  if(retarget) {
    d.stabilize(false);
    game.playerRoot.position.x+=7;
    d.tick();
    const away=summarize(game);
    d.stabilize(true);shelfPose(game);d.ticks(14);
    handoff={away,reselectedHeldRT:summarize(game)};
  }
  d.absorb(0); d.tick();
  const release=summarize(game);
  d.stabilize(false);d.tick();
  d.ticks(180);
  const recovered=summarize(game);
  const anchor=game.route.entryAnchor.clone();
  mount(game,'CELL_SIGNAL_CHORUS_NERVE_001');game.playerRoot.position.copy(anchor);
  mount(game,SILT_FLOW_CELL);d.tick();
  const remount=summarize(game);
  if(enabled&&!blocked)assert.ok(first?.flow.accepted>0&&first.flow.debit>0);
  if(blocked)assert.equal(first,null);
  if(!enabled)assert.equal(held.input.absorb,true);
  assert.equal(remount.flow.imprint,release.flow.imprint);
  assert.equal(remount.mass,8);
  return {layout,demand,traits:game.frame.corePerformance.traits,before,first,held,pulse,sustained,handoff,release,recovered,remount};
}
function arbitration() {
  const game=makeMountedSilt(true),d=drive(game,true);
  d.absorb(0.8);d.tick();
  const before=summarize(game);
  shelfPose(game);d.stabilize(true);d.ticks(20);
  const selected=summarize(game);
  assert.equal(selected.input.absorb,true);
  assert.equal(selected.input.flow,0);
  assert.equal(selected.canonical,SILT_FLOW_SITE);
  d.absorb(0);d.tick();d.absorb(0.8);d.ticks(30);
  const fresh=summarize(game);
  assert.ok(fresh.flow.accepted>0);
  return {before,selected,fresh};
}

function attachmentRun(enabled) {
  const game=makeMountedSilt(enabled),d=drive(game,true);
  if(enabled) shelfPose(game);
  else{
    const ref=makeMountedSilt(true);shelfPose(ref);
    game.playerRoot.position.copy(ref.playerRoot.position);
    game.camera.position.copy(ref.camera.position);
    game.camera.quaternion.copy(ref.camera.quaternion);
    game.camera.updateMatrixWorld(true);
  }
  const core=game.playerRoot.position;
  const surfaceId=game.route.hcCrawlableSurfaceMeshes[0].userData.crawlableSurfaceId;
  // Stage only the upstream contact witness to keep the canonical aim and pose
  // identical. Attachment acquisition and Flow acceptance remain production calls.
  game.frame.coreTendrilSupportPlane={active:true,carriedSurfaceIdentity:true,surfaceId,
    supportCount:2,supportQuality01:.8,supportCentroid:{x:core.x,y:core.y-.35,z:core.z},supportNormal:{x:0,y:1,z:0}};
  assert.ok(surfaceId);
  d.stabilize(true);d.ticks(14);
  for(let i=0;i<4;i++) {
    game.movement.syncTendrilSupportPlane(game.frame);
    game.movement.updateChemistryAttachmentState(step,game.frame);
  }
  assert.equal(game.movement.attachmentActive,true);
  d.absorb(.8);
  for(let i=0;i<45;i++) {
    d.tick();
    game.movement.syncTendrilSupportPlane(game.frame);
    game.movement.updateChemistryAttachmentState(step,game.frame);
  }
  const live=summarize(game);
  assert.equal(live.flow.accepted>0,enabled);
  assert.equal(game.movement.attachmentActive,true);
  assert.equal(game.movement.attachmentOwnerSurfaceId,surfaceId);
  assert.equal(game.movement.attachmentOwnerAuthority,'authored_suction_support');
  d.absorb(0);d.tick();assert.equal(game.frame.coreFlow?.result??null,null);
  assert.equal(game.movement.attachmentActive,true);
  return {staged:'support witness at fixed pose, actual movement-owner acquisition and actual Shelf acceptance',
    surfaceId,owner:game.movement.attachmentOwnerAuthority,attached:game.movement.attachmentActive,live,release:summarize(game)};
}

const cases = {
  'attachment-default':()=>attachmentRun(false), 'attachment-flow':()=>attachmentRun(true),
  'keyboard-grain':()=>grainRun(false),'controller-grain':()=>grainRun(true),
  'controller-grain-and-flow':()=>grainRun(true,true),
  'low-deep':()=>shelfRun({layout:'deep',demand:0.46}),
  'low-balanced':()=>shelfRun({layout:'balanced',demand:0.46}),
  'low-membrane':()=>shelfRun({layout:'membrane',demand:0.46}),
  'low-mixed':()=>shelfRun({layout:'mixed',demand:0.46}),
  'default-at-shelf':()=>shelfRun({enabled:false}),
  'flow-blocked':()=>shelfRun({blocked:true}),
  'flow-balanced':()=>shelfRun({retarget:true}),
  'flow-deep':()=>shelfRun({layout:'deep'}),
  'flow-membrane':()=>shelfRun({layout:'membrane'}),
  'flow-mixed':()=>shelfRun({layout:'mixed'}), 'in-flight-absorb':arbitration
};
for(const [name,run] of Object.entries(cases)){
  try{audit.cases[name]={status:'PASS',result:run()};}
  catch(error){audit.cases[name]={status:'FAIL',error:error.stack};}
  save();
  console.log(name,audit.cases[name].status,audit.cases[name].error??'');
}
if(Object.values(audit.cases).some(r=>r.status==='FAIL'))process.exitCode=1;
