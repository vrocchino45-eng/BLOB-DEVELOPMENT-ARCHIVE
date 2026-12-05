export class StoryObjectiveSystem {
  constructor() {
    this.objectiveRegistry = {
      "CH-A1-001": [
        {
          objectiveId: "OBJ-SW-001",
          text: "Collect first nourishment in Surface Wake.",
          check: (session) => (session.collectedNutrients || []).length >= 1,
        },
      ],

      "CH-A1-002": [
        {
          objectiveId: "OBJ-GT-001",
          text: "Cross the threshold and confirm directional continuity.",
          check: (session) => {
            const visited = new Set(session.visitedChambers || []);
            return visited.has("CH-A1-002");
          },
        },
      ],

      "CH-A1-003": [
        {
          objectiveId: "OBJ-HUB-001",
          text: "Interact with the first hub entity.",
          check: (session) =>
            (session.interactedEntities || []).includes("HUB_ENTITY_001"),
        },
      ],

      "CH-A1-004": [
        {
          objectiveId: "OBJ-BRANCH-001",
          text: "Interact with a branch entity and confirm the chamber reads as a meaningful split.",
          check: (session) =>
            (session.interactedEntities || []).includes("BRANCH_ENTITY_001") ||
            (session.interactedEntities || []).includes("BRANCH_ENTITY_002"),
        },
      ],

      "CH-A1-005": [
        {
          objectiveId: "OBJ-FIELD-001",
          text: "Collect a field nutrient and confirm the chamber reads as open, distributed space.",
          check: (session) =>
            (session.collectedNutrients || []).includes("NUT_FIELD_001") ||
            (session.collectedNutrients || []).includes("NUT_FIELD_002"),
        },
      ],

      "CH-A1-006": [
        {
          objectiveId: "OBJ-GATE-001",
          text: "Interact with a gate entity and confirm recontainment after openness.",
          check: (session) =>
            (session.interactedEntities || []).includes("GATE_ENTITY_001") ||
            (session.interactedEntities || []).includes("GATE_ENTITY_002"),
        },
      ],

      "CH-A1-007": [
        {
          objectiveId: "OBJ-BREAK-001",
          text: "Interact with a rupture entity and confirm the chamber feels like prior logic has split open.",
          check: (session) =>
            (session.interactedEntities || []).includes("BREAK_ENTITY_001") ||
            (session.interactedEntities || []).includes("BREAK_ENTITY_002"),
        },
      ],

      "CH-A1-008": [
        {
          objectiveId: "OBJ-BASIN-001",
          text: "Interact with a counterpart entity and confirm the basin reads as mirrored but usable space.",
          check: (session) =>
            (session.interactedEntities || []).includes("BASIN_ENTITY_001") ||
            (session.interactedEntities || []).includes("BASIN_ENTITY_002"),
        },
      ],

      "CH-A1-009": [
        {
          objectiveId: "OBJ-BRIDGE-001",
          text: "Interact with a bridge entity and confirm contradiction remains traversable.",
          check: (session) =>
            (session.interactedEntities || []).includes("BRIDGE_ENTITY_001") ||
            (session.interactedEntities || []).includes("BRIDGE_ENTITY_002"),
        },
      ],

      "CH-A1-010": [
        {
          objectiveId: "OBJ-TUNING-001",
          text: "Collect a tuning-facing nutrient and confirm instability feels tunable rather than merely survivable.",
          check: (session) =>
            (session.collectedNutrients || []).includes("NUT_TUNING_001") ||
            (session.collectedNutrients || []).includes("NUT_TUNING_002"),
        },
      ],

      "CH-A1-011": [
        {
          objectiveId: "OBJ-LOOM-001",
          text: "Interact with a relation-facing entity and confirm the chamber reads as woven structure across space.",
          check: (session) =>
            (session.interactedEntities || []).includes("LOOM_ENTITY_001") ||
            (session.interactedEntities || []).includes("LOOM_ENTITY_002"),
        },
      ],

      "CH-A1-012": [
        {
          objectiveId: "OBJ-CONFLUENCE-001",
          text: "Reach Confluence Threshold and confirm earlier chamber logics feel gathered into a new threshold.",
          check: (session) => {
            const visited = new Set(session.visitedChambers || []);
            return visited.has("CH-A1-012");
          },
        },
      ],
    };
  }

  getObjectives(chamberId) {
    return this.objectiveRegistry[chamberId] || [];
  }

  getCompletedObjectivesForChamber(chamberId, session) {
    const objectives = this.getObjectives(chamberId);
    return objectives
      .filter((objective) => objective.check(session))
      .map((objective) => objective.objectiveId);
  }
}