import { EndingFamilyRegistry } from "../../../authored/registries/EndingFamilyRegistry.js";
import { FinalChoiceRegistry } from "../../../authored/registries/FinalChoiceRegistry.js";

export class EndingResolutionSystem {
  constructor(app) {
    this.app = app;
    this.activeChoices = [];
    this.summaryEl = null;
    this.summaryVisible = false;
  }

  onStageLoaded(stageId) {
    this.activeChoices = FinalChoiceRegistry[stageId] || [];
    this.summaryVisible = false;
    this.hideSummary();
  }

  ensureSummaryMounted() {
    if (this.summaryEl) return;
    const el = document.createElement("div");
    this.summaryEl = el;
    Object.assign(el.style, {
      position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: "10000",
      width: "min(720px, calc(100vw - 40px))", background: "rgba(6, 10, 18, 0.94)",
      border: "1px solid rgba(255,255,255,0.16)", borderRadius: "14px", padding: "20px 22px",
      color: "#eef7ff", display: "none"
    });
    document.body.appendChild(el);
  }

  worldToRuntime(stage, x, y) { return { x: x - stage.world.width * 0.5, z: y - stage.world.height * 0.5 }; }

  showSummary() {
    this.ensureSummaryMounted();
    const key = this.app.progressionSystem.getEndingResolutionKey();
    const entry = EndingFamilyRegistry[key] || { family: "Unknown", description: "No ending family resolved." };
    const finalChoice = this.app.progressionSystem.getFinalChoice() || "none";
    const roleBias = this.app.roleBiasSystem?.getLeadingBias?.() || "none";
    const endingVector = this.app.progressionSystem.getLeadingEndingVector();
    const unstable = this.app.progressionSystem.state.unstablePressure;
    this.summaryEl.innerHTML = `
      <div style="font-size:20px;font-weight:700;margin-bottom:10px;">Ending Family: ${entry.family}</div>
      <div style="font-size:14px;line-height:1.55;margin-bottom:16px;">${entry.description}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;font-size:13px;line-height:1.45;">
        <div><strong>Final choice</strong><br>${finalChoice}</div>
        <div><strong>Role bias</strong><br>${roleBias}</div>
        <div><strong>Ending vector</strong><br>${endingVector}</div>
        <div><strong>Unstable pressure</strong><br>overgrowth=${unstable.overgrowth.toFixed(2)} | silence=${unstable.silence.toFixed(2)}</div>
      </div>
      <div style="margin-top:16px;font-size:12px;opacity:0.82;">Press Enter to dismiss.</div>`;
    this.summaryEl.style.display = "block";
    this.summaryVisible = true;
  }

  hideSummary() { if (this.summaryEl) this.summaryEl.style.display = "none"; this.summaryVisible = false; }

  updateChoices() {
    const a = this.app;
    if (a.stage?.id !== "final_integration_route" || !a.player) return;
    let inChoiceRange = null;
    for (const choice of this.activeChoices) {
      const pos = this.worldToRuntime(a.stage, choice.x, choice.y);
      const dist = Math.hypot(pos.x - a.player.position.x, pos.z - a.player.position.z);
      if (dist < choice.radius) { inChoiceRange = choice; break; }
    }
    a.finalChoiceInRange = inChoiceRange;
    if (inChoiceRange && a.inputSystem.wasPressed("KeyE")) {
      a.progressionSystem.setFinalChoice(inChoiceRange.endingBias);
      a.memoryLogSystem.pushEntry(inChoiceRange.title, inChoiceRange.text);
      a.progressionSystem.nudgeEndingVector(inChoiceRange.endingBias, 2);
    }
  }

  updateSummaryToggle() {
    const a = this.app;
    if (a.stage?.id !== "final_integration_route") return;
    if (a.inputSystem.wasPressed("Enter")) {
      if (this.summaryVisible) this.hideSummary(); else this.showSummary();
    }
  }

  updateUnstablePressure() {
    const a = this.app;
    if (!a.stage) return;
    if (a.stage.id === "final_integration_route" && !a.progressionSystem.getFinalChoice()) a.progressionSystem.nudgeUnstable("silence", 0.02);
    if (a.stage.id === "core_choir_fields" && a.roleBiasSystem?.getLeadingBias?.() === "signal") a.progressionSystem.nudgeUnstable("silence", 0.005);
  }

  update() {
    this.updateChoices();
    this.updateSummaryToggle();
    this.updateUnstablePressure();
  }
}
