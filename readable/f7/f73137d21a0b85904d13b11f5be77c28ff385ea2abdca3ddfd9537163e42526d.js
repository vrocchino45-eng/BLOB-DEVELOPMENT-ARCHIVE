import { SandboxStageManager } from "./runtime/stage/SandboxStageManager.js";
import { SandboxHUDSystem } from "./runtime/hud/SandboxHUDSystem.js";
import { SandboxCameraSystem } from "./runtime/camera/SandboxCameraSystem.js";
import { SandboxInputRouter } from "./runtime/input/SandboxInputRouter.js";
import { SandboxDevPanelSystem } from "./runtime/devtools/SandboxDevPanelSystem.js";
import { SandboxDebugOverlaySystem } from "./runtime/devtools/SandboxDebugOverlaySystem.js";
import { SandboxScenarioController } from "./runtime/devtools/SandboxScenarioController.js";
import { SandboxTimeController } from "./runtime/devtools/SandboxTimeController.js";
import { SandboxValidators } from "./runtime/devtools/SandboxValidators.js";
import { SandboxStateManager } from "./runtime/state/SandboxStateManager.js";

let sandboxContext = null;

export function initSandbox(options = {}) {
  if (sandboxContext) return sandboxContext;

  const stateManager = new SandboxStateManager();
  const stageManager = new SandboxStageManager({ stateManager });
  const hudSystem = new SandboxHUDSystem({ stateManager });
  const cameraSystem = new SandboxCameraSystem({ stateManager });
  const inputRouter = new SandboxInputRouter();
  const devPanel = new SandboxDevPanelSystem();
  const debugOverlay = new SandboxDebugOverlaySystem({ stateManager });
  const scenarioController = new SandboxScenarioController({ stateManager, stageManager, cameraSystem, hudSystem });
  const timeController = new SandboxTimeController();
  const validators = new SandboxValidators({ stateManager });

  sandboxContext = {
    stateManager,
    stageManager,
    hudSystem,
    cameraSystem,
    inputRouter,
    devPanel,
    debugOverlay,
    scenarioController,
    timeController,
    validators
  };

  stageManager.loadStage(options.startStageId ?? "QC");
  hudSystem.setHUDMode("minimal");
  cameraSystem.setCameraMode(stageManager.getDefaultCameraForCurrentStage());

  return sandboxContext;
}
