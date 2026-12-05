import { Act3MeaningRegistry } from "../../../authored/registries/Act3MeaningRegistry.js";

export class Act3DeepeningSystem {
  constructor(app) { this.app = app; this.activeRules = null; }

  onStageLoaded(stageId) {
    this.activeRules = Act3MeaningRegistry[stageId] || null;
    this.app.act3WorkerState = null;
    this.app.act3SeedState = null;
    this.app.act3MirrorState = null;
    this.app.act3OctaveState = null;
  }

  worldToRuntime(stage, x, y) { return { x: x - stage.world.width * 0.5, z: y - stage.world.height * 0.5 }; }

  maybeMarkBeat(beatId, title, text, act3Flag = null) {
    const a = this.app;
    const key = `${a.stage.id}:${beatId}`;
    if (a.progressionSystem.hasSeenBeat(key)) return false;
    a.progressionSystem.markBeatSeen(key);
    if (act3Flag) a.progressionSystem.setAct3Flag(act3Flag);
    a.memoryLogSystem.pushEntry(title, text);
    return true;
  }

  updateWorkerRoute() {
    const a = this.app;
    const rule = this.activeRules?.workerRoute;
    if (!rule || !a.stage || !a.player) return;
    let nearestIndex = -1, nearestDist = Infinity;
    for (let i = 0; i < rule.anchors.length; i += 1) {
      const pos = this.worldToRuntime(a.stage, rule.anchors[i].x, rule.anchors[i].y);
      const dx = pos.x - a.player.position.x, dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx*dx + dz*dz);
      if (dist < nearestDist) { nearestDist = dist; nearestIndex = i; }
    }
    a.act3WorkerState = { nearestIndex, nearestDist, totalAnchors: rule.anchors.length };
    if (nearestIndex === rule.anchors.length - 1 && nearestDist < 130) {
      this.maybeMarkBeat(rule.rewardBeatId, "Worker Route Read", "The string ecology is organized by labor and transmission. The route itself is social structure.", "workerRouteRead");
    }
  }

  updateSeedPairing() {
    const a = this.app;
    const rule = this.activeRules?.seedPairing;
    if (!rule || !a.stage || !a.player) return;
    const left = this.worldToRuntime(a.stage, rule.leftSeed.x, rule.leftSeed.y);
    const right = this.worldToRuntime(a.stage, rule.rightSeed.x, rule.rightSeed.y);
    const leftDist = Math.hypot(left.x - a.player.position.x, left.z - a.player.position.z);
    const rightDist = Math.hypot(right.x - a.player.position.x, right.z - a.player.position.z);
    a.act3SeedState = { leftDist, rightDist, pairRadius: rule.pairRadius };
    if (leftDist < rule.pairRadius && rightDist < rule.pairRadius) {
      this.maybeMarkBeat(rule.rewardBeatId, "Seed Pairing Read", "Exchange here binds counterpart futures. It is a pairing event, not a loose transfer.", "seedPairingComplete");
    }
  }

  updateMirroredField() {
    const a = this.app;
    const rule = this.activeRules?.mirroredField;
    if (!rule || !a.stage || !a.player) return;
    const pos = this.worldToRuntime(a.stage, rule.center.x, rule.center.y);
    const dist = Math.hypot(pos.x - a.player.position.x, pos.z - a.player.position.z);
    a.act3MirrorState = { distance: dist, radius: rule.radius };
    if (dist < rule.radius) {
      this.maybeMarkBeat(rule.rewardBeatId, "Mirrored Field Deep Read", "The same geometry now implies a different truth. Shape did not change first; ontology did.", "mirroredFieldDeepRead");
    }
  }

  updateOctaveRecurrence() {
    const a = this.app;
    const rule = this.activeRules?.octaveRecurrence;
    if (!rule || !a.stage || !a.player) return;
    let contacts = 0;
    for (const point of rule.points) {
      const pos = this.worldToRuntime(a.stage, point.x, point.y);
      if (Math.hypot(pos.x - a.player.position.x, pos.z - a.player.position.z) < 220) contacts += 1;
    }
    a.act3OctaveState = { contacts, totalPoints: rule.points.length };
    if (contacts >= rule.minimumContacts) {
      this.maybeMarkBeat(rule.rewardBeatId, "Octave Recurrence Read", "Repeated positions alter meaning by scale and relation. Recurrence is transformation.", "octaveRecurrenceRead");
    }
  }

  update() {
    this.updateWorkerRoute();
    this.updateSeedPairing();
    this.updateMirroredField();
    this.updateOctaveRecurrence();
  }
}
