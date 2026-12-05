import { ChamberTraversalRegistry } from "../../authored/chambers/ChamberTraversalRegistry.js";

export class StoryTraversalManager {
  constructor() {
    this.registry = ChamberTraversalRegistry;
    this.defaultState = {
      activeChamberId: null,
      playerCell: null,
      unlockedGates: {},
      triggeredCells: {},
      chamberFlags: {},
    };
  }

  getTraversal(chamberId) {
    return this.registry.find((entry) => entry.chamberId === chamberId) || null;
  }

  hasTraversal(chamberId) {
    return !!this.getTraversal(chamberId);
  }

  ensureTraversalState(session, chamberId) {
    session.traversal ??= {};
    session.traversal.byChamber ??= {};

    const traversal = this.getTraversal(chamberId);
    if (!traversal) return null;

    if (!session.traversal.byChamber[chamberId]) {
      session.traversal.byChamber[chamberId] = {
        playerCell: { ...traversal.playerStartCell },
        unlockedGates: {},
        triggeredCells: {},
        chamberFlags: {},
      };
    }

    const state = session.traversal.byChamber[chamberId];

    state.unlockedGates ??= {};
    state.triggeredCells ??= {};
    state.chamberFlags ??= {};

    session.traversal.activeChamberId = chamberId;
    return state;
  }

  getPlayerCell(session, chamberId) {
    const state = this.ensureTraversalState(session, chamberId);
    return state?.playerCell || null;
  }

  getChamberState(session, chamberId) {
    return this.ensureTraversalState(session, chamberId);
  }

  getTerrainAt(chamberId, x, y) {
    const traversal = this.getTraversal(chamberId);
    if (!traversal?.terrainCells?.length) return null;
    return traversal.terrainCells.find((cell) => cell.x === x && cell.y === y) || null;
  }

  getCellKey(x, y) {
    return `${x},${y}`;
  }

  hasTriggeredCell(session, chamberId, x, y) {
    const state = this.ensureTraversalState(session, chamberId);
    if (!state) return false;
    return !!state.triggeredCells[this.getCellKey(x, y)];
  }

  markCellTriggered(session, chamberId, x, y) {
    const state = this.ensureTraversalState(session, chamberId);
    if (!state) return;
    state.triggeredCells[this.getCellKey(x, y)] = true;
  }

  setChamberFlag(session, chamberId, key, value = true) {
    const state = this.ensureTraversalState(session, chamberId);
    if (!state) return;
    state.chamberFlags[key] = value;
  }

  getChamberFlag(session, chamberId, key) {
    const state = this.ensureTraversalState(session, chamberId);
    if (!state) return undefined;
    return state.chamberFlags[key];
  }

  isGateCell(chamberId, x, y) {
    const traversal = this.getTraversal(chamberId);
    if (!traversal?.gateCells?.length) return false;
    return traversal.gateCells.some((cell) => cell.x === x && cell.y === y);
  }

  isGateUnlocked(session, chamberId) {
    const traversal = this.getTraversal(chamberId);
    if (!traversal?.gateUnlock) return true;

    const state = this.ensureTraversalState(session, chamberId);
    if (!state) return true;

    if (state.unlockedGates?.main === true) {
      return true;
    }

    if (traversal.gateUnlock.type === "collect_nutrients") {
      const collected = new Set(session.collectedNutrients || []);
      const unlocked = traversal.gateUnlock.nutrientIds.every((id) => collected.has(id));
      if (unlocked) {
        state.unlockedGates.main = true;
      }
      return unlocked;
    }

    if (traversal.gateUnlock.type === "interact_entities") {
      const interacted = new Set(session.interactedEntities || []);
      const unlocked = traversal.gateUnlock.entityIds.every((id) => interacted.has(id));
      if (unlocked) {
        state.unlockedGates.main = true;
      }
      return unlocked;
    }

    if (traversal.gateUnlock.type === "complete_objectives") {
      const completed = new Set(session.completedObjectives || []);
      const unlocked = traversal.gateUnlock.objectiveIds.every((id) => completed.has(id));
      if (unlocked) {
        state.unlockedGates.main = true;
      }
      return unlocked;
    }

    return true;
  }

  canUseExit(session, chamberId, exitId) {
  const traversal = this.getTraversal(chamberId);
  if (!traversal) return true;

  const exitCell =
    traversal.exitCells?.find((cell) => cell.exitId === exitId) || null;

  if (!exitCell) return true;

  if (this.isGateCell(chamberId, exitCell.x, exitCell.y) && !this.isGateUnlocked(session, chamberId)) {
    return false;
  }

  const flags = this.getChamberState(session, chamberId)?.chamberFlags || {};

  if (chamberId === "CH-A1-004" && exitId === "BRANCH_TO_FIELD_EXIT") {
    return flags.branch_choice === "left" || flags.branch_choice === "right";
  }

  if (chamberId === "CH-A1-005" && exitId === "FIELD_TO_GATE_EXIT") {
    return Number(flags.field_steps || 0) >= 5;
  }

  if (chamberId === "CH-A1-006" && exitId === "GATE_TO_BREAK_EXIT") {
    return this.isGateUnlocked(session, chamberId);
  }

  if (chamberId === "CH-A1-009" && exitId === "BRIDGE_TO_TUNING_EXIT") {
    return !!flags.crossed_bridge;
  }

  if (chamberId === "CH-A1-010" && exitId === "TUNING_TO_LOOM_EXIT") {
    return !!flags.felt_resonance;
  }

  if (chamberId === "CH-A1-011" && exitId === "LOOM_TO_CONFLUENCE_EXIT") {
    return !!flags.read_branch_left && !!flags.read_branch_right;
  }

  return true;
}

getExitBlockReason(session, chamberId, exitId) {
  const traversal = this.getTraversal(chamberId);
  if (!traversal) return null;

  const exitCell =
    traversal.exitCells?.find((cell) => cell.exitId === exitId) || null;

  if (
    exitCell &&
    this.isGateCell(chamberId, exitCell.x, exitCell.y) &&
    !this.isGateUnlocked(session, chamberId)
  ) {
    return "Locked gate: this forward route is still sealed.";
  }

  const flags = this.getChamberState(session, chamberId)?.chamberFlags || {};

  if (chamberId === "CH-A1-004" && exitId === "BRANCH_TO_FIELD_EXIT") {
    return "Forward exit locked until one branch has been meaningfully read.";
  }

  if (chamberId === "CH-A1-005" && exitId === "FIELD_TO_GATE_EXIT") {
    return `Forward exit locked until field traversal is proven. Current field steps: ${Number(
      flags.field_steps || 0
    )} / 5.`;
  }

  if (chamberId === "CH-A1-006" && exitId === "GATE_TO_BREAK_EXIT") {
    return "Forward exit locked until both gate nutrients are collected and pressure is released.";
  }

  if (chamberId === "CH-A1-009" && exitId === "BRIDGE_TO_TUNING_EXIT") {
    return "Forward exit locked until the bridge crossing has been meaningfully read.";
  }

  if (chamberId === "CH-A1-010" && exitId === "TUNING_TO_LOOM_EXIT") {
    return "Forward exit locked until resonance has been felt inside the span.";
  }

  if (chamberId === "CH-A1-011" && exitId === "LOOM_TO_CONFLUENCE_EXIT") {
    return "Forward exit locked until both loom strands have been read.";
  }

  return "This exit is not yet ready.";
}

  isBlocked(chamberId, x, y, session = null) {
    const traversal = this.getTraversal(chamberId);
    if (!traversal) return false;

    if (x < 0 || y < 0 || x >= traversal.gridWidth || y >= traversal.gridHeight) {
      return true;
    }

    const hardBlocked = traversal.blockedCells.some((cell) => cell.x === x && cell.y === y);
    if (hardBlocked) return true;

    if (session && this.isGateCell(chamberId, x, y) && !this.isGateUnlocked(session, chamberId)) {
      return true;
    }

    return false;
  }

  getCellEffect(session, chamberId, x, y) {
  const traversal = this.getTraversal(chamberId);
  if (!traversal) return null;

  const terrain = this.getTerrainAt(chamberId, x, y);
  const terrainType = terrain?.type || "plain";

  if (terrainType === "pressure") {
    return {
      type: "pressure",
      message: "Pressure increases here. The chamber is narrowing your route.",
    };
  }

  if (terrainType === "slow") {
    return {
      type: "slow",
      message: "This ground reads thicker and heavier under movement.",
    };
  }

  if (terrainType === "rupture") {
    return {
      type: "rupture",
      message: "The floor here feels unstable, as if chamber logic is splitting open.",
    };
  }

  if (terrainType === "field") {
    return {
      type: "field",
      message: "This area opens the chamber read and makes space feel more distributed.",
    };
  }

  if (terrainType === "resonance") {
    return {
      type: "resonance",
      message: "A tuning-like resonance is present here.",
    };
  }

  if (terrainType === "mirror") {
    return {
      type: "mirror",
      message: "This space feels mirrored and slightly suspect.",
    };
  }

  if (terrainType === "bridge") {
    return {
      type: "bridge",
      message: "You are on a contradiction bridge. The crossing itself is the chamber event.",
    };
  }

  if (terrainType === "branch_left") {
    return {
      type: "branch_left",
      message: "This route reads like the safer, more stable branch.",
    };
  }

  if (terrainType === "branch_right") {
    return {
      type: "branch_right",
      message: "This route reads like the riskier, more interpretive branch.",
    };
  }

  return null;
}

  applyCellEffect(session, chamberId, x, y) {
  const state = this.ensureTraversalState(session, chamberId);
  if (!state) return null;

  const effect = this.getCellEffect(session, chamberId, x, y);
  if (!effect) return null;

  const alreadyTriggered = this.hasTriggeredCell(session, chamberId, x, y);

  if (!alreadyTriggered) {
    this.markCellTriggered(session, chamberId, x, y);

    if (effect.type === "branch_left") {
      this.setChamberFlag(session, chamberId, "read_branch_left", true);
      if (!this.getChamberFlag(session, chamberId, "branch_choice")) {
        this.setChamberFlag(session, chamberId, "branch_choice", "left");
      }
    }

    if (effect.type === "branch_right") {
      this.setChamberFlag(session, chamberId, "read_branch_right", true);
      if (!this.getChamberFlag(session, chamberId, "branch_choice")) {
        this.setChamberFlag(session, chamberId, "branch_choice", "right");
      }
    }

    if (effect.type === "pressure") {
      this.setChamberFlag(session, chamberId, "felt_pressure", true);
    }

    if (effect.type === "field") {
      this.setChamberFlag(session, chamberId, "felt_field", true);
    }

    if (effect.type === "rupture") {
      this.setChamberFlag(session, chamberId, "felt_rupture", true);
    }

    if (effect.type === "resonance") {
      this.setChamberFlag(session, chamberId, "felt_resonance", true);
    }

    if (effect.type === "mirror") {
      this.setChamberFlag(session, chamberId, "felt_mirror", true);
    }

    if (effect.type === "bridge") {
      this.setChamberFlag(session, chamberId, "crossed_bridge", true);
    }
  }

  if (chamberId === "CH-A1-005") {
    const terrain = this.getTerrainAt(chamberId, x, y);
    if (terrain?.type === "field") {
      const spreadCount = Number(this.getChamberFlag(session, chamberId, "field_steps") || 0);
      this.setChamberFlag(session, chamberId, "field_steps", spreadCount + 1);
    }
  }

  if (chamberId === "CH-A1-006") {
    const unlockedNow = this.isGateUnlocked(session, chamberId);
    if (unlockedNow) {
      this.setChamberFlag(session, chamberId, "gate_released", true);
    }
  }

  return effect;
}

  movePlayer(session, chamberId, dx, dy) {
    const traversal = this.getTraversal(chamberId);
    const state = this.ensureTraversalState(session, chamberId);
    if (!traversal || !state?.playerCell) return { moved: false, reason: "no_state" };

    const nextX = state.playerCell.x + dx;
    const nextY = state.playerCell.y + dy;

    if (this.isBlocked(chamberId, nextX, nextY, session)) {
      if (this.isGateCell(chamberId, nextX, nextY) && !this.isGateUnlocked(session, chamberId)) {
        return { moved: false, reason: "locked_gate" };
      }
      return { moved: false, reason: "blocked" };
    }

    state.playerCell = { x: nextX, y: nextY };
    const effect = this.applyCellEffect(session, chamberId, nextX, nextY);

    return {
      moved: true,
      reason: "ok",
      playerCell: { ...state.playerCell },
      effect,
    };
  }

  getExitAtPlayer(session, chamberId) {
    const traversal = this.getTraversal(chamberId);
    const playerCell = this.getPlayerCell(session, chamberId);
    if (!traversal || !playerCell) return null;

    return (
      traversal.exitCells.find(
        (cell) => cell.x === playerCell.x && cell.y === playerCell.y
      ) || null
    );
  }

  getNutrientAtPlayer(session, chamberId) {
    const traversal = this.getTraversal(chamberId);
    const playerCell = this.getPlayerCell(session, chamberId);
    if (!traversal || !playerCell) return null;

    return (
      traversal.nutrientCells.find(
        (cell) => cell.x === playerCell.x && cell.y === playerCell.y
      ) || null
    );
  }

  getEntityAtPlayer(session, chamberId) {
    const traversal = this.getTraversal(chamberId);
    const playerCell = this.getPlayerCell(session, chamberId);
    if (!traversal || !playerCell) return null;

    return (
      traversal.entityCells.find(
        (cell) => cell.x === playerCell.x && cell.y === playerCell.y
      ) || null
    );
  }

getTraversalRead(session, chamberId) {
  const state = this.ensureTraversalState(session, chamberId);
  if (!state) return "No traversal state available.";

  const flags = state.chamberFlags || {};

  if (chamberId === "CH-A1-004") {
    const branchChoice = flags.branch_choice || "none";
    const left = flags.read_branch_left ? "read" : "unread";
    const right = flags.read_branch_right ? "read" : "unread";

    return [
      `Branch choice: ${branchChoice}`,
      `Left branch: ${left}`,
      `Right branch: ${right}`,
      `Forward proof: ${branchChoice !== "none" ? "ready" : "not ready"}`,
      "Read this chamber as a true route commitment, not just a decorative split.",
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-005") {
    const fieldSteps = Number(flags.field_steps || 0);
    const fieldRead = flags.felt_field ? "confirmed" : "not yet confirmed";

    return [
      `Field read: ${fieldRead}`,
      `Field traversal steps: ${fieldSteps}`,
      `Forward proof: ${fieldSteps >= 5 ? "ready" : "not ready"} (${fieldSteps}/5)`,
      "Read this chamber as distributed ecological space rather than a compressed corridor.",
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-006") {
    const gateState = this.isGateUnlocked(session, chamberId) ? "released" : "locked";
    const pressureRead = flags.felt_pressure ? "confirmed" : "not yet confirmed";

    return [
      `Gate state: ${gateState}`,
      `Pressure read: ${pressureRead}`,
      `Forward proof: ${gateState === "released" ? "ready" : "not ready"}`,
      "Read this chamber as layered recontainment that only opens once proof pressure is resolved.",
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-007") {
    return [
      flags.felt_rupture
        ? "Rupture read confirmed. The chamber has been felt as unstable outward break."
        : "Rupture read not yet confirmed.",
      `Forward proof: ${flags.felt_rupture ? "ready" : "not ready"}`,
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-008") {
    return [
      flags.felt_mirror
        ? "Mirror read confirmed. The basin now feels suspect and counterpart-driven."
        : "Mirror read not yet confirmed.",
      `Forward proof: ${flags.felt_mirror ? "ready" : "not ready"}`,
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-009") {
    return [
      flags.crossed_bridge
        ? "Bridge read confirmed. Crossing itself has become the chamber event."
        : "Bridge read not yet confirmed.",
      `Forward proof: ${flags.crossed_bridge ? "ready" : "not ready"}`,
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-010") {
    return [
      flags.felt_resonance
        ? "Resonance read confirmed. The span now feels tunable rather than merely narrow."
        : "Resonance read not yet confirmed.",
      `Forward proof: ${flags.felt_resonance ? "ready" : "not ready"}`,
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-011") {
    const left = flags.read_branch_left ? "read" : "unread";
    const right = flags.read_branch_right ? "read" : "unread";
    return [
      `Loom read: left strand ${left}, right strand ${right}.`,
      `Forward proof: ${
        flags.read_branch_left && flags.read_branch_right ? "ready" : "not ready"
      }`,
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-012") {
    const field = flags.felt_field ? "field" : "no field";
    const mirror = flags.felt_mirror ? "mirror" : "no mirror";
    const resonance = flags.felt_resonance ? "resonance" : "no resonance";
    return `Confluence read: ${field} · ${mirror} · ${resonance}.`;
  }

  return "Traversal read is active for this chamber.";
}
 
}
