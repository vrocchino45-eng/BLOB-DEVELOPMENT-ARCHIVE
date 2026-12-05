import * as THREE from "three";

import { InputSystem } from "../../runtime/systems/input/InputSystem.js";
import { CameraSystem } from "../../runtime/systems/camera/CameraSystem.js";
import { PlayerSystem } from "../../runtime/systems/player/PlayerSystem.js";
import { StageSystem } from "../../runtime/systems/stage/StageSystem.js";
import { NutrientSystem } from "../../runtime/systems/nutrients/NutrientSystem.js";
import { EntitySystem } from "../../runtime/systems/entities/EntitySystem.js";
import { AbilitySystem } from "../../runtime/systems/abilities/AbilitySystem.js";
import { ObjectiveSystem } from "../../runtime/systems/objective/ObjectiveSystem.js";
import { ProgressionSystem } from "../../runtime/systems/progression/ProgressionSystem.js";
import { VfxSystem } from "../../runtime/systems/vfx/VfxSystem.js";
import { CinematicSystem } from "../../runtime/systems/cinematics/CinematicSystem.js";
import { FieldMeaningSystem } from "../../runtime/systems/field/FieldMeaningSystem.js";
import { MemoryLogSystem } from "../../runtime/systems/narrative/MemoryLogSystem.js";
import { ChapterBeatSystem } from "../../runtime/systems/narrative/ChapterBeatSystem.js";
import { RelicSystem } from "../../runtime/systems/narrative/RelicSystem.js";
import { OrbiterNarrativeSystem } from "../../runtime/systems/narrative/OrbiterNarrativeSystem.js";
import { RoleBiasSystem } from "../../runtime/systems/narrative/RoleBiasSystem.js";
import { InversionSystem } from "../../runtime/systems/inversion/InversionSystem.js";
import { Act3DeepeningSystem } from "../../runtime/systems/inversion/Act3DeepeningSystem.js";
import { ConvergenceSystem } from "../../runtime/systems/convergence/ConvergenceSystem.js";
import { EndingResolutionSystem } from "../../runtime/systems/ending/EndingResolutionSystem.js";

import { DevPanelSystem } from "../../runtime/debug/DevPanelSystem.js";
import { DebugOverlaySystem } from "../../runtime/debug/DebugOverlaySystem.js";
import { MilestoneTrackerSystem } from "../../runtime/debug/MilestoneTrackerSystem.js";

import { validateAuthoredContent } from "../../validation/validateAuthoredContent.js";
import { validateProjectIntegrity } from "../../validation/validateProjectIntegrity.js";

import { VersionContentResolver } from "../../runtime/systems/version/VersionContentResolver.js";

import { validateV2Content } from "../../validation/validateV2Content.js";
import { V2MilestoneTrackerSystem } from "../../runtime/debug/V2MilestoneTrackerSystem.js";

import { V2MeaningSystem } from "../../runtime/systems/version/V2MeaningSystem.js";
import { V2ChamberIdentitySystem } from "../../runtime/systems/version/V2ChamberIdentitySystem.js";
import { V2ReportSystem } from "../../runtime/debug/V2ReportSystem.js";

import { V2MeaningSystemPassB } from "../../runtime/systems/version/V2MeaningSystemPassB.js";

import { V2PolishSystem } from "../../runtime/systems/version/V2PolishSystem.js";

export class GameApp {

  setContentVersion(version) {
    this.contentVersion = version;
    this.versionResolver.setVersion(version);

    if (version === "V2") {
      validateV2Content();
    }
  }

  constructor({ canvas, ui }) {
    this.canvas = canvas;
    this.ui = ui;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 6000);
    this.clock = new THREE.Clock();

    this.keys = new Set();
    this.justPressed = new Set();
    this.lastGamepadButtons = new Map();

    this.stage = null;
    this.stageRuntime = null;
    this.player = null;
    this.currentStageRules = {};

    this.cameraMode = 0;
    this.cameraYaw = 0;
    this.cameraPitch = 0.62;
    this.mouseLookActive = false;
    this.mouseSensitivity = 0.0032;
    this.thirdPersonDistance = 135;
    this.thirdPersonHeightBase = 58;
    this.highAngleDistance = 240;
    this.highAngleHeight = 430;

    this.playerVelocity = new THREE.Vector3();
    this.playerFacing = new THREE.Vector3(0, 0, 1);
    this.exitInRange = null;
    this.finalChoiceInRange = null;
    this.nearestEntity = null;

    this.gamepadIndex = 0;
    this.gamepadMoveX = 0;
    this.gamepadMoveY = 0;
    this.gamepadLookX = 0;
    this.gamepadLookY = 0;
    this.gamepadInteractPressed = false;
    this.gamepadSprintHeld = false;
    this.gamepadPulsePressed = false;
    this.gamepadBladePressed = false;
    this.gamepadShieldHeld = false;
    this.gamepadVacuumHeld = false;

    this.abilityState = {
      pulseCooldown: 0,
      bladeCooldown: 0,
      shieldEnergy: 0
    };

    this.tmpVecA = new THREE.Vector3();
    this.tmpVecB = new THREE.Vector3();
    this.tmpVecC = new THREE.Vector3();
    this.tmpVecD = new THREE.Vector3();

    this.activeFieldRules = null;
    this.fieldSignalState = null;
    this.fieldSocialState = null;
    this.fieldHelixState = null;
    this.activeInversionState = null;
    this.inversionReadout = null;
    this.act3WorkerState = null;
    this.act3SeedState = null;
    this.act3MirrorState = null;
    this.act3OctaveState = null;
    this.convergenceReadout = null;

    this.contentVersion = "V1";
    this.versionResolver = new VersionContentResolver(this.contentVersion);

    this.setupScene();

    this.inputSystem = new InputSystem(this);
    this.cameraSystem = new CameraSystem(this);
    this.playerSystem = new PlayerSystem(this);
    this.stageSystem = new StageSystem(this);
    this.nutrientSystem = new NutrientSystem(this);
    this.entitySystem = new EntitySystem(this);
    this.abilitySystem = new AbilitySystem(this);
    this.objectiveSystem = new ObjectiveSystem(this);
    this.progressionSystem = new ProgressionSystem(this);
    this.vfxSystem = new VfxSystem(this);
    this.cinematicSystem = new CinematicSystem(this);
    this.memoryLogSystem = new MemoryLogSystem(this);
    this.chapterBeatSystem = new ChapterBeatSystem(this);
    this.relicSystem = new RelicSystem(this);
    this.orbiterNarrativeSystem = new OrbiterNarrativeSystem(this);
    this.roleBiasSystem = new RoleBiasSystem(this);
    this.fieldMeaningSystem = new FieldMeaningSystem(this);
    this.inversionSystem = new InversionSystem(this);
    this.act3DeepeningSystem = new Act3DeepeningSystem(this);
    this.convergenceSystem = new ConvergenceSystem(this);
    this.endingResolutionSystem = new EndingResolutionSystem(this);

    this.devPanelSystem = new DevPanelSystem(this);
    this.debugOverlaySystem = new DebugOverlaySystem(this);
    this.milestoneTrackerSystem = new MilestoneTrackerSystem(this);
    this.v2MilestoneTrackerSystem = new V2MilestoneTrackerSystem(this);

    this.v2MeaningSystem = new V2MeaningSystem(this);

    this.v2MeaningSystemPassB = new V2MeaningSystemPassB(this);
    this.v2ResonanceState = null;
    this.v2PressureState = null;
    this.v2RidgeState = null;
    this.v2LaborState = null;
    this.v2OctaveState = null;

    this.v2ChamberIdentitySystem = new V2ChamberIdentitySystem(this);

    this.v2PolishSystem = new V2PolishSystem(this);

    this.v2LocalIdentity = null;
    this.v2CraftSeedShown = false;

    this.v2ReportSystem = new V2ReportSystem(this);
    this.v2ContainmentState = null;
    this.v2BloomWeatherState = null;
    this.v2AuthorityState = null;
    this.v2ReciprocalState = null;

    validateAuthoredContent();
    validateProjectIntegrity();

    this.inputSystem.bindEvents();
    this.devPanelSystem.mount();
    this.resize();
    this.stageSystem.loadStage("surface_wake");
  }

  setupScene() {
    this.scene.background = new THREE.Color("#071019");
    this.scene.fog = new THREE.Fog(0x071019, 400, 2800);
    const ambient = new THREE.AmbientLight(0xc7ddff, 1.15);
    const keyLight = new THREE.DirectionalLight(0xd9ecff, 1.35);
    keyLight.position.set(260, 360, 210);
    this.scene.add(ambient, keyLight);
  }

  disposeGroup(group) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose?.();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose?.());
        else obj.material.dispose?.();
      }
    });
  }

  start() {
    this.renderer.setAnimationLoop(() => this.loop());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  clampPlayerToStage() {
    if (!this.stage || !this.player) return;
    const halfW = this.stage.world.width * 0.5 - 35;
    const halfH = this.stage.world.height * 0.5 - 35;
    this.player.position.x = THREE.MathUtils.clamp(this.player.position.x, -halfW, halfW);
    this.player.position.z = THREE.MathUtils.clamp(this.player.position.z, -halfH, halfH);
  }

   loop() {
    const dt = Math.min(this.clock.getDelta(), 0.033);
    const elapsed = this.clock.elapsedTime;

    this.inputSystem.update(dt);

    if (this.inputSystem.wasPressed("KeyC")) {
      this.cameraMode = (this.cameraMode + 1) % 3;
    }

    if (this.contentVersion === "V2" && this.inputSystem.wasPressed("KeyR")) {
      this.v2ReportSystem.toggle();
    }

    this.cameraSystem.updateLook(dt);
    this.playerSystem.update(dt);
    this.abilitySystem.update(dt);
    this.nutrientSystem.update(dt, elapsed);
    this.relicSystem.update(dt, elapsed);
    this.entitySystem.update(dt, elapsed);
    this.v2ChamberIdentitySystem.update(dt);

    this.v2PolishSystem.update(dt, elapsed);

    this.orbiterNarrativeSystem.update(dt);
    this.stageSystem.update(dt, elapsed);
    this.fieldMeaningSystem.update(dt);
    this.v2MeaningSystem.update(dt);

    this.v2MeaningSystemPassB.update(dt);

    this.inversionSystem.update(dt);
    this.act3DeepeningSystem.update(dt);
    this.convergenceSystem.update(dt);
    this.endingResolutionSystem.update(dt);
    this.vfxSystem.update(dt);
    this.objectiveSystem.update(dt);
    this.cinematicSystem.update(dt);
    this.cameraSystem.update(dt);
    this.debugOverlaySystem.update(dt);
    this.milestoneTrackerSystem.update(dt);
    this.v2MilestoneTrackerSystem.update(dt);

    this.renderer.render(this.scene, this.camera);
    this.justPressed.clear();
  }
 
}
