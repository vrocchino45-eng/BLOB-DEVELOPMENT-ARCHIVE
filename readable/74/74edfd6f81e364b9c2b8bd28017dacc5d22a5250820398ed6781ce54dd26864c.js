import { FieldRuleRegistry } from "../../../authored/registries/FieldRuleRegistry.js";

export class FieldMeaningSystem {
  constructor(app) { this.app = app; }

  worldToRuntime(stage, x, y) { return { x: x - stage.world.width * 0.5, z: y - stage.world.height * 0.5 }; }
  onStageLoaded(stageId) { this.app.activeFieldRules = FieldRuleRegistry[stageId] || null; }

  maybeMarkBeat(beatId, title, text) {
    const a = this.app;
    const key = `${a.stage.id}:${beatId}`;
    if (a.progressionSystem.hasSeenBeat(key)) return false;
    a.progressionSystem.markBeatSeen(key);
    a.memoryLogSystem.pushEntry(title, text);
    return true;
  }

  updateSignalPath() {
    const a = this.app;
    const rules = a.activeFieldRules;
    if (!rules?.signalPath || !a.stage || !a.player) return;
    const nodes = rules.signalPath.nodes || [];
    let nearestIndex = -1, nearestDist = Infinity;
    for (let i = 0; i < nodes.length; i += 1) {
      const pos = this.worldToRuntime(a.stage, nodes[i].x, nodes[i].y);
      const dx = pos.x - a.player.position.x, dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx*dx + dz*dz);
      if (dist < nearestDist) { nearestDist = dist; nearestIndex = i; }
    }
    a.fieldSignalState = nearestIndex >= 0 ? { nearestIndex, nearestDist, totalNodes: nodes.length } : null;
    if (nearestIndex === nodes.length - 1 && nearestDist < 120) {
      const marked = this.maybeMarkBeat(rules.signalPath.rewardBeatId, "Signal Route Read", "The stronger route became readable through signal spacing, not through walls.");
      if (marked) { a.roleBiasSystem.nudge("signal", 1); a.memoryLogSystem.pushCraftSeed("Signal Thread", "A future system could bind learned route-signals into usable guidance patterns."); }
    }
  }

  updateSocialCenter() {
    const a = this.app, rules = a.activeFieldRules;
    if (!rules?.socialCenter || !a.stage || !a.player) return;
    const pos = this.worldToRuntime(a.stage, rules.socialCenter.x, rules.socialCenter.y);
    const dx = pos.x - a.player.position.x, dz = pos.z - a.player.position.z;
    const dist = Math.sqrt(dx*dx + dz*dz);
    a.fieldSocialState = { centerDistance: dist, radius: rules.socialCenter.radius };
    if (dist < rules.socialCenter.radius) {
      const marked = this.maybeMarkBeat(rules.socialCenter.rewardBeatId, "Gathering Center Read", "Density, placement, and return behavior reveal that the field is socially organized.");
      if (marked) { a.roleBiasSystem.nudge("gather", 1); a.memoryLogSystem.pushCraftSeed("Gather Mark", "A future system could bind congregation patterns into social or summoning tools."); }
    }
  }

  updateHelixSeed() {
    const a = this.app, rules = a.activeFieldRules;
    if (!rules?.helixSeed || !a.stage || !a.player) return;
    let seenCount = 0;
    for (const point of rules.helixSeed.points || []) {
      const pos = this.worldToRuntime(a.stage, point.x, point.y);
      const dx = pos.x - a.player.position.x, dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx*dx + dz*dz);
      if (dist < 220) seenCount += 1;
    }
    a.fieldHelixState = { nearbyPoints: seenCount, totalPoints: rules.helixSeed.points.length };
    if (seenCount >= 2) {
      const marked = this.maybeMarkBeat(rules.helixSeed.rewardBeatId, "Helix Recurrence Seed", "Separated points begin to read as one repeating structural relation.");
      if (marked) { a.roleBiasSystem.nudge("helix", 1); a.memoryLogSystem.pushCraftSeed("Helix Seed", "A future system could bind recurrence patterns into transformation or resonance tools."); }
    }
  }

  update() { this.updateSignalPath(); this.updateSocialCenter(); this.updateHelixSeed(); }
}
