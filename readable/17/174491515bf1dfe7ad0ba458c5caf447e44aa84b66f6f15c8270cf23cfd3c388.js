export class V2MilestoneTrackerSystem {
  constructor(app) {
    this.app = app;
    this.el = null;
  }

  ensureMounted() {
    if (this.el) return;

    const el = document.createElement("div");
    this.el = el;

    el.style.position = "fixed";
    el.style.right = "12px";
    el.style.top = "460px";
    el.style.zIndex = "9994";
    el.style.width = "300px";
    el.style.maxHeight = "34vh";
    el.style.overflow = "auto";
    el.style.background = "rgba(10, 14, 24, 0.74)";
    el.style.border = "1px solid rgba(255,255,255,0.12)";
    el.style.borderRadius = "10px";
    el.style.padding = "10px 12px";
    el.style.color = "#eef7ff";
    el.style.fontSize = "12px";
    document.body.appendChild(el);
  }

  statusByVisit(stageId) {
    return this.app.progressionSystem.isVisited(stageId) ? "done" : "open";
  }

  statusByCompletion(stageId) {
    return this.app.progressionSystem.isCompleted(stageId) ? "done" : "open";
  }

  update() {
    this.ensureMounted();

    const enabled = this.app.contentVersion === "V2";
    this.el.style.display = enabled ? "block" : "none";
    if (!enabled) return;

    const rows = [
      ["Vascular", this.statusByCompletion("vascular")],
      ["Silt Burrows", this.statusByCompletion("silt_burrows")],
      ["Shell Pocket", this.statusByCompletion("shell_pocket")],
      ["Membrane Ridges", this.statusByCompletion("membrane_ridges")],
      ["Bloom Storm Basin", this.statusByCompletion("bloom_storm_basin")],
      ["Worker Tendril", this.statusByCompletion("worker_tendril_route")],
      ["Shadow Host Basin", this.statusByCompletion("shadow_host_basin")],
      ["Reverse Threshold", this.statusByCompletion("reverse_threshold_organ")],
      ["Octave Lattice", this.statusByVisit("octave_lattice")]
    ];

    this.el.innerHTML = `
      <div style="font-weight:700;margin-bottom:8px;">V2 Milestones</div>
      ${rows.map(([label, state]) => `
        <div style="display:flex;justify-content:space-between;gap:8px;margin:5px 0;">
          <span>${label}</span>
          <span style="opacity:0.85;">${state}</span>
        </div>
      `).join("")}
    `;
  }
}
