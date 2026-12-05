import { V2MeaningRegistry_PassB } from "../../../authored/variants/V2/meaning/V2MeaningRegistry_PassB.js";

export class V2MeaningSystemPassB {
  constructor(app) {
    this.app = app;
    this.activeRules = null;
  }

  onStageLoaded(stageId) {
    this.activeRules = this.app.contentVersion === "V2"
      ? (V2MeaningRegistry_PassB[stageId] || null)
      : null;

    this.app.v2ResonanceState = null;
    this.app.v2PressureState = null;
    this.app.v2RidgeState = null;
    this.app.v2LaborState = null;
    this.app.v2OctaveState = null;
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

  updateResonanceRoute() {
    const a = this.app;
    const rule = this.activeRules?.resonanceRoute;
    if (!rule || !a.stage || !a.player) return;

    let nearestIndex = -1;
    let nearestDist = Infinity;

    for (let i = 0; i < rule.nodes.length; i += 1) {
      const pos = this.worldToRuntime(a.stage, rule.nodes[i].x, rule.nodes[i].y);
      const dx = pos.x - a.player.position.x;
      const dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIndex = i;
      }
    }

    a.v2ResonanceState = {
      nearestIndex,
      nearestDist,
      totalNodes: rule.nodes.length
    };

    if (nearestIndex === rule.nodes.length - 1 && nearestDist < 130) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Vascular Resonance Deep Read",
        "Timing, spacing, and charge finally align into a single route law."
      );
    }
  }

  updatePressureField() {
    const a = this.app;
    const rule = this.activeRules?.pressureField;
    if (!rule || !a.stage || !a.player) return;

    const pos = this.worldToRuntime(a.stage, rule.center.x, rule.center.y);
    const dx = pos.x - a.player.position.x;
    const dz = pos.z - a.player.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    a.v2PressureState = {
      distance: dist,
      radius: rule.radius
    };

    if (dist < rule.radius) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Silt Pressure Deep Read",
        "The burrows teach that hunger becomes architectural when pressure shapes every local decision."
      );
    }
  }

  updateRidgeBands() {
    const a = this.app;
    const rule = this.activeRules?.ridgeBands;
    if (!rule || !a.stage || !a.player) return;

    let contacts = 0;

    for (const zone of rule.zones) {
      const pos = this.worldToRuntime(a.stage, zone.x, zone.y);
      const dx = pos.x - a.player.position.x;
      const dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < zone.radius) contacts += 1;
    }

    a.v2RidgeState = {
      contacts,
      totalZones: rule.zones.length
    };

    if (contacts >= rule.minimumZones) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Membrane Edge Deep Read",
        "The ridges stop being scenery and become a way to judge route quality, exposure, and safety."
      );
    }
  }

  updateLaborSpine() {
    const a = this.app;
    const rule = this.activeRules?.laborSpine;
    if (!rule || !a.stage || !a.player) return;

    let nearestIndex = -1;
    let nearestDist = Infinity;

    for (let i = 0; i < rule.anchors.length; i += 1) {
      const pos = this.worldToRuntime(a.stage, rule.anchors[i].x, rule.anchors[i].y);
      const dx = pos.x - a.player.position.x;
      const dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIndex = i;
      }
    }

    a.v2LaborState = {
      nearestIndex,
      nearestDist,
      totalAnchors: rule.anchors.length
    };

    if (nearestIndex === rule.anchors.length - 1 && nearestDist < 130) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Tendril Assignment Deep Read",
        "The route no longer feels optional. Labor has become the geometry of movement."
      );
    }
  }

  updateOctavePositions() {
    const a = this.app;
    const rule = this.activeRules?.octavePositions;
    if (!rule || !a.stage || !a.player) return;

    let contacts = 0;

    for (const point of rule.points) {
      const pos = this.worldToRuntime(a.stage, point.x, point.y);
      const dx = pos.x - a.player.position.x;
      const dz = pos.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 220) contacts += 1;
    }

    a.v2OctaveState = {
      contacts,
      totalPoints: rule.points.length
    };

    if (contacts >= rule.minimumContacts) {
      this.maybeMarkBeat(
        rule.rewardBeatId,
        "Octave Structure Deep Read",
        "The lattice reveals recurrence as positional law rather than repeated decoration."
      );
    }
  }

  update() {
    if (this.app.contentVersion !== "V2") return;
    this.updateResonanceRoute();
    this.updatePressureField();
    this.updateRidgeBands();
    this.updateLaborSpine();
    this.updateOctavePositions();
  }
}