export const ChamberTraversalRegistry = [
 {
  chamberId: "CH-A1-001",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 16, y: 10 },
  blockedCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8 + i, y: 5 })),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8 + i, y: 15 })),

    ...Array.from({ length: 5 }, (_, i) => ({ x: 7, y: 7 + i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 25, y: 7 + i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 13 + i, y: 7 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 13 + i, y: 13 })),

    { x: 11, y: 9 },
    { x: 11, y: 11 },
    { x: 21, y: 9 },
    { x: 21, y: 11 },

    { x: 23, y: 8 },
    { x: 23, y: 12 },
  ],
  terrainCells: [
    { x: 16, y: 10, type: "field" },
    { x: 15, y: 10, type: "field" },
    { x: 17, y: 10, type: "field" },
    { x: 16, y: 9, type: "field" },
    { x: 16, y: 11, type: "field" },

    ...Array.from({ length: 5 }, (_, i) => ({ x: 12 + i, y: 10, type: "field" })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 10, type: "field" })),

    { x: 11, y: 10, type: "side_pocket" },
    { x: 21, y: 10, type: "side_pocket" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 24 + i, y: 10, type: "forward_lane" })),
  ],
  exitCells: [
    { exitId: "SW_TO_GT_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_SW_001", x: 11, y: 10 },
    { nutrientId: "NUT_SW_002", x: 21, y: 10 },
  ],
  entityCells: [],
  landmarkCells: [
    { landmarkId: "LM-SW-001", x: 16, y: 10 },
    { landmarkId: "LM-SW-002", x: 25, y: 10 },
  ],
  read: "A protected birth chamber. The player begins inside the safe center, proves first nourishment, then moves outward toward the first authored exit.",
}, 

{
  chamberId: "CH-A1-002",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 3, y: 10 },
  blockedCells: [
    ...Array.from({ length: 21 }, (_, y) => ({ x: 15, y })).filter(
      (cell) => ![9, 10, 11].includes(cell.y)
    ),

    ...Array.from({ length: 6 }, (_, i) => ({ x: 8 + i, y: 8 })),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 8 + i, y: 12 })),

    ...Array.from({ length: 5 }, (_, i) => ({ x: 19 + i, y: 8 })),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 19 + i, y: 12 })),

    { x: 25, y: 9 },
    { x: 25, y: 11 },
    { x: 26, y: 9 },
    { x: 26, y: 11 },
  ],
  terrainCells: [
    ...Array.from({ length: 8 }, (_, i) => ({ x: i, y: 10, type: "return_lane" })),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8 + i, y: 10, type: "threshold_lane" })),

    { x: 15, y: 9, type: "pressure" },
    { x: 15, y: 10, type: "pressure" },
    { x: 15, y: 11, type: "pressure" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 16 + i, y: 10, type: "forward_lane" })),
    ...Array.from({ length: 9 }, (_, i) => ({ x: 24 + i, y: 10, type: "forward_lane" })),

    { x: 12, y: 9, type: "side_pocket" },
    { x: 12, y: 11, type: "side_pocket" },
    { x: 22, y: 9, type: "side_pocket" },
    { x: 22, y: 11, type: "side_pocket" },
  ],
  exitCells: [
    { exitId: "GT_TO_SW_RETURN", x: 0, y: 10 },
    { exitId: "GT_TO_HUB_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [],
  entityCells: [],
  landmarkCells: [
    { landmarkId: "LM-GT-001", x: 15, y: 10 },
    { landmarkId: "LM-GT-002", x: 23, y: 10 },
  ],
  read: "A narrow directional chamber. The center seam should feel like a threshold under pressure, not a simple hallway.",
},

{
  chamberId: "CH-A1-003",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 4, y: 10 },
  blockedCells: [
    ...Array.from({ length: 5 }, (_, i) => ({ x: 9, y: 6 + i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 23, y: 6 + i })).filter(
      (c) => ![8, 9, 10, 11, 12].includes(c.y)
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 13 + i, y: 5 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 13 + i, y: 15 })),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 7 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 13 })),

    { x: 12, y: 8 },
    { x: 12, y: 12 },
    { x: 20, y: 8 },
    { x: 20, y: 12 },
  ],
  terrainCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: i, y: 10, type: "return_lane" })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 7 + i, y: 10, type: "forward_lane" })),

    { x: 11, y: 9, type: "field" },
    { x: 11, y: 10, type: "field" },
    { x: 11, y: 11, type: "field" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 12 + i, y: 10, type: "field" })),
    { x: 16, y: 9, type: "field" },
    { x: 16, y: 11, type: "field" },

    { x: 21, y: 9, type: "branch_right" },
    { x: 22, y: 9, type: "branch_right" },
    { x: 23, y: 9, type: "branch_right" },

    { x: 21, y: 11, type: "branch_left" },
    { x: 22, y: 11, type: "branch_left" },
    { x: 23, y: 11, type: "branch_left" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 24 + i, y: 10, type: "forward_lane" })),
  ],
  exitCells: [
    { exitId: "HUB_TO_GT_RETURN", x: 0, y: 10 },
    { exitId: "HUB_TO_BRANCH_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [],
  entityCells: [
    { entityId: "HUB_ENTITY_001", x: 16, y: 10 },
  ],
  landmarkCells: [
    { landmarkId: "LM-HUB-001", x: 16, y: 10 },
    { landmarkId: "LM-HUB-002", x: 23, y: 10 },
  ],
  read: "A first center chamber. The player enters a meaningful hub, proves the first entity interaction, and feels the start of outward branching before the true fork.",
},

  {
  chamberId: "CH-A1-004",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 29, y: 10 },
  blockedCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: 24, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 24, y: 14 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 18, y: i })).filter(
      (c) => ![8, 9, 10].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 18, y: 13 + i })).filter(
      (c) => ![12, 13].includes(c.y) && c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 10, y: i })).filter(
      (c) => ![7, 8, 9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 10, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 20 + i, y: 8 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 20 + i, y: 12 })),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 14 + i, y: 5 })),
    ...Array.from({ length: 3 }, (_, i) => ({ x: 14 + i, y: 15 })),

    ...Array.from({ length: 3 }, (_, i) => ({ x: 5 + i, y: 6 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 4 + i, y: 14 })),

    { x: 16, y: 9 },
    { x: 16, y: 11 },
  ],
  terrainCells: [
    ...Array.from({ length: 4 }, (_, i) => ({ x: 29 + i, y: 10, type: "return_lane" })),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 24 + i, y: 10, type: "forward_lane" })),

    { x: 23, y: 9, type: "branch_right" },
    { x: 22, y: 9, type: "branch_right" },
    { x: 21, y: 9, type: "branch_right" },
    { x: 20, y: 9, type: "branch_right" },
    { x: 19, y: 9, type: "branch_right" },

    { x: 23, y: 11, type: "branch_left" },
    { x: 22, y: 11, type: "branch_left" },
    { x: 21, y: 11, type: "branch_left" },
    { x: 20, y: 12, type: "branch_left" },
    { x: 19, y: 12, type: "branch_left" },
    { x: 18, y: 12, type: "branch_left" },
    { x: 17, y: 12, type: "branch_left" },

    { x: 18, y: 8, type: "branch_right" },
    { x: 17, y: 8, type: "branch_right" },
    { x: 16, y: 8, type: "branch_right" },
    { x: 15, y: 8, type: "branch_right" },
    { x: 14, y: 8, type: "branch_right" },

    { x: 16, y: 12, type: "branch_left" },
    { x: 15, y: 12, type: "branch_left" },
    { x: 14, y: 12, type: "branch_left" },
    { x: 13, y: 12, type: "branch_left" },

    { x: 12, y: 10, type: "merge_lane" },
    { x: 11, y: 10, type: "merge_lane" },
    { x: 10, y: 10, type: "merge_lane" },

    ...Array.from({ length: 10 }, (_, i) => ({ x: i, y: 10, type: "forward_lane" })),

    { x: 7, y: 8, type: "side_pocket" },
    { x: 6, y: 12, type: "side_pocket" },
    { x: 14, y: 10, type: "side_pocket" },
  ],
  exitCells: [
    { exitId: "BRANCH_TO_FIELD_EXIT", x: 0, y: 10 },
    { exitId: "BRANCH_TO_HUB_RETURN", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_BRANCH_001", x: 15, y: 12 },
    { nutrientId: "NUT_BRANCH_002", x: 7, y: 10 },
  ],
  entityCells: [
    { entityId: "BRANCH_ENTITY_001", x: 16, y: 8 },
    { entityId: "BRANCH_ENTITY_002", x: 18, y: 12 },
  ],
  landmarkCells: [
    { landmarkId: "LM-BR-001", x: 24, y: 10 },
    { landmarkId: "LM-BR-002", x: 10, y: 10 },
  ],
  read: "The first real fork. One branch should feel cleaner and more stable, while the other is more interpretive before both reconverge into forward motion.",
},

{
  chamberId: "CH-A1-005",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 3, y: 10 },
  blockedCells: [
    ...Array.from({ length: 5 }, (_, i) => ({ x: 8 + i, y: 4 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 5 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 25 + i, y: 7 })),

    ...Array.from({ length: 5 }, (_, i) => ({ x: 7 + i, y: 16 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 17 + i, y: 15 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 24 + i, y: 13 })),

    ...Array.from({ length: 3 }, (_, i) => ({ x: 13 + i, y: 9 })),
    ...Array.from({ length: 3 }, (_, i) => ({ x: 20 + i, y: 11 })),

    { x: 15, y: 7 },
    { x: 16, y: 13 },
    { x: 23, y: 8 },
    { x: 10, y: 12 },
  ],
  terrainCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: i, y: 10, type: "return_lane" })),

    { x: 7, y: 9, type: "field" },
    { x: 7, y: 10, type: "field" },
    { x: 7, y: 11, type: "field" },

    { x: 10, y: 8, type: "field" },
    { x: 11, y: 8, type: "field" },
    { x: 12, y: 8, type: "field" },

    { x: 11, y: 12, type: "field" },
    { x: 12, y: 12, type: "field" },
    { x: 13, y: 12, type: "field" },

    { x: 14, y: 10, type: "field" },
    { x: 15, y: 10, type: "field" },
    { x: 16, y: 10, type: "field" },
    { x: 17, y: 10, type: "field" },

    { x: 18, y: 8, type: "field" },
    { x: 19, y: 8, type: "field" },
    { x: 20, y: 8, type: "field" },

    { x: 18, y: 12, type: "field" },
    { x: 19, y: 12, type: "field" },
    { x: 20, y: 12, type: "field" },

    { x: 22, y: 9, type: "field" },
    { x: 23, y: 9, type: "field" },
    { x: 24, y: 9, type: "field" },

    { x: 22, y: 11, type: "field" },
    { x: 23, y: 11, type: "field" },
    { x: 24, y: 11, type: "field" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 25 + i, y: 10, type: "forward_lane" })),

    { x: 9, y: 6, type: "side_pocket" },
    { x: 14, y: 7, type: "side_pocket" },
    { x: 20, y: 14, type: "side_pocket" },
    { x: 27, y: 9, type: "side_pocket" },
  ],
  exitCells: [
    { exitId: "FIELD_TO_BRANCH_RETURN", x: 0, y: 10 },
    { exitId: "FIELD_TO_GATE_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_FIELD_001", x: 12, y: 8 },
    { nutrientId: "NUT_FIELD_002", x: 19, y: 12 },
  ],
  entityCells: [
    { entityId: "FIELD_ENTITY_001", x: 23, y: 10 },
  ],
  landmarkCells: [
    { landmarkId: "LM-FI-001", x: 16, y: 10 },
    { landmarkId: "LM-FI-002", x: 24, y: 10 },
  ],
  read: "A broader ecology-facing chamber. Space should feel open and distributed, with field traversal spread across visible terrain rather than locked to a narrow lane.",
},

{
  chamberId: "CH-A1-006",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 3, y: 10 },
  blockedCells: [
    ...Array.from({ length: 9 }, (_, i) => ({ x: 8, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 8, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 12, y: i })).filter(
      (c) => ![8, 9, 10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 12, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 18, y: i })).filter(
      (c) => ![8, 9, 10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 18, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 24, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 24, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 14 + i, y: 7 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 14 + i, y: 13 })),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 26 + i, y: 8 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 26 + i, y: 12 })),

    { x: 5, y: 8 },
    { x: 5, y: 9 },
    { x: 5, y: 11 },
    { x: 5, y: 12 },

    { x: 29, y: 9 },
    { x: 29, y: 11 },
  ],
  terrainCells: [
    ...Array.from({ length: 6 }, (_, i) => ({ x: i, y: 10, type: "return_lane" })),
    ...Array.from({ length: 2 }, (_, i) => ({ x: 6 + i, y: 10, type: "pressure" })),

    { x: 8, y: 9, type: "pressure" },
    { x: 8, y: 10, type: "pressure" },
    { x: 8, y: 11, type: "pressure" },

    ...Array.from({ length: 4 }, (_, i) => ({ x: 9 + i, y: 10, type: "pressure" })),

    { x: 12, y: 8, type: "pressure" },
    { x: 12, y: 9, type: "pressure" },
    { x: 12, y: 10, type: "pressure" },
    { x: 12, y: 11, type: "pressure" },
    { x: 12, y: 12, type: "pressure" },

    { x: 13, y: 9, type: "side_pocket" },
    { x: 13, y: 11, type: "side_pocket" },

    { x: 14, y: 10, type: "pressure" },
    { x: 15, y: 10, type: "pressure" },
    { x: 16, y: 10, type: "pressure" },
    { x: 17, y: 10, type: "pressure" },

    { x: 18, y: 8, type: "pressure" },
    { x: 18, y: 9, type: "pressure" },
    { x: 18, y: 10, type: "pressure" },
    { x: 18, y: 11, type: "pressure" },
    { x: 18, y: 12, type: "pressure" },

    ...Array.from({ length: 5 }, (_, i) => ({ x: 19 + i, y: 10, type: "pressure" })),

    { x: 24, y: 9, type: "pressure" },
    { x: 24, y: 10, type: "pressure" },
    { x: 24, y: 11, type: "pressure" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 25 + i, y: 10, type: "forward_lane" })),
  ],
  gateCells: [
    { x: 24, y: 9 },
    { x: 24, y: 10 },
    { x: 24, y: 11 },
  ],
  gateUnlock: {
    type: "collect_nutrients",
    nutrientIds: ["NUT_GATE_001", "NUT_GATE_002"],
  },
  exitCells: [
    { exitId: "GATE_TO_FIELD_RETURN", x: 0, y: 10 },
    { exitId: "GATE_TO_BREAK_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_GATE_001", x: 13, y: 9 },
    { nutrientId: "NUT_GATE_002", x: 13, y: 11 },
  ],
  entityCells: [
    { entityId: "GATE_ENTITY_001", x: 26, y: 9 },
    { entityId: "GATE_ENTITY_002", x: 28, y: 10 },
  ],
  landmarkCells: [
    { landmarkId: "LM-GP-001", x: 18, y: 10 },
    { landmarkId: "LM-GP-002", x: 24, y: 10 },
  ],
  read: "A compressed gate interior with layered narrowing. Collect both gate-side nutrients to release the final pressure band and turn containment into passage.",
},

{
  chamberId: "CH-A1-007",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 16, y: 10 },
  blockedCells: [
    ...Array.from({ length: 8 }, (_, i) => ({ x: 7, y: i })).filter(
      (c) => ![4, 5, 6].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 7, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 7 }, (_, i) => ({ x: 13, y: i })).filter(
      (c) => ![8, 9, 10].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 13, y: 12 + i })).filter(
      (c) => ![12, 13].includes(c.y) && c.y < 21
    ),

    ...Array.from({ length: 7 }, (_, i) => ({ x: 20, y: i })).filter(
      (c) => ![10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 20, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 26, y: i })).filter(
      (c) => ![14, 15, 16].includes(c.y)
    ),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 26, y: 17 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 5 }, (_, i) => ({ x: 10 + i, y: 6 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 15 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 23 + i, y: 4 })),

    { x: 15, y: 9 },
    { x: 15, y: 11 },
    { x: 17, y: 9 },
    { x: 17, y: 11 },
  ],
  terrainCells: [
    { x: 16, y: 10, type: "rupture" },
    { x: 15, y: 10, type: "rupture" },
    { x: 17, y: 10, type: "rupture" },
    { x: 16, y: 9, type: "rupture" },
    { x: 16, y: 11, type: "rupture" },

    { x: 14, y: 10, type: "rupture" },
    { x: 18, y: 10, type: "rupture" },

    ...Array.from({ length: 6 }, (_, i) => ({ x: 10 + i, y: 10, type: "rupture" })),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 18 + i, y: 10, type: "rupture" })),

    ...Array.from({ length: 6 }, (_, i) => ({ x: 7 + i, y: 5, type: "rupture" })),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 21 + i, y: 15, type: "rupture" })),

    { x: 9, y: 8, type: "side_pocket" },
    { x: 11, y: 12, type: "side_pocket" },
    { x: 22, y: 8, type: "side_pocket" },
    { x: 24, y: 12, type: "side_pocket" },
  ],
  exitCells: [
    { exitId: "BREAK_TO_GATE_RETURN", x: 4, y: 5 },
    { exitId: "BREAK_TO_BASIN_EXIT", x: 29, y: 15 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_BREAK_001", x: 11, y: 10 },
    { nutrientId: "NUT_BREAK_002", x: 22, y: 10 },
  ],
  entityCells: [
    { entityId: "BREAK_ENTITY_001", x: 16, y: 8 },
    { entityId: "BREAK_ENTITY_002", x: 16, y: 12 },
  ],
  landmarkCells: [
    { landmarkId: "LM-BK-001", x: 16, y: 10 },
    { landmarkId: "LM-BK-002", x: 24, y: 15 },
  ],
  read: "A rupture chamber. The player begins inside the split center and has to force an outward route through unstable chamber logic.",
},

{
  chamberId: "CH-A1-008",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 4, y: 10 },
  blockedCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8, y: 14 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 7 }, (_, i) => ({ x: 24, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 24, y: 14 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 5 }, (_, i) => ({ x: 12 + i, y: 5 })),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 12 + i, y: 15 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 19 + i, y: 7 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 19 + i, y: 13 })),

    { x: 15, y: 8 },
    { x: 15, y: 12 },
    { x: 17, y: 8 },
    { x: 17, y: 12 },

    { x: 14, y: 10 },
    { x: 18, y: 10 },
  ],
  terrainCells: [
    ...Array.from({ length: 6 }, (_, i) => ({ x: i + 1, y: 10, type: "return_lane" })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 7 + i, y: 10, type: "mirror" })),

    { x: 11, y: 9, type: "mirror" },
    { x: 12, y: 9, type: "mirror" },
    { x: 13, y: 9, type: "mirror" },

    { x: 11, y: 11, type: "mirror" },
    { x: 12, y: 11, type: "mirror" },
    { x: 13, y: 11, type: "mirror" },

    { x: 15, y: 9, type: "mirror" },
    { x: 16, y: 9, type: "mirror" },
    { x: 17, y: 9, type: "mirror" },

    { x: 15, y: 11, type: "mirror" },
    { x: 16, y: 11, type: "mirror" },
    { x: 17, y: 11, type: "mirror" },

    { x: 19, y: 9, type: "mirror" },
    { x: 20, y: 9, type: "mirror" },
    { x: 21, y: 9, type: "mirror" },

    { x: 19, y: 11, type: "mirror" },
    { x: 20, y: 11, type: "mirror" },
    { x: 21, y: 11, type: "mirror" },

    ...Array.from({ length: 7 }, (_, i) => ({ x: 22 + i, y: 10, type: "forward_lane" })),

    { x: 13, y: 8, type: "side_pocket" },
    { x: 13, y: 12, type: "side_pocket" },
    { x: 20, y: 8, type: "side_pocket" },
    { x: 20, y: 12, type: "side_pocket" },
  ],
  exitCells: [
    { exitId: "BASIN_TO_BREAK_RETURN", x: 0, y: 10 },
    { exitId: "BASIN_TO_BRIDGE_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_BASIN_001", x: 13, y: 10 },
    { nutrientId: "NUT_BASIN_002", x: 20, y: 10 },
  ],
  entityCells: [
    { entityId: "BASIN_ENTITY_001", x: 16, y: 9 },
    { entityId: "BASIN_ENTITY_002", x: 16, y: 11 },
  ],
  landmarkCells: [
    { landmarkId: "LM-BA-001", x: 16, y: 10 },
    { landmarkId: "LM-BA-002", x: 24, y: 10 },
  ],
  read: "A counterpart basin. Movement should draw inward through mirrored, suspect space before allowing a forward release.",
},

{
  chamberId: "CH-A1-009",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 4, y: 10 },
  blockedCells: [
    ...Array.from({ length: 8 }, (_, i) => ({ x: 8, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 8, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 8 }, (_, i) => ({ x: 24, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 8 }, (_, i) => ({ x: 24, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 12 + i, y: 6 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 12 + i, y: 14 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 19 + i, y: 6 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 19 + i, y: 14 })),

    { x: 15, y: 8 },
    { x: 15, y: 12 },
    { x: 17, y: 8 },
    { x: 17, y: 12 },

    { x: 14, y: 9 },
    { x: 18, y: 11 },
  ],
  terrainCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: i, y: 10, type: "return_lane" })),
    { x: 7, y: 10, type: "mirror" },
    { x: 8, y: 10, type: "mirror" },
    { x: 9, y: 10, type: "mirror" },

    { x: 10, y: 10, type: "bridge" },
    { x: 11, y: 10, type: "bridge" },
    { x: 12, y: 10, type: "bridge" },
    { x: 13, y: 10, type: "bridge" },
    { x: 14, y: 10, type: "bridge" },
    { x: 15, y: 10, type: "bridge" },
    { x: 16, y: 10, type: "bridge" },
    { x: 17, y: 10, type: "bridge" },
    { x: 18, y: 10, type: "bridge" },
    { x: 19, y: 10, type: "bridge" },
    { x: 20, y: 10, type: "bridge" },
    { x: 21, y: 10, type: "bridge" },
    { x: 22, y: 10, type: "bridge" },
    { x: 23, y: 10, type: "bridge" },
    { x: 24, y: 10, type: "bridge" },

    { x: 12, y: 9, type: "mirror" },
    { x: 12, y: 11, type: "mirror" },
    { x: 20, y: 9, type: "mirror" },
    { x: 20, y: 11, type: "mirror" },

    ...Array.from({ length: 7 }, (_, i) => ({ x: 26 + i, y: 10, type: "forward_lane" })),
  ],
  exitCells: [
    { exitId: "BRIDGE_TO_BASIN_RETURN", x: 0, y: 10 },
    { exitId: "BRIDGE_TO_TUNING_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_BRIDGE_001", x: 14, y: 10 },
    { nutrientId: "NUT_BRIDGE_002", x: 18, y: 10 },
  ],
  entityCells: [
    { entityId: "BRIDGE_ENTITY_001", x: 16, y: 9 },
    { entityId: "BRIDGE_ENTITY_002", x: 16, y: 11 },
  ],
  landmarkCells: [
    { landmarkId: "LM-MB-001", x: 16, y: 10 },
    { landmarkId: "LM-MB-002", x: 24, y: 10 },
  ],
  read: "A contradiction bridge. The chamber should feel like crossing itself is the event, with tension held across a narrow traversable middle.",
},

{
  chamberId: "CH-A1-010",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 2, y: 10 },
  blockedCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8, y: i })).filter(
      (c) => ![9, 10, 11].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 8, y: 14 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 7 }, (_, i) => ({ x: 24, y: i })).filter(
      (c) => ![8, 9, 10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 7 }, (_, i) => ({ x: 24, y: 14 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 12 + i, y: 6 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 12 + i, y: 14 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 6 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 14 })),

    { x: 15, y: 8 },
    { x: 15, y: 12 },
    { x: 17, y: 8 },
    { x: 17, y: 12 },

    { x: 10, y: 9 },
    { x: 10, y: 11 },
    { x: 22, y: 9 },
    { x: 22, y: 11 },
  ],
  terrainCells: [
    ...Array.from({ length: 8 }, (_, i) => ({ x: i, y: 10, type: "forward_lane" })),

    { x: 8, y: 10, type: "resonance" },
    { x: 9, y: 10, type: "resonance" },
    { x: 10, y: 10, type: "resonance" },

    { x: 11, y: 9, type: "resonance" },
    { x: 12, y: 9, type: "resonance" },
    { x: 13, y: 10, type: "resonance" },
    { x: 14, y: 10, type: "resonance" },
    { x: 15, y: 10, type: "resonance" },

    { x: 16, y: 9, type: "resonance" },
    { x: 16, y: 10, type: "resonance" },
    { x: 16, y: 11, type: "resonance" },

    { x: 17, y: 10, type: "resonance" },
    { x: 18, y: 10, type: "resonance" },
    { x: 19, y: 10, type: "resonance" },
    { x: 20, y: 11, type: "resonance" },
    { x: 21, y: 11, type: "resonance" },

    { x: 22, y: 10, type: "resonance" },
    { x: 23, y: 10, type: "resonance" },
    { x: 24, y: 10, type: "resonance" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 25 + i, y: 10, type: "forward_lane" })),

    { x: 13, y: 8, type: "side_pocket" },
    { x: 13, y: 12, type: "side_pocket" },
    { x: 20, y: 8, type: "side_pocket" },
    { x: 20, y: 12, type: "side_pocket" },
  ],
  exitCells: [
    { exitId: "TUNING_TO_BRIDGE_RETURN", x: 0, y: 10 },
    { exitId: "TUNING_TO_LOOM_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_TUNING_001", x: 13, y: 10 },
    { nutrientId: "NUT_TUNING_002", x: 20, y: 10 },
  ],
  entityCells: [],
  landmarkCells: [
    { landmarkId: "LM-TN-001", x: 16, y: 10 },
    { landmarkId: "LM-TN-002", x: 24, y: 10 },
  ],
  read: "A stretched resonance span. The chamber should feel tunable and held in tension rather than merely narrow.",
},

{
  chamberId: "CH-A1-011",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 3, y: 10 },
  blockedCells: [
    ...Array.from({ length: 6 }, (_, i) => ({ x: 9, y: i })).filter(
      (c) => ![8, 9, 10].includes(c.y)
    ),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 9, y: 13 + i })).filter(
      (c) => ![13, 14].includes(c.y) && c.y < 21
    ),

    ...Array.from({ length: 6 }, (_, i) => ({ x: 16, y: i })).filter(
      (c) => ![5, 6, 7, 8].includes(c.y)
    ),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 16, y: 12 + i })).filter(
      (c) => ![12, 13, 14, 15].includes(c.y) && c.y < 21
    ),

    ...Array.from({ length: 6 }, (_, i) => ({ x: 23, y: i })).filter(
      (c) => ![9, 10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 23, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 4 }, (_, i) => ({ x: 12 + i, y: 4 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 16 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 24 + i, y: 7 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 5 + i, y: 13 })),

    { x: 12, y: 10 },
    { x: 20, y: 10 },
  ],
  terrainCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: i, y: 10, type: "forward_lane" })),

    { x: 7, y: 10, type: "resonance" },
    { x: 8, y: 10, type: "resonance" },

    { x: 9, y: 8, type: "branch_left" },
    { x: 10, y: 8, type: "branch_left" },
    { x: 11, y: 8, type: "branch_left" },
    { x: 12, y: 8, type: "branch_left" },

    { x: 9, y: 12, type: "branch_right" },
    { x: 10, y: 12, type: "branch_right" },
    { x: 11, y: 12, type: "branch_right" },
    { x: 12, y: 12, type: "branch_right" },

    { x: 13, y: 9, type: "field" },
    { x: 14, y: 10, type: "field" },
    { x: 15, y: 11, type: "field" },

    { x: 16, y: 8, type: "resonance" },
    { x: 16, y: 9, type: "resonance" },
    { x: 16, y: 10, type: "resonance" },
    { x: 16, y: 11, type: "resonance" },
    { x: 16, y: 12, type: "resonance" },

    { x: 17, y: 9, type: "field" },
    { x: 18, y: 10, type: "field" },
    { x: 19, y: 11, type: "field" },

    { x: 20, y: 9, type: "branch_left" },
    { x: 21, y: 9, type: "branch_left" },
    { x: 22, y: 9, type: "branch_left" },

    { x: 20, y: 11, type: "branch_right" },
    { x: 21, y: 11, type: "branch_right" },
    { x: 22, y: 11, type: "branch_right" },

    ...Array.from({ length: 9 }, (_, i) => ({ x: 24 + i, y: 10, type: "forward_lane" })),
  ],
  exitCells: [
    { exitId: "LOOM_TO_TUNING_RETURN", x: 0, y: 10 },
    { exitId: "LOOM_TO_CONFLUENCE_EXIT", x: 32, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_LOOM_001", x: 14, y: 10 },
    { nutrientId: "NUT_LOOM_002", x: 18, y: 10 },
  ],
  entityCells: [
    { entityId: "LOOM_ENTITY_001", x: 12, y: 8 },
    { entityId: "LOOM_ENTITY_002", x: 22, y: 11 },
  ],
  landmarkCells: [
    { landmarkId: "LM-LM-001", x: 16, y: 10 },
    { landmarkId: "LM-LM-002", x: 23, y: 10 },
  ],
  read: "A woven chamber. Paths should feel interrelated and structurally linked rather than merely parallel.",
},

{
  chamberId: "CH-A1-012",
  gridWidth: 33,
  gridHeight: 21,
  playerStartCell: { x: 3, y: 10 },
  blockedCells: [
    ...Array.from({ length: 6 }, (_, i) => ({ x: 9, y: i })).filter(
      (c) => ![8, 9, 10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 9, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 6 }, (_, i) => ({ x: 23, y: i })).filter(
      (c) => ![8, 9, 10, 11, 12].includes(c.y)
    ),
    ...Array.from({ length: 6 }, (_, i) => ({ x: 23, y: 13 + i })).filter(
      (c) => c.y < 21
    ),

    ...Array.from({ length: 5 }, (_, i) => ({ x: 12 + i, y: 5 })),
    ...Array.from({ length: 5 }, (_, i) => ({ x: 12 + i, y: 15 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 7 })),
    ...Array.from({ length: 4 }, (_, i) => ({ x: 18 + i, y: 13 })),

    { x: 15, y: 9 },
    { x: 15, y: 11 },
    { x: 17, y: 9 },
    { x: 17, y: 11 },

    { x: 13, y: 10 },
    { x: 19, y: 10 },
  ],
  terrainCells: [
    ...Array.from({ length: 7 }, (_, i) => ({ x: i, y: 10, type: "forward_lane" })),

    { x: 8, y: 9, type: "field" },
    { x: 8, y: 10, type: "field" },
    { x: 8, y: 11, type: "field" },

    { x: 11, y: 8, type: "mirror" },
    { x: 11, y: 10, type: "field" },
    { x: 11, y: 12, type: "mirror" },

    { x: 14, y: 9, type: "resonance" },
    { x: 14, y: 10, type: "resonance" },
    { x: 14, y: 11, type: "resonance" },

    { x: 16, y: 9, type: "field" },
    { x: 16, y: 10, type: "field" },
    { x: 16, y: 11, type: "field" },

    { x: 18, y: 9, type: "resonance" },
    { x: 18, y: 10, type: "resonance" },
    { x: 18, y: 11, type: "resonance" },

    { x: 21, y: 8, type: "mirror" },
    { x: 21, y: 10, type: "field" },
    { x: 21, y: 12, type: "mirror" },

    { x: 24, y: 9, type: "field" },
    { x: 24, y: 10, type: "field" },
    { x: 24, y: 11, type: "field" },

    ...Array.from({ length: 8 }, (_, i) => ({ x: 25 + i, y: 10, type: "forward_lane" })),
  ],
  exitCells: [
    { exitId: "CONFLUENCE_TO_LOOM_RETURN", x: 0, y: 10 },
  ],
  nutrientCells: [
    { nutrientId: "NUT_CONFLUENCE_001", x: 11, y: 10 },
    { nutrientId: "NUT_CONFLUENCE_002", x: 21, y: 10 },
  ],
  entityCells: [
    { entityId: "CONFLUENCE_ENTITY_001", x: 16, y: 9 },
    { entityId: "CONFLUENCE_ENTITY_002", x: 16, y: 11 },
  ],
  landmarkCells: [
    { landmarkId: "LM-CF-001", x: 16, y: 10 },
    { landmarkId: "LM-CF-002", x: 24, y: 10 },
  ],
  read: "A gathered threshold. Earlier chamber logics should feel like they are converging into a single consequential center.",
},


];
