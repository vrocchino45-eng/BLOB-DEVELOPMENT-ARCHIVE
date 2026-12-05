export class CinematicSystem {
  constructor(app) {
    this.app = app;
    this.activeMessage = null;
    this.dismissTimer = 0;
    this.fired = new Set();
    this.overlayEl = null;
  }

  ensureMounted() {
    if (this.overlayEl) return;

    const el = document.createElement("div");
    this.overlayEl = el;

    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.top = "72px";
    el.style.transform = "translateX(-50%)";
    el.style.zIndex = "9997";
    el.style.minWidth = "320px";
    el.style.maxWidth = "680px";
    el.style.padding = "14px 18px";
    el.style.borderRadius = "12px";
    el.style.background = "rgba(5,10,18,0.82)";
    el.style.border = "1px solid rgba(255,255,255,0.14)";
    el.style.color = "#ecf7ff";
    el.style.textAlign = "center";
    el.style.pointerEvents = "none";
    el.style.opacity = "0";
    el.style.transition = "opacity 180ms ease";

    document.body.appendChild(el);
  }

  resetForStage() {
    this.activeMessage = null;
    this.dismissTimer = 0;
  }

  worldToRuntime(stage, x, y) {
    return {
      x: x - stage.world.width * 0.5,
      z: y - stage.world.height * 0.5
    };
  }

  showMessage(title, text, duration = 3.2) {
    this.ensureMounted();
    this.activeMessage = { title, text };
    this.dismissTimer = duration;

    this.overlayEl.innerHTML = `
      <div style="font-size:14px;font-weight:700;letter-spacing:0.03em;margin-bottom:6px;">${title}</div>
      <div style="font-size:13px;line-height:1.45;">${text}</div>
    `;
    this.overlayEl.style.opacity = "1";
  }

  update(dt) {
    const a = this.app;
    if (!a.stage || !a.player) return;

    const triggers = a.versionResolver?.getCinematicTriggers(a.stage.id) || [];

    for (const trigger of triggers) {
      const fireKey = `${a.contentVersion}:${a.stage.id}:${trigger.id}`;
      if (trigger.once && this.fired.has(fireKey)) continue;

      if (trigger.type === "proximity") {
        const pos = this.worldToRuntime(a.stage, trigger.x, trigger.y);
        const dx = pos.x - a.player.position.x;
        const dz = pos.z - a.player.position.z;
        const dist = Math.sqrt(dx * dx + dz * dz);

        if (dist <= trigger.radius) {
          this.showMessage(trigger.title, trigger.text);
          this.fired.add(fireKey);
        }
      }
    }

    if (this.dismissTimer > 0) {
      this.dismissTimer -= dt;
      if (this.dismissTimer <= 0 && this.overlayEl) {
        this.overlayEl.style.opacity = "0";
      }
    }
  }
}