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

  getCellsInRadius(chamberId, centerX, centerY, radius = 2) {
  const traversal = this.getTraversal(chamberId);
  if (!traversal) return [];

  const cells = [];

  for (let y = 0; y < traversal.gridHeight; y += 1) {
    for (let x = 0; x < traversal.gridWidth; x += 1) {
      const dist = Math.abs(centerX - x) + Math.abs(centerY - y);
      if (dist <= radius) {
        cells.push({ x, y, dist });
      }
    }
  }

  return cells;
}

triggerPulse(session, chamberId) {
  const traversal = this.getTraversal(chamberId);
  const player = this.getPlayerCell(session, chamberId);

  if (!traversal || !player) return null;

  const cells = this.getCellsInRadius(chamberId, player.x, player.y, 2);
  const state = this.ensureTraversalState(session, chamberId);

  state.chamberFlags ??= {};
  state.chamberFlags.last_pulse_at = `${player.x},${player.y}`;
  state.chamberFlags.pulse_count = Number(state.chamberFlags.pulse_count || 0) + 1;

  const hitEntityIds = traversal.entityCells
    .filter((cell) => cells.some((c) => c.x === cell.x && c.y === cell.y))
    .map((cell) => cell.entityId);

  const hitNutrientIds = traversal.nutrientCells
    .filter((cell) => cells.some((c) => c.x === cell.x && c.y === cell.y))
    .map((cell) => cell.nutrientId);

  const hitGate = (traversal.gateCells || []).some((cell) =>
    cells.some((c) => c.x === cell.x && c.y === cell.y)
  );

  if (hitGate) {
    this.setChamberFlag(session, chamberId, "felt_pulse_gate", true);
  }

  if (hitEntityIds.length) {
    this.setChamberFlag(session, chamberId, "felt_pulse_entity", true);
  }

  if (hitNutrientIds.length) {
    this.setChamberFlag(session, chamberId, "felt_pulse_nutrient", true);
  }

  if (chamberId === "CH-A1-010") {
    this.setChamberFlag(session, chamberId, "felt_resonance", true);
  }

  if (chamberId === "CH-A1-012" && hitGate) {
    this.setChamberFlag(session, chamberId, "felt_resonance", true);
    const count = Number(this.getChamberFlag(session, chamberId, "confluence_resonance_cells") || 0);
    this.setChamberFlag(session, chamberId, "confluence_resonance_cells", count + 1);
  }

  return {
    chamberId,
    origin: { ...player },
    radius: 2,
    hitGate,
    hitEntityIds,
    hitNutrientIds,
  };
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

  if (
    this.isGateCell(chamberId, exitCell.x, exitCell.y) &&
    !this.isGateUnlocked(session, chamberId)
  ) {
    return false;
  }

  const flags = this.getChamberState(session, chamberId)?.chamberFlags || {};
  const collected = new Set(session.collectedNutrients || []);
  const interacted = new Set(session.interactedEntities || []);

  if (chamberId === "CH-A1-001" && exitId === "SW_TO_GT_EXIT") {
    return collected.has("NUT_SW_001") || collected.has("NUT_SW_002") || !!flags.origin_nourishment_proven;
  }

  if (chamberId === "CH-A1-002" && exitId === "GT_TO_HUB_EXIT") {
    return !!flags.crossed_threshold_seam;
  }

  if (chamberId === "CH-A1-003" && exitId === "HUB_TO_BRANCH_EXIT") {
    return interacted.has("HUB_ENTITY_001") || !!flags.hub_center_activated;
  }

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
  const collected = new Set(session.collectedNutrients || []);
  const interacted = new Set(session.interactedEntities || []);

  if (chamberId === "CH-A1-001" && exitId === "SW_TO_GT_EXIT") {
    const proven =
      collected.has("NUT_SW_001") ||
      collected.has("NUT_SW_002") ||
      !!flags.origin_nourishment_proven;
    return proven
      ? null
      : "Forward exit locked until first nourishment is proven in Surface Wake.";
  }

  if (chamberId === "CH-A1-002" && exitId === "GT_TO_HUB_EXIT") {
    return flags.crossed_threshold_seam
      ? null
      : "Forward exit locked until the threshold seam has been meaningfully crossed.";
  }

  if (chamberId === "CH-A1-003" && exitId === "HUB_TO_BRANCH_EXIT") {
    const proven = interacted.has("HUB_ENTITY_001") || !!flags.hub_center_activated;
    return proven
      ? null
      : "Forward exit locked until the hub center has been activated through first entity interaction.";
  }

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

getMovementResponse(session, chamberId, x, y) {
  const terrain = this.getTerrainAt(chamberId, x, y);
  const terrainType = terrain?.type || "plain";

  if (terrainType === "field") {
    return {
      tempo: "open",
      weight: "light",
      message: "Space opens here. Movement feels broader and less compressed.",
    };
  }

  if (terrainType === "pressure") {
    return {
      tempo: "tight",
      weight: "heavy",
      message: "Pressure closes in here. Movement feels constrained and consequential.",
    };
  }

  if (terrainType === "rupture") {
    return {
      tempo: "unstable",
      weight: "uneven",
      message: "This ground feels unstable, as if the chamber is splitting while you move.",
    };
  }

  if (terrainType === "mirror") {
    return {
      tempo: "uncertain",
      weight: "light",
      message: "The chamber feels mirrored here. Direction reads as usable but suspect.",
    };
  }

  if (terrainType === "bridge") {
    return {
      tempo: "focused",
      weight: "narrow",
      message: "You are on the crossing itself. This route feels exposed and deliberate.",
    };
  }

  if (terrainType === "resonance") {
    return {
      tempo: "held",
      weight: "elastic",
      message: "A resonant tension is present here. The chamber feels tuned rather than static.",
    };
  }

  return {
    tempo: "neutral",
    weight: "normal",
    message: "Movement continues through authored chamber space.",
  };
}


 applyCellEffect(session, chamberId, x, y) {
  const state = this.ensureTraversalState(session, chamberId);
  if (!state) return null;

  const effect = this.getCellEffect(session, chamberId, x, y);
  const terrain = this.getTerrainAt(chamberId, x, y);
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

  if (chamberId === "CH-A1-002") {
    const seamCount = Number(this.getChamberFlag(session, chamberId, "threshold_pressure_cells") || 0);
    this.setChamberFlag(session, chamberId, "threshold_pressure_cells", seamCount + 1);
  }
}

if (chamberId === "CH-A1-002") {
  const terrain = this.getTerrainAt(chamberId, x, y);
  if (terrain?.type === "gate_seam") {
    this.setChamberFlag(session, chamberId, "crossed_threshold_seam", true);

    const seamTouches = Number(this.getChamberFlag(session, chamberId, "threshold_seam_cells") || 0);
    this.setChamberFlag(session, chamberId, "threshold_seam_cells", seamTouches + 1);
  }
}

  if (effect.type === "field") {
  this.setChamberFlag(session, chamberId, "felt_field", true);

  if (chamberId === "CH-A1-001") {
    const originCount = Number(this.getChamberFlag(session, chamberId, "origin_unique_cells") || 0);
    this.setChamberFlag(session, chamberId, "origin_unique_cells", originCount + 1);
  }

  if (chamberId === "CH-A1-005") {
    const count = Number(this.getChamberFlag(session, chamberId, "field_unique_cells") || 0);
    this.setChamberFlag(session, chamberId, "field_unique_cells", count + 1);
  }

  if (chamberId === "CH-A1-012") {
    const count = Number(this.getChamberFlag(session, chamberId, "confluence_field_cells") || 0);
    this.setChamberFlag(session, chamberId, "confluence_field_cells", count + 1);
  }
}

  if (effect.type === "rupture") {
    this.setChamberFlag(session, chamberId, "felt_rupture", true);
  }

  if (effect.type === "resonance") {
    this.setChamberFlag(session, chamberId, "felt_resonance", true);

    if (chamberId === "CH-A1-012") {
      const count = Number(this.getChamberFlag(session, chamberId, "confluence_resonance_cells") || 0);
      this.setChamberFlag(session, chamberId, "confluence_resonance_cells", count + 1);
    }
  }

  if (effect.type === "mirror") {
    this.setChamberFlag(session, chamberId, "felt_mirror", true);

    if (chamberId === "CH-A1-012") {
      const count = Number(this.getChamberFlag(session, chamberId, "confluence_mirror_cells") || 0);
      this.setChamberFlag(session, chamberId, "confluence_mirror_cells", count + 1);
    }
  }

  if (effect.type === "bridge") {
    const count = Number(this.getChamberFlag(session, chamberId, "bridge_steps") || 0) + 1;
    this.setChamberFlag(session, chamberId, "bridge_steps", count);

    if (count >= 5) {
      this.setChamberFlag(session, chamberId, "crossed_bridge", true);
    }
  }

  if (effect.type === "field" && chamberId === "CH-A1-012") {
    const count = Number(this.getChamberFlag(session, chamberId, "confluence_field_cells") || 0);
    this.setChamberFlag(session, chamberId, "confluence_field_cells", count + 1);
  }
}

  if (chamberId === "CH-A1-001") {
    const collected = new Set(session.collectedNutrients || []);
    if (
      collected.has("NUT_SW_001") ||
      collected.has("NUT_SW_002") ||
      terrain?.type === "field"
    ) {
      this.setChamberFlag(session, chamberId, "origin_nourishment_proven", true);
    }
  }

  if (chamberId === "CH-A1-002") {
    if (terrain?.type === "pressure") {
      this.setChamberFlag(session, chamberId, "crossed_threshold_seam", true);
    }
  }

  if (chamberId === "CH-A1-003") {
    if (terrain?.type === "field") {
      this.setChamberFlag(session, chamberId, "entered_hub_center", true);
    }
    const interacted = new Set(session.interactedEntities || []);
    if (interacted.has("HUB_ENTITY_001")) {
      this.setChamberFlag(session, chamberId, "hub_center_activated", true);
    }
  }

  if (chamberId === "CH-A1-005") {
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

  if (chamberId === "CH-A1-003") {
  const terrain = this.getTerrainAt(chamberId, x, y);

  if (terrain?.type === "hub_center") {
    this.setChamberFlag(session, chamberId, "entered_hub_center", true);

    const centerCount = Number(this.getChamberFlag(session, chamberId, "hub_center_cells") || 0);
    this.setChamberFlag(session, chamberId, "hub_center_cells", centerCount + 1);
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
const response = this.getMovementResponse(session, chamberId, nextX, nextY);

return {
  moved: true,
  reason: "ok",
  playerCell: { ...state.playerCell },
  effect,
  response,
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

  getChamberIntegrity(session, chamberId) {
  const state = this.ensureTraversalState(session, chamberId);
  if (!state) {
    return {
      valid: false,
      lines: ["No traversal state available."],
    };
  }

  const flags = state.chamberFlags || {};
  const collected = new Set(session.collectedNutrients || []);
  const interacted = new Set(session.interactedEntities || []);
  const triggeredCount = Object.keys(state.triggeredCells || {}).length;

  if (chamberId === "CH-A1-001") {
  const nourishment =
    collected.has("NUT_SW_001") ||
    collected.has("NUT_SW_002") ||
    !!flags.origin_nourishment_proven;

  const originCells = Number(flags.origin_unique_cells || 0);
  const valid = nourishment && originCells >= 3;

  return {
    valid,
    lines: [
      `${nourishment ? "✓" : "○"} Nourishment was proven before outward release`,
      `${originCells >= 3 ? "✓" : "○"} Safe-origin space was actually traversed (${originCells}/3)`,
    ],
  };
}


 if (chamberId === "CH-A1-002") {
  const seam = !!flags.crossed_threshold_seam;
  const pressure = !!flags.felt_pressure;
  const pressureCells = Number(flags.threshold_pressure_cells || 0);
  const seamCells = Number(flags.threshold_seam_cells || 0);

  const valid = pressure && pressureCells >= 2 && seam && seamCells >= 1;
  return {
    valid,
    lines: [
      `${pressure ? "✓" : "○"} Pressure band was felt`,
      `${pressureCells >= 2 ? "✓" : "○"} Threshold pressure area was meaningfully traversed (${pressureCells}/2)`,
      `${seam ? "✓" : "○"} Threshold seam was crossed`,
      `${seamCells >= 1 ? "✓" : "○"} Seam contact was actually registered (${seamCells}/1)`,
    ],
  };
}

  if (chamberId === "CH-A1-003") {
  const centerEntered = !!flags.entered_hub_center;
  const centerCells = Number(flags.hub_center_cells || 0);
  const activated = interacted.has("HUB_ENTITY_001") || !!flags.hub_center_activated;

  const valid = centerEntered && centerCells >= 1 && activated;
  return {
    valid,
    lines: [
      `${centerEntered ? "✓" : "○"} Hub center was entered`,
      `${centerCells >= 1 ? "✓" : "○"} Center contact was actually registered (${centerCells}/1)`,
      `${activated ? "✓" : "○"} Hub entity activation happened after center contact`,
    ],
  };
}

  if (chamberId === "CH-A1-004") {
    const left = !!flags.read_branch_left;
    const right = !!flags.read_branch_right;
    const choice = flags.branch_choice === "left" || flags.branch_choice === "right";

    const valid = choice && (left || right);
    return {
      valid,
      lines: [
        `${choice ? "✓" : "○"} Branch commitment was established`,
        `${left || right ? "✓" : "○"} At least one authored branch was meaningfully read`,
      ],
    };
  }

  if (chamberId === "CH-A1-005") {
  const felt = !!flags.felt_field;
  const steps = Number(flags.field_steps || 0);
  const uniqueFieldCells = Number(flags.field_unique_cells || 0);

  const valid = felt && steps >= 5 && uniqueFieldCells >= 5;
  return {
    valid,
    lines: [
      `${felt ? "✓" : "○"} Field openness was actually felt`,
      `${steps >= 5 ? "✓" : "○"} Field spread threshold reached (${steps}/5)`,
      `${uniqueFieldCells >= 5 ? "✓" : "○"} Unique field cells traversed (${uniqueFieldCells}/5)`,
    ],
  };
}

  if (chamberId === "CH-A1-006") {
    const pressure = !!flags.felt_pressure;
    const nutrient1 = collected.has("NUT_GATE_001");
    const nutrient2 = collected.has("NUT_GATE_002");
    const released = !!flags.gate_released || this.isGateUnlocked(session, chamberId);

    const valid = pressure && nutrient1 && nutrient2 && released;
    return {
      valid,
      lines: [
        `${pressure ? "✓" : "○"} Pressure layering was felt`,
        `${nutrient1 ? "✓" : "○"} First gate nutrient collected`,
        `${nutrient2 ? "✓" : "○"} Second gate nutrient collected`,
        `${released ? "✓" : "○"} Final pressure band released`,
      ],
    };
  }

  if (chamberId === "CH-A1-007") {
    const rupture = !!flags.felt_rupture;
    const entity = interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002");

    const valid = rupture && entity;
    return {
      valid,
      lines: [
        `${rupture ? "✓" : "○"} Rupture was actually felt`,
        `${entity ? "✓" : "○"} Rupture entity interaction occurred`,
      ],
    };
  }

  if (chamberId === "CH-A1-008") {
    const mirror = !!flags.felt_mirror;
    const entity = interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002");

    const valid = mirror && entity;
    return {
      valid,
      lines: [
        `${mirror ? "✓" : "○"} Mirrored basin logic was felt`,
        `${entity ? "✓" : "○"} Basin entity interaction occurred`,
      ],
    };
  }

  if (chamberId === "CH-A1-009") {
  const bridge = !!flags.crossed_bridge;
  const bridgeSteps = Number(flags.bridge_steps || 0);
  const entity = interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002");

  const valid = bridge && bridgeSteps >= 5 && entity;
  return {
    valid,
    lines: [
      `${bridge ? "✓" : "○"} Bridge crossing state triggered`,
      `${bridgeSteps >= 5 ? "✓" : "○"} Bridge span meaningfully traversed (${bridgeSteps}/5)`,
      `${entity ? "✓" : "○"} Bridge entity interaction occurred`,
    ],
  };
}

  if (chamberId === "CH-A1-010") {
    const resonance = !!flags.felt_resonance;
    const nutrient =
      collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002");

    const valid = resonance && nutrient;
    return {
      valid,
      lines: [
        `${resonance ? "✓" : "○"} Resonance was felt in the span`,
        `${nutrient ? "✓" : "○"} Tuning nutrient proof was completed`,
      ],
    };
  }

  if (chamberId === "CH-A1-011") {
    const left = !!flags.read_branch_left;
    const right = !!flags.read_branch_right;
    const entity = interacted.has("LOOM_ENTITY_001") || interacted.has("LOOM_ENTITY_002");

    const valid = left && right && entity;
    return {
      valid,
      lines: [
        `${left ? "✓" : "○"} Left strand was read`,
        `${right ? "✓" : "○"} Right strand was read`,
        `${entity ? "✓" : "○"} Loom entity interaction occurred`,
      ],
    };
  }

  if (chamberId === "CH-A1-012") {
  const fieldCells = Number(flags.confluence_field_cells || 0);
  const mirrorCells = Number(flags.confluence_mirror_cells || 0);
  const resonanceCells = Number(flags.confluence_resonance_cells || 0);

  const field = fieldCells >= 1;
  const mirror = mirrorCells >= 1;
  const resonance = resonanceCells >= 1;

  const languagesFelt = [field, mirror, resonance].filter(Boolean).length;
  const entity =
    interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002");

  const valid = languagesFelt >= 2 && entity;
  return {
    valid,
    lines: [
      `${field ? "✓" : "○"} Confluence field language felt in-chamber (${fieldCells})`,
      `${mirror ? "✓" : "○"} Confluence mirror language felt in-chamber (${mirrorCells})`,
      `${resonance ? "✓" : "○"} Confluence resonance language felt in-chamber (${resonanceCells})`,
      `${languagesFelt >= 2 ? "✓" : "○"} At least two chamber languages were actually felt here (${languagesFelt}/2)`,
      `${entity ? "✓" : "○"} Confluence entity interaction occurred`,
    ],
  };
}


  return {
    valid: false,
    lines: ["No authored integrity rules defined."],
  };
}

  getChamberAudit(session, chamberId) {
  const state = this.ensureTraversalState(session, chamberId);
  if (!state) {
    return {
      chamberId,
      title: "No traversal state",
      lines: ["Traversal state not available."],
      ready: false,
      integrityValid: false,
    };
  }

  const flags = state.chamberFlags || {};
  const collected = new Set(session.collectedNutrients || []);
  const interacted = new Set(session.interactedEntities || []);
  const integrity = this.getChamberIntegrity(session, chamberId);

  let base = {
    chamberId,
    title: "Traversal Audit",
    ready: false,
    lines: ["No audit defined for this chamber."],
  };
    if (chamberId === "CH-A1-001") {
  const nourishment =
    collected.has("NUT_SW_001") ||
    collected.has("NUT_SW_002") ||
    !!flags.origin_nourishment_proven;
  const originCells = Number(flags.origin_unique_cells || 0);

  base = {
    chamberId,
    title: "Surface Wake Audit",
    ready: nourishment,
    lines: [
      `${nourishment ? "✓" : "○"} First nourishment proven`,
      `${flags.felt_field ? "✓" : "○"} Safe-origin field read felt`,
      `${originCells >= 1 ? "✓" : "○"} Origin space traversed (${originCells})`,
    ],
  };
}

     else if (chamberId === "CH-A1-002") {
  const seam = !!flags.crossed_threshold_seam;
  const pressure = !!flags.felt_pressure;
  const pressureCells = Number(flags.threshold_pressure_cells || 0);
  const seamCells = Number(flags.threshold_seam_cells || 0);

  base = {
    chamberId,
    title: "Guide Threshold Audit",
    ready: seam,
    lines: [
      `${pressure ? "✓" : "○"} Pressure band felt`,
      `${pressureCells >= 1 ? "✓" : "○"} Pressure cells traversed (${pressureCells})`,
      `${seam ? "✓" : "○"} Threshold seam crossed`,
      `${seamCells >= 1 ? "✓" : "○"} Seam contact registered (${seamCells})`,
    ],
  };

  } else if (chamberId === "CH-A1-003") {
  const centerEntered = !!flags.entered_hub_center;
  const centerCells = Number(flags.hub_center_cells || 0);
  const activated = interacted.has("HUB_ENTITY_001") || !!flags.hub_center_activated;

  base = {
    chamberId,
    title: "Hub Chamber Audit",
    ready: activated,
    lines: [
      `${centerEntered ? "✓" : "○"} Center reached`,
      `${centerCells >= 1 ? "✓" : "○"} Center contact registered (${centerCells})`,
      `${activated ? "✓" : "○"} HUB_ENTITY_001 interaction proven`,
    ],
  };
}

  else if (chamberId === "CH-A1-004") {
    const left = !!flags.read_branch_left;
    const right = !!flags.read_branch_right;
    const choice = flags.branch_choice || null;

    base = {
      chamberId,
      title: "Branch Chamber Audit",
      ready: !!choice,
      lines: [
        `${left ? "✓" : "○"} Left branch read`,
        `${right ? "✓" : "○"} Right branch read`,
        `${choice ? "✓" : "○"} Branch commitment established (${choice || "none"})`,
      ],
    };
  } else if (chamberId === "CH-A1-005") {
    const steps = Number(flags.field_steps || 0);
    const felt = !!flags.felt_field;

    base = {
      chamberId,
      title: "First Field Audit",
      ready: steps >= 5,
      lines: [
        `${felt ? "✓" : "○"} Field read felt`,
        `${steps >= 5 ? "✓" : "○"} Field traversal spread (${steps}/5)`,
        `${steps >= 5 ? "✓" : "○"} Forward ecology proof ready`,
      ],
    };
  } else if (chamberId === "CH-A1-006") {
    const pressure = !!flags.felt_pressure;
    const released = !!flags.gate_released || this.isGateUnlocked(session, chamberId);

    base = {
      chamberId,
      title: "Gate Pressure Audit",
      ready: released,
      lines: [
        `${pressure ? "✓" : "○"} Pressure chamber read felt`,
        `${collected.has("NUT_GATE_001") ? "✓" : "○"} Gate nutrient 1 collected`,
        `${collected.has("NUT_GATE_002") ? "✓" : "○"} Gate nutrient 2 collected`,
        `${released ? "✓" : "○"} Pressure gate released`,
      ],
    };
  } else if (chamberId === "CH-A1-007") {
    const rupture = !!flags.felt_rupture;

    base = {
      chamberId,
      title: "Pressure Break Audit",
      ready: rupture,
      lines: [
        `${rupture ? "✓" : "○"} Rupture read felt`,
        `${interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002") ? "✓" : "○"} Break entity interaction proven`,
      ],
    };
  } else if (chamberId === "CH-A1-008") {
    const mirror = !!flags.felt_mirror;

    base = {
      chamberId,
      title: "Counterpart Basin Audit",
      ready: mirror,
      lines: [
        `${mirror ? "✓" : "○"} Mirrored basin read felt`,
        `${interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002") ? "✓" : "○"} Basin entity interaction proven`,
      ],
    };
  } else if (chamberId === "CH-A1-009") {
    const bridge = !!flags.crossed_bridge;

    base = {
      chamberId,
      title: "Mirror Bridge Audit",
      ready: bridge,
      lines: [
        `${bridge ? "✓" : "○"} Bridge crossing read felt`,
        `${interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002") ? "✓" : "○"} Bridge entity interaction proven`,
      ],
    };
  } else if (chamberId === "CH-A1-010") {
    const resonance = !!flags.felt_resonance;

    base = {
      chamberId,
      title: "Tuning Span Audit",
      ready: resonance,
      lines: [
        `${resonance ? "✓" : "○"} Resonance read felt`,
        `${collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002") ? "✓" : "○"} Tuning nutrient proof achieved`,
      ],
    };
  } else if (chamberId === "CH-A1-011") {
    const left = !!flags.read_branch_left;
    const right = !!flags.read_branch_right;

    base = {
      chamberId,
      title: "Relation Loom Audit",
      ready: left && right,
      lines: [
        `${left ? "✓" : "○"} Left strand read`,
        `${right ? "✓" : "○"} Right strand read`,
        `${left && right ? "✓" : "○"} Woven relation proof ready`,
      ],
    };
    } else if (chamberId === "CH-A1-012") {
  const fieldCells = Number(flags.confluence_field_cells || 0);
  const mirrorCells = Number(flags.confluence_mirror_cells || 0);
  const resonanceCells = Number(flags.confluence_resonance_cells || 0);

  const field = fieldCells >= 1;
  const mirror = mirrorCells >= 1;
  const resonance = resonanceCells >= 1;

  base = {
    chamberId,
    title: "Confluence Threshold Audit",
    ready: field || mirror || resonance,
    lines: [
      `${field ? "✓" : "○"} Field language present in chamber (${fieldCells})`,
      `${mirror ? "✓" : "○"} Mirror language present in chamber (${mirrorCells})`,
      `${resonance ? "✓" : "○"} Resonance language present in chamber (${resonanceCells})`,
      `${interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002") ? "✓" : "○"} Confluence entity interaction proven`,
    ],
  };
}

  return {
    ...base,
    integrityValid: integrity.valid,
    lines: [
      ...base.lines,
      "",
      `Authored integrity: ${integrity.valid ? "valid" : "not yet valid"}`,
      ...integrity.lines,
    ],
  };
}


  getTraversalRead(session, chamberId) {
  const state = this.ensureTraversalState(session, chamberId);
  if (!state) return "No traversal state available.";

  const flags = state.chamberFlags || {};
  const collected = new Set(session.collectedNutrients || []);
  const interacted = new Set(session.interactedEntities || []);

  if (chamberId === "CH-A1-010") {
  return [
    flags.felt_resonance
      ? "Resonance read confirmed. The span now feels tunable and responsive."
      : "Resonance read not yet confirmed.",
    flags.felt_pulse_gate || flags.felt_pulse_entity || flags.felt_pulse_nutrient
      ? "Pulse response has been registered in the chamber."
      : "No chamber pulse response registered yet.",
    `Forward proof: ${flags.felt_resonance ? "ready" : "not ready"}`,
  ].join("<br/>");
}

  if (chamberId === "CH-A1-002") {
    return [
      `Threshold seam: ${flags.crossed_threshold_seam ? "crossed" : "not yet crossed"}`,
      `Forward proof: ${flags.crossed_threshold_seam ? "ready" : "not ready"}`,
      "Read this chamber as seam pressure and directed passage, not just a corridor.",
    ].join("<br/>");
  }

  if (chamberId === "CH-A1-003") {
    const centerEntered = !!flags.entered_hub_center;
    const activated = interacted.has("HUB_ENTITY_001") || !!flags.hub_center_activated;

    return [
      `Hub center entered: ${centerEntered ? "yes" : "no"}`,
      `Hub activation: ${activated ? "proven" : "not yet proven"}`,
      `Forward proof: ${activated ? "ready" : "not ready"}`,
      "Read this chamber as the first meaningful center before outward branching begins.",
    ].join("<br/>");
  }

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
  const pulse = flags.felt_pulse_gate || flags.felt_pulse_entity || flags.felt_pulse_nutrient
    ? "pulse registered"
    : "no pulse";

  return `Confluence read: ${field} · ${mirror} · ${resonance} · ${pulse}.`;
}
  }
}
