export class DevPanelSystem {
  constructor(app) {
    this.app = app;
    this.panel = null;
  }

  mount() {
    const panel = document.createElement("div");
    this.panel = panel;

    panel.style.position = "fixed";
    panel.style.right = "12px";
    panel.style.bottom = "12px";
    panel.style.zIndex = "9999";
    panel.style.background = "rgba(0,0,0,0.58)";
    panel.style.color = "white";
    panel.style.padding = "10px";
    panel.style.fontSize = "12px";
    panel.style.border = "1px solid rgba(255,255,255,0.14)";
    panel.style.borderRadius = "8px";
    panel.style.display = "flex";
    panel.style.flexDirection = "column";
    panel.style.gap = "8px";
    panel.style.pointerEvents = "auto";
    panel.style.maxWidth = "380px";

    panel.innerHTML = `
      <strong>BLOB DEV</strong>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button data-stage="surface_wake">Surface</button>
        <button data-stage="hub_chamber">Hub</button>
        <button data-stage="vascular">Vascular</button>
        <button data-stage="silt_burrows">Silt</button>
        <button data-stage="shell_pocket">Shell</button>
        <button data-stage="membrane_ridges">Membrane</button>
        <button data-stage="bloom_storm_basin">Storm</button>
        <button data-stage="worker_tendril_route">Tendril</button>
        <button data-stage="shadow_host_basin">Shadow</button>
        <button data-stage="reverse_threshold_organ">Reverse</button>
        <button data-stage="octave_lattice">Octave</button>
        <button data-stage="final_integration_route">Final</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button data-action="cycle_camera">Cycle Camera</button>
        <button data-action="reset_progression">Reset Save</button>
        <button data-action="validate_project">Validate V1</button>
        <button data-action="validate_v2">Validate V2</button>
        <button data-action="report_v2">V2 Report</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button data-action="use_v1">Use V1</button>
        <button data-action="use_v2">Use V2</button>
      </div>
      <div style="font-size:11px;opacity:0.75;">In V2, press R to toggle the overlay report.</div>
    `;

    panel.addEventListener("click", async (e) => {
      const stage = e.target?.dataset?.stage;
      const action = e.target?.dataset?.action;

      if (stage) {
        this.app.stageSystem.loadStage(stage);
      }

      if (action === "cycle_camera") {
        this.app.cameraMode = (this.app.cameraMode + 1) % 3;
      }

      if (action === "reset_progression") {
        this.app.progressionSystem.reset();
        this.app.stageSystem.loadStage("surface_wake");
      }

      if (action === "validate_project") {
        try {
          const mod = await import("../../validation/validateProjectIntegrity.js");
          mod.validateProjectIntegrity();
          this.app.memoryLogSystem.pushEntry("Validation", "V1 project integrity check passed.");
        } catch (error) {
          console.error(error);
          this.app.memoryLogSystem.pushEntry("Validation Failed", error.message || "Unknown V1 validation error.");
        }
      }

      if (action === "validate_v2") {
        try {
          const mod = await import("../../validation/validateV2Content.js");
          mod.validateV2Content();
          this.app.memoryLogSystem.pushEntry("Validation", "V2 content integrity check passed.");
        } catch (error) {
          console.error(error);
          this.app.memoryLogSystem.pushEntry("Validation Failed", error.message || "Unknown V2 validation error.");
        }
      }

      if (action === "report_v2") {
        this.app.v2ReportSystem.toggle();
      }

      if (action === "use_v1") {
        this.app.setContentVersion("V1");
        this.app.memoryLogSystem.pushEntry("Content Version", "Switched to V1 authored content.");
        this.app.stageSystem.loadStage("surface_wake");
      }

      if (action === "use_v2") {
        this.app.setContentVersion("V2");
        this.app.memoryLogSystem.pushEntry("Content Version", "Switched to V2 authored overlay content.");
      }
    });

    document.body.appendChild(panel);
  }
}