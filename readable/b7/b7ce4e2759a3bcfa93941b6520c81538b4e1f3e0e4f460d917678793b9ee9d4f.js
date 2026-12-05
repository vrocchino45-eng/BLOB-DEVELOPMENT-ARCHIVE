import { SandboxDevToolRegistry } from "../../authored/registries/SandboxDevToolRegistry.js";

export class SandboxDevPanelSystem {
  constructor({ stateManager } = {}) {
    this.stateManager = stateManager;
  }

  listTools() {
    return SandboxDevToolRegistry;
  }

  executeTool(toolId, payload = {}) {
    if (!this.stateManager) {
      return { toolId, payload };
    }

    const state = this.stateManager.getState();

    switch (toolId) {
      case "DEV-003":
        state.sandbox.spawnedSet = "teleport_anchor_preview";
        this.stateManager.setSpawnMeaning(
          "Teleport anchors are active. Read how entry position changes the interpretation of the same quadrant."
        );
        this.stateManager.setDevAction("Teleport test triggered.");
        this.stateManager.setRecommendation(
          "Compare entry readability between connector entry and direct quadrant entry."
        );
        this.stateManager.setPresetOutcome(
          "Teleport test staged: anchor-based comparison state applied."
        );
        this.stateManager.updateTestMatrix({
          "Stage readability": "active",
          "Preset effect clarity": "active",
        });
        break;

      case "DEV-004":
        state.sandbox.spawnedSet = "manual_spawn_test";
        this.stateManager.setSpawnMeaning(
          "Extra spawned test content is active. Read whether added density improves meaning or muddies the quadrant."
        );
        this.stateManager.setDevAction("Spawn test triggered.");
        this.stateManager.setRecommendation(
          "Check whether added spawned content improves or harms the current quadrant read."
        );
        this.stateManager.setPresetOutcome(
          "Spawn test staged: denser temporary content layer applied."
        );
        this.stateManager.setStateProfile({
          density: "high",
        });
        this.stateManager.updateTestMatrix({
          "Stage readability": "active",
          "Preset effect clarity": "active",
        });
        break;

      case "DEV-006":
        state.sandbox.timeState =
          state.sandbox.timeState === "paused" ? "running" : "paused";
        this.stateManager.setSpawnMeaning(
          state.sandbox.timeState === "paused"
            ? "Temporal motion is frozen. Use this to inspect composition, layout, and state without movement pressure."
            : "Temporal motion is active. Use this to judge how movement and timing affect readability."
        );
        this.stateManager.setDevAction(
          `Time state changed to ${state.sandbox.timeState}.`
        );
        this.stateManager.setRecommendation(
          "Compare readability between paused and running states."
        );
        this.stateManager.setPresetOutcome(
          `Time control applied: sandbox is now ${state.sandbox.timeState}.`
        );
        break;

      case "DEV-008":
        this.stateManager.setDevAction("Validation requested.");
        break;

      default:
        this.stateManager.setDevAction(`Executed ${toolId}.`);
        break;
    }

    return { toolId, payload };
  }
}