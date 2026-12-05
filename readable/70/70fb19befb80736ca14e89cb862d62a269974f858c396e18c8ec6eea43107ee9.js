import { SandboxScenarioPresetRegistry } from "../../authored/presets/SandboxScenarioPresetRegistry.js";

export class SandboxScenarioController {
  constructor({ stateManager, stageManager, cameraSystem, hudSystem } = {}) {
    this.stateManager = stateManager;
    this.stageManager = stageManager;
    this.cameraSystem = cameraSystem;
    this.hudSystem = hudSystem;
  }

  listPresets() {
    return SandboxScenarioPresetRegistry;
  }

  launchPreset(presetId) {
    const preset = SandboxScenarioPresetRegistry.find(p => p.presetId === presetId) ?? null;
    if (!preset) return null;

    const stageId = preset.quadrantsUsed?.[0] ?? "QC";
    this.stageManager?.loadStage(stageId);
    this.cameraSystem?.setCameraMode(preset.cameraModeId);
    this.hudSystem?.setHUDMode(preset.hudMode);

    if (this.stateManager) {
      const state = this.stateManager.getState();
      state.session.activePresetId = presetId;

      switch (presetId) {
        case "PRE-001":
          state.player.core.state = "stable";
          state.player.core.burden = 0;
          state.player.core.relationLoad = 1;
          state.sandbox.spawnedSet = "starter_onboarding_set";
          state.sandbox.materialFocus = "starter_nutrient";
          this.stateManager.setStateProfile({
            pressure: "low",
            density: "low",
            contradiction: "none",
            synthesis: "none",
          });
          this.stateManager.setRecommendation("Test onboarding readability: chamber feel, minimal HUD, and first movement logic.");
          this.stateManager.setPresetOutcome("Starter onboarding conditions applied: low burden, low density, low pressure, starter nutrient focus.");
          this.stateManager.updateTestMatrix({
            "Stage readability": "active",
            "Material clarity": "active",
            "HUD usefulness": "active",
          });
          break;

        case "PRE-002":
          state.player.core.state = "charged";
          state.player.core.burden = 1;
          state.player.core.relationLoad = 2;
          state.sandbox.spawnedSet = "ecology_density_set";
          state.sandbox.materialFocus = "field_material";
          this.stateManager.setStateProfile({
            pressure: "medium",
            density: "high",
            contradiction: "low",
            synthesis: "low",
          });
          this.stateManager.setRecommendation("Test ecology readability: material families, open scale, and aerial camera usefulness.");
          this.stateManager.setPresetOutcome("Ecology stress conditions applied: denser content field, higher route complexity, field-material emphasis.");
          this.stateManager.updateTestMatrix({
            "Stage readability": "active",
            "Material clarity": "active",
            "Camera usefulness": "active",
            "Preset effect clarity": "active",
          });
          break;

        case "PRE-003":
          state.player.core.state = "unstable";
          state.player.core.burden = 2;
          state.player.core.relationLoad = 2;
          state.sandbox.spawnedSet = "inversion_test_set";
          state.sandbox.materialFocus = "counterpart_material";
          this.stateManager.setStateProfile({
            pressure: "high",
            density: "medium",
            contradiction: "high",
            synthesis: "low",
          });
          this.stateManager.setRecommendation("Test inversion readability: mirrored logic, contradiction-safe prompts, and orientation.");
          this.stateManager.setPresetOutcome("Inversion conditions applied: unstable state, counterpart material focus, contradiction-heavy read.");
          this.stateManager.updateTestMatrix({
            "Stage readability": "active",
            "Material clarity": "active",
            "Camera usefulness": "active",
            "Preset effect clarity": "active",
          });
          break;

        case "PRE-004":
          state.player.core.state = "synthesizing";
          state.player.core.burden = 1;
          state.player.core.relationLoad = 4;
          state.sandbox.spawnedSet = "confluence_relation_set";
          state.sandbox.materialFocus = "synthesis_material";
          this.stateManager.setStateProfile({
            pressure: "medium",
            density: "medium",
            contradiction: "low",
            synthesis: "high",
          });
          this.stateManager.setRecommendation("Test relation and synthesis reads: distributed meaning, bridge logic, and confluence materials.");
          this.stateManager.setPresetOutcome("Confluence conditions applied: high relation load, synthesis emphasis, distributed meaning test.");
          this.stateManager.updateTestMatrix({
            "Stage readability": "active",
            "Material clarity": "active",
            "HUD usefulness": "active",
            "Preset effect clarity": "active",
          });
          break;

        case "PRE-005":
          state.player.core.state = "surveying";
          state.player.core.burden = 0;
          state.player.core.relationLoad = 3;
          state.sandbox.spawnedSet = "comparison_sweep_set";
          state.sandbox.materialFocus = "mixed_test";
          this.stateManager.setStateProfile({
            pressure: "variable",
            density: "variable",
            contradiction: "variable",
            synthesis: "variable",
          });
          this.stateManager.setRecommendation("Sweep across quadrants and compare camera, HUD, and material readability without canon lock.");
          this.stateManager.setPresetOutcome("Comparison sweep applied: mixed test state, map-style review, cross-quadrant comparison emphasis.");
          this.stateManager.updateTestMatrix({
            "Stage readability": "active",
            "Material clarity": "active",
            "HUD usefulness": "active",
            "Camera usefulness": "active",
            "Preset effect clarity": "active",
          });
          break;

        default:
          this.stateManager.setRecommendation("Run sandbox comparisons and verify system readability.");
          this.stateManager.setPresetOutcome("Generic preset state applied.");
          break;
      }

      this.stateManager.setDevAction(`Launched preset ${presetId}`);
    }

    return preset;
  }
}