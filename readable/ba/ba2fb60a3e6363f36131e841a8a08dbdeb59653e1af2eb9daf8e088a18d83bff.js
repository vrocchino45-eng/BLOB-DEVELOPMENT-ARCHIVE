import { ConvergenceRegistry } from "../../../authored/registries/ConvergenceRegistry.js";

export class ConvergenceSystem {
  constructor(app) { this.app = app; this.activeRule = null; }

  onStageLoaded(stageId) {
    this.activeRule = ConvergenceRegistry[stageId] || null;
    this.app.convergenceReadout = this.activeRule?.synthesisState || null;
  }

  maybeMark(beatId, title, text, act4Flag, endingVectorKind) {
    const a = this.app;
    const key = `${a.stage.id}:${beatId}`;
    if (a.progressionSystem.hasSeenBeat(key)) return false;
    a.progressionSystem.markBeatSeen(key);
    if (act4Flag) a.progressionSystem.setAct4Flag(act4Flag);
    if (endingVectorKind) a.progressionSystem.nudgeEndingVector(endingVectorKind, 1);
    a.memoryLogSystem.pushEntry(title, text);
    return true;
  }

  update() {
    const a = this.app;
    if (!a.stage || !a.player || !this.activeRule) return;
    const dist0 = Math.hypot(a.player.position.x, a.player.position.z);

    if (a.stage.id === "twin_strand_confluence" && dist0 < 260) {
      this.maybeMark(this.activeRule.rewardBeatId, "Twin Strand Confluence", "Opposed readings become relational rather than contradictory.", "strandConfluenceRead", "witness");
    } else if (a.stage.id === "core_choir_fields" && dist0 < 320) {
      this.maybeMark(this.activeRule.rewardBeatId, "Core Choir Fields", "Resonance becomes collective intelligence when many cores align.", "choirResonanceRead", "resonant");
    } else if (a.stage.id === "beyond_shell" && Math.abs(a.player.position.x) < 180) {
      this.maybeMark(this.activeRule.rewardBeatId, "Beyond Shell", "The final threshold clarifies that depth, not escape, is the ending direction.", "beyondShellRead", "witness");
    } else if (a.stage.id === "great_host_interior" && dist0 < 280) {
      this.maybeMark(this.activeRule.rewardBeatId, "Great Host Interior", "The whole reveals itself from within. Earlier worlds become interior layers of one host.", "greatHostRead", "integration");
    } else if (a.stage.id === "final_integration_route" && Math.abs(a.player.position.x) < 200) {
      this.maybeMark(this.activeRule.rewardBeatId, "Final Integration Route", "Participation is now the question. The ending is shaped by relation.", "integrationRouteRead", "integration");
    }
  }
}
