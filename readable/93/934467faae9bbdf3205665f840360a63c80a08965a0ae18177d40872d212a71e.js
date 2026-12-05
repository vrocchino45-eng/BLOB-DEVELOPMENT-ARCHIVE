import { V2MeaningRegistry } from "../../../authored/variants/V2/meaning/V2MeaningRegistry.js";

export class V2MeaningSystem {
  constructor(app) {
    this.app = app;
    this.activeRules = null;
  }

  onStageLoaded(stageId) {
    this.activeRules = this.app.contentVersion === "V2"
      ? (V2MeaningRegistry[stageId] || null)
      : null;

    this.app.v2ContainmentState = null;
    this.app.v2BloomWeatherState = null;
    this.app.v2AuthorityState = null;
    this.app.v2ReciprocalState = null;
  }

  worldToRuntime(stage, x, y) {
    return {
      x: x - stage.world.width * 0.5,
      z: y - stage.world.height * 0.5
    };
  }

  maybeMarkBeat(beatId, title, text) {
    const a = this.app;
    const key = `${a.stage.id}:${beatId}`;
    if (a.progressionSystem.hasSeenBeat(key)) return false;

    a.progressionSystem.markBeatSeen(key);
    a.memoryLogSystem.pushEntry(title, text);
    return true;
  }

  updateContainmentField() {
    const a = this.app;
    const rule = this.activeRules?.containmentField;
    if (!rule || !a.stage || !a.player) return;

    const pos = this.worldToRuntime(a.stage, rule.center.x, rule.center.y);
    const dx = pos.x - a.player.position.x;
    const dz = pos.z - a.player.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    a.v2ContainmentState = {
      distance: dist,
      radius: rule.radius
    };

    if (dist < rule.radius) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Shell Containment Deep Read",
        "Containment here is an active force. The pocket teaches what may move, gather, and remain possible."
      );
    }
  }

  updateBloomWeather() {
    const a = this.app;
    const rule = this.activeRules?.bloomWeather;
    if (!rule || !a.stage || !a.player) return;

    let contacts = 0;

    for (const zone of rule.zones) {
      const pos = this.worldToRuntime(a.stage, zone.x, zone.y);
      const dx = pos.x - a.player.position.x;
      const dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < zone.radius) contacts += 1;
    }

    a.v2BloomWeatherState = {
      contacts,
      totalZones: rule.zones.length
    };

    if (contacts >= rule.minimumZones) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Bloom Weather Deep Read",
        "The basin no longer reads as isolated bloom. Growth has become atmospheric pressure and ambient event."
      );
    }
  }

  updateAuthorityField() {
    const a = this.app;
    const rule = this.activeRules?.authorityField;
    if (!rule || !a.stage || !a.player) return;

    const pos = this.worldToRuntime(a.stage, rule.center.x, rule.center.y);
    const dx = pos.x - a.player.position.x;
    const dz = pos.z - a.player.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    a.v2AuthorityState = {
      distance: dist,
      radius: rule.radius
    };

    if (dist < rule.radius) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Shadow Authority Deep Read",
        "Authority in the basin is felt before it is stated. The field itself conditions what seems permissible."
      );
    }
  }

  updateReciprocalThreshold() {
    const a = this.app;
    const rule = this.activeRules?.reciprocalThreshold;
    if (!rule || !a.stage || !a.player) return;

    const left = this.worldToRuntime(a.stage, rule.leftGate.x, rule.leftGate.y);
    const right = this.worldToRuntime(a.stage, rule.rightGate.x, rule.rightGate.y);

    const leftDx = left.x - a.player.position.x;
    const leftDz = left.z - a.player.position.z;
    const rightDx = right.x - a.player.position.x;
    const rightDz = right.z - a.player.position.z;

    const leftDist = Math.sqrt(leftDx * leftDx + leftDz * leftDz);
    const rightDist = Math.sqrt(rightDx * rightDx + rightDz * rightDz);

    a.v2ReciprocalState = {
      leftDist,
      rightDist,
      gateRadius: rule.gateRadius
    };

    if (leftDist < rule.gateRadius && rightDist < rule.gateRadius) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Threshold Reciprocity Deep Read",
        "The organ does not merely pass you onward. It transforms departure and return together."
      );
    }
  }

  update() {
    if (this.app.contentVersion !== "V2") return;
    this.updateContainmentField();
    this.updateBloomWeather();
    this.updateAuthorityField();
    this.updateReciprocalThreshold();
  }
}