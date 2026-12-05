export class MemoryLogSystem {
  constructor(app) { this.app = app; this.panelEl = null; this.listEl = null; this.log = []; }

  ensureMounted() {
    if (this.panelEl) return;
    const panel = document.createElement("div");
    this.panelEl = panel;
    Object.assign(panel.style, {
      position: "fixed", right: "12px", top: "12px", zIndex: "9996", width: "320px",
      maxHeight: "40vh", overflow: "auto", background: "rgba(3, 8, 14, 0.72)",
      border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px",
      padding: "10px 12px", color: "#eaf6ff", fontSize: "12px", backdropFilter: "blur(6px)"
    });
    panel.innerHTML = '<div style="font-weight:700;margin-bottom:8px;">Memory Log</div><div data-log-list></div>';
    this.listEl = panel.querySelector("[data-log-list]");
    document.body.appendChild(panel);
  }

  pushEntry(title, text) {
    this.ensureMounted();
    this.log.unshift({ title, text });
    this.log = this.log.slice(0, 8);
    this.listEl.innerHTML = this.log.map((entry) => `
      <div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <div style="font-weight:600;margin-bottom:4px;">${entry.title}</div>
        <div style="line-height:1.4;color:#cfe7f5;">${entry.text}</div>
      </div>`).join("");
  }

  pushCraftSeed(title, text) { this.pushEntry(`Craft Seed: ${title}`, text); }
}
