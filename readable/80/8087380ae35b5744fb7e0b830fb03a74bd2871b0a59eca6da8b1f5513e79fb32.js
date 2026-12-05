export class V2ReportSystem {
  constructor(app) {
    this.app = app;
    this.panelEl = null;
  }

  ensureMounted() {
    if (this.panelEl) return;

    const el = document.createElement("div");
    this.panelEl = el;

    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.top = "50%";
    el.style.transform = "translate(-50%, -50%)";
    el.style.zIndex = "10001";
    el.style.width = "min(760px, calc(100vw - 40px))";
    el.style.maxHeight = "70vh";
    el.style.overflow = "auto";
    el.style.background = "rgba(8, 12, 20, 0.94)";
    el.style.border = "1px solid rgba(255,255,255,0.14)";
    el.style.borderRadius = "14px";
    el.style.padding = "18px 20px";
    el.style.color = "#eef7ff";
    el.style.display = "none";

    document.body.appendChild(el);
  }

  buildRows() {
    const p = this.app.progressionSystem;

    const chambers = [
      "vascular",
      "silt_burrows",
      "shell_pocket",
      "membrane_ridges",
      "bloom_storm_basin",
      "worker_tendril_route",
      "shadow_host_basin",
      "reverse_threshold_organ",
      "octave_lattice"
    ];

    return chambers.map((id) => {
      const visited = p.isVisited(id) ? "visited" : "open";
      const completed = p.isCompleted(id) ? "complete" : "incomplete";
      const nutrients = p.getStageNutrients(id);
      return { id, visited, completed, nutrients };
    });
  }

  show() {
    this.ensureMounted();

    const rows = this.buildRows();
    const roleBias = this.app.roleBiasSystem?.getLeadingBias?.() || "none";
    const endingVector = this.app.progressionSystem.getLeadingEndingVector?.() || "none";
    const currentStage = this.app.stage?.id || "none";
    const currentIdentity = this.app.v2LocalIdentity?.craftSeed?.title || "none";

    this.panelEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="font-size:18px;font-weight:700;">V2 Overlay Report</div>
        <div style="font-size:12px;opacity:0.8;">Press R again to close</div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin-bottom:14px;font-size:13px;">
        <div><strong>Content version</strong><br>${this.app.contentVersion}</div>
        <div><strong>Role bias</strong><br>${roleBias}</div>
        <div><strong>Ending vector</strong><br>${endingVector}</div>
        <div><strong>Current stage</strong><br>${currentStage}</div>
        <div><strong>Current craft seed</strong><br>${currentIdentity}</div>
        <div><strong>Nearest entity label</strong><br>${this.app.nearestEntity?.label || "none"}</div>
      </div>

      <div style="font-size:14px;font-weight:700;margin-bottom:8px;">Chamber Status</div>
      <div style="display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:8px;font-size:12px;margin-bottom:8px;opacity:0.85;">
        <div>Name</div>
        <div>Visit</div>
        <div>Completion</div>
        <div>Nutrients</div>
      </div>
      ${rows.map((row) => `
        <div style="display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:8px;font-size:12px;padding:6px 0;border-top:1px solid rgba(255,255,255,0.08);">
          <div>${row.id}</div>
          <div>${row.visited}</div>
          <div>${row.completed}</div>
          <div>${row.nutrients}</div>
        </div>
      `).join("")}
    `;

    this.panelEl.style.display = "block";
  }

  hide() {
    if (!this.panelEl) return;
    this.panelEl.style.display = "none";
  }

  toggle() {
    this.ensureMounted();
    if (this.panelEl.style.display === "block") {
      this.hide();
    } else {
      this.show();
    }
  }
}