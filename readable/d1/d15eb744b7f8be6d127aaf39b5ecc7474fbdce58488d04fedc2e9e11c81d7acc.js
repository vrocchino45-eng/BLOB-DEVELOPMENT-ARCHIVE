export class MilestoneTrackerSystem {
  constructor(app) { this.app = app; this.el = null; }

  ensureMounted() {
    if (this.el) return;
    const el = document.createElement("div");
    this.el = el;
    Object.assign(el.style, {
      position: "fixed", right: "12px", top: "220px", zIndex: "9995", width: "300px", maxHeight: "42vh",
      overflow: "auto", background: "rgba(8, 12, 20, 0.72)", border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: "10px", padding: "10px 12px", color: "#eef7ff", fontSize: "12px"
    });
    document.body.appendChild(el);
  }

  status(flag) { return flag ? "done" : "open"; }

  update() {
    this.ensureMounted();
    const p = this.app.progressionSystem;
    const rows = [
      ["Act 1 branches", this.status(p.areFirstBranchesComplete())],
      ["Bloom Pocket", this.status(p.isCompleted("bloom_pocket"))],
      ["Charge Pocket", this.status(p.isCompleted("charge_pocket"))],
      ["Aperture Fields", this.status(p.isVisited("aperture_fields"))],
      ["Helix Vista", this.status(p.isVisited("helix_vista"))],
      ["Act 3 entry", this.status(p.isVisited("inverted_shelf"))],
      ["Seed Exchange", this.status(p.getAct3Flag("seedPairingComplete"))],
      ["Octave Read", this.status(p.getAct3Flag("octaveRecurrenceRead"))],
      ["Act 4 entry", this.status(p.isVisited("twin_strand_confluence"))],
      ["Great Host", this.status(p.getAct4Flag("greatHostRead"))],
      ["Final Route", this.status(p.getAct4Flag("integrationRouteRead"))]
    ];
    this.el.innerHTML = `<div style="font-weight:700;margin-bottom:8px;">Milestone Tracker</div>${rows.map(([label, state]) => `<div style="display:flex;justify-content:space-between;gap:8px;margin:5px 0;"><span>${label}</span><span style="opacity:0.85;">${state}</span></div>`).join("")}`;
  }
}
