import { InputManager } from "../core/InputManager.js";
import { GameStateManager } from "./GameStateManager.js";
import { TitleState } from "../states/TitleState.js";
import { Hud } from "../ui/Hud.js";
import { FadeOverlay } from "../ui/FadeOverlay.js";
import { DebugOverlay } from "../debug/DebugOverlay.js";
import { DevPanel } from "../debug/DevPanel.js";
import { RouteMemorySystem } from "../runtime/systems/hub/RouteMemorySystem.js";
import { RouteConsequenceSystem } from "../runtime/systems/hub/RouteConsequenceSystem.js";
import { RebirthStateSystem } from "../runtime/systems/rebirth/RebirthStateSystem.js";
import { validateV3StartupSlice } from "../validation/validateV3StartupSlice.js";
import { PlayerRuntimeSpineSlice } from "../runtime/PlayerRuntimeSpineSlice.js";

export class Game {
  constructor(engine) {
    this.engine = engine;
    this.scene = engine.scene;
    this.camera = engine.camera;

    this.input = new InputManager();
    this.hud = new Hud();
    this.fade = new FadeOverlay();
    this.debugOverlay = new DebugOverlay(this);
    this.devPanel = new DevPanel(this);

    this.stateManager = new GameStateManager(this);
    this.routeMemorySystem = new RouteMemorySystem(this);
    this.routeConsequenceSystem = new RouteConsequenceSystem(this);
    this.rebirthStateSystem = new RebirthStateSystem(this);
    this.apertureFieldCompleted = false;

    this.runtimeSpineSlice = new PlayerRuntimeSpineSlice(this);
    this.playerCoreSystem = this.runtimeSpineSlice.playerCoreSystem;
    this.absorptionSystem = this.runtimeSpineSlice.absorptionSystem;
    this.objectiveLatticeSystem = this.runtimeSpineSlice.objectiveLatticeSystem;
    this.scenarioLabState = this.runtimeSpineSlice.scenarioLabState;
    this.currentRegionContext = this.runtimeSpineSlice.currentRegionContext;
    this.discoveryStateSystem = this.runtimeSpineSlice.discoveryStateSystem;
    this.hudController = this.runtimeSpineSlice.hudController;
    this.livingMenuController = this.runtimeSpineSlice.menuController;

    this.sliceStatus = {
      validation: "unknown",
      sliceName: "startup_slice_v1"
    };
  }

  start() {
    this.devPanel.mount();
    this.runtimeSpineSlice.mount();
    this.stateManager.change(new TitleState(this));
  }

  validateStartupSlice() {
    try {
      validateV3StartupSlice();
      this.sliceStatus.validation = "passed";
      this.hud.setHint("V3 startup slice validation passed.");
    } catch (error) {
      console.error(error);
      this.sliceStatus.validation = "failed";
      this.hud.setHint(error.message || "V3 startup slice validation failed.");
    }
  }

  update(dt, elapsed) {
    this.input.update();
    this.livingMenuController.handleInput(this.input);

    if (this.input.wasPressed("KeyV")) {
      this.validateStartupSlice();
    }

    this.stateManager.update(dt, elapsed);
    this.runtimeSpineSlice.update();
    this.livingMenuController.render();
    this.debugOverlay.update();
    this.input.endFrame();
  }

  render() {
    this.stateManager.render();
  }
}