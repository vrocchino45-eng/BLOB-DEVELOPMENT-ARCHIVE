export const StageNodeRegistry = [
  {
    chamberId: "CH-A1-001",
    chamberName: "Surface Wake",
    role: "awakening_entry",
    sharedMaterialIds: ["MAT-Q1-001", "MAT-Q1-002"],
    layoutType: "nest",
    sizeClass: "small",
    entryAnchor: { x: 50, y: 78 },
    exitAnchors: [
      { exitId: "SW_TO_GT_EXIT", x: 78, y: 44, facing: "right" }
    ],
    nutrientZones: [
      { id: "wake_root", x: 34, y: 64, radius: 12 },
      { id: "wake_pool", x: 58, y: 56, radius: 10 }
    ],
    entityZones: [],
    cameraFocus: { x: 50, y: 54, zoom: 1.05 },
    description: "Embryonic, sacred, intimate chamber for first movement, nourishment, and exit readability.",
    chamberRead: "Birth chamber. Learn movement, collect first nourishment, and notice the first authored exit.",
    nextActionHint: "Collect at least one nutrient, then move toward the visible threshold.",
    structuralMeaning: "This chamber establishes the player as fragile, newly awake, and able to move with intention.",
    visualTone: "Soft, sheltered, embryonic.",
    chamberTestCondition: "Can the player understand nourishment, safety, and first directional intent without confusion?",
    arrivalRead: "You re-enter a protected awakening space. Read the chamber as safe, intimate, and foundational."
  },
  {
    chamberId: "CH-A1-002",
    chamberName: "Guide Threshold",
    role: "directed_passage",
    sharedMaterialIds: ["MAT-Q1-002"],
    layoutType: "corridor_split",
    sizeClass: "small",
    entryAnchor: { x: 18, y: 50 },
    exitAnchors: [
      { exitId: "GT_TO_SW_RETURN", x: 10, y: 50, facing: "left" },
      { exitId: "GT_TO_HUB_EXIT", x: 88, y: 50, facing: "right" }
    ],
    nutrientZones: [],
    entityZones: [],
    cameraFocus: { x: 50, y: 50, zoom: 1.02 },
    description: "Guided, pressurized threshold chamber for directional traversal and authored passage logic.",
    chamberRead: "Threshold chamber. One route carries you forward, one route returns you backward.",
    nextActionHint: "Read the path, move forward into Hub Chamber, or return to Surface Wake to confirm continuity.",
    structuralMeaning: "This chamber teaches that space has direction, intention, and authored transition pressure.",
    visualTone: "Pressurized, narrow, directional.",
    chamberTestCondition: "Can the player immediately feel the difference between forward progression and backward return?",
    arrivalRead: "You are crossing into a pressure space. Read the chamber through forward pull versus backward return."
  },
  {
    chamberId: "CH-A1-003",
    chamberName: "Hub Chamber",
    role: "branch_reveal",
    sharedMaterialIds: ["MAT-Q1-002", "MAT-QC-001"],
    layoutType: "hub",
    sizeClass: "medium",
    entryAnchor: { x: 22, y: 52 },
    exitAnchors: [
      { exitId: "HUB_RETURN_GT", x: 12, y: 52, facing: "left" },
      { exitId: "HUB_TO_BRANCH_EXIT", x: 84, y: 48, facing: "right" }
    ],
    nutrientZones: [],
    entityZones: [
      { id: "hub_center", x: 52, y: 50, radius: 10 }
    ],
    cameraFocus: { x: 50, y: 50, zoom: 0.98 },
    description: "Central interpretive chamber for first world reveal, one entity loop, and one local objective loop.",
    chamberRead: "Hub chamber. This is the first place that feels like a node of possibility rather than a narrow passage.",
    nextActionHint: "Interact with the visible entity, read the chamber as a central node, then trace the return route.",
    structuralMeaning: "This chamber reveals that the world is organized and that future routes can branch from meaningful centers.",
    visualTone: "Open, central, interpretive.",
    chamberTestCondition: "Can the player feel that this space is a center of meaning rather than just another corridor?",
    arrivalRead: "You have arrived at the first meaningful center. Read the chamber as a reveal node, not just a larger room."
  },
  {
    chamberId: "CH-A1-004",
    chamberName: "Branch Chamber",
    role: "first_branch",
    sharedMaterialIds: ["MAT-Q2-001", "MAT-Q2-002"],
    layoutType: "fork",
    sizeClass: "medium",
    entryAnchor: { x: 18, y: 54 },
    exitAnchors: [
      { exitId: "BRANCH_TO_HUB_RETURN", x: 10, y: 54, facing: "left" },
      { exitId: "BRANCH_TO_FIELD_EXIT", x: 84, y: 38, facing: "right" }
    ],
    nutrientZones: [
      { id: "branch_signal", x: 62, y: 62, radius: 12 }
    ],
    entityZones: [
      { id: "branch_split", x: 58, y: 42, radius: 12 }
    ],
    cameraFocus: { x: 54, y: 50, zoom: 0.98 },
    description: "First branching chamber where multiple authored routes begin to separate into distinct meanings.",
    chamberRead: "Branch chamber. This space should feel like the first true split in possibility, where routes are different on purpose rather than merely decorative.",
    nextActionHint: "Read both routes, identify which one widens space, and confirm the chamber feels like a real branching point.",
    structuralMeaning: "This chamber proves that the world can fork meaningfully and that not every forward path carries the same kind of read.",
    visualTone: "Split, interpretive, emerging choice.",
    chamberTestCondition: "Can the player understand that more than one route is meaningful, and that the routes are not equivalent noise?",
    arrivalRead: "You are entering the first real branch. Read the chamber as a place where direction becomes interpretation."
  },
  {
    chamberId: "CH-A1-005",
    chamberName: "First Field",
    role: "open_ecology",
    sharedMaterialIds: ["MAT-Q2-001", "MAT-Q2-003"],
    layoutType: "field",
    sizeClass: "large",
    entryAnchor: { x: 18, y: 56 },
    exitAnchors: [
      { exitId: "FIELD_TO_BRANCH_RETURN", x: 10, y: 56, facing: "left" },
      { exitId: "FIELD_TO_GATE_EXIT", x: 88, y: 44, facing: "right" }
    ],
    nutrientZones: [
      { id: "field_near", x: 36, y: 64, radius: 10 },
      { id: "field_far", x: 70, y: 40, radius: 12 }
    ],
    entityZones: [
      { id: "field_mid", x: 52, y: 50, radius: 16 }
    ],
    cameraFocus: { x: 54, y: 50, zoom: 0.92 },
    description: "Broader ecology-facing chamber for first open-space reading, distributed nutrients, and wider entity presence.",
    chamberRead: "Field chamber. Meaning is no longer concentrated only in a corridor or center; it is now spread across visible space.",
    nextActionHint: "Survey the wider chamber, compare near and far reads, and confirm that open space still feels authored rather than empty.",
    structuralMeaning: "This chamber teaches that significance can be distributed across a wider environment through materials, nutrients, and entities acting together.",
    visualTone: "Broad, living, distributed.",
    chamberTestCondition: "Can the player read open space, distributed resource logic, and wider chamber identity without losing clarity?",
    arrivalRead: "You are entering the first wider field. Read the space through spread, ecology, and layered distance rather than narrow progression pressure."
  },
  {
    chamberId: "CH-A1-006",
    chamberName: "Gate Pressure",
    role: "recontainment_gate",
    sharedMaterialIds: ["MAT-Q3-001", "MAT-Q3-002"],
    layoutType: "gate",
    sizeClass: "medium",
    entryAnchor: { x: 16, y: 56 },
    exitAnchors: [
      { exitId: "GATE_TO_FIELD_RETURN", x: 10, y: 56, facing: "left" },
      { exitId: "GATE_TO_BREAK_EXIT", x: 86, y: 44, facing: "right" }
    ],
    nutrientZones: [
      { id: "gate_residue", x: 42, y: 60, radius: 10 }
    ],
    entityZones: [
      { id: "gate_pressure", x: 62, y: 44, radius: 12 }
    ],
    cameraFocus: { x: 52, y: 50, zoom: 0.98 },
    description: "Compressed gate chamber that follows the field and reintroduces authored pressure, narrowing, and consequential passage.",
    chamberRead: "Gate chamber. After wider ecology, the world compresses again into a more selective and pressurized read.",
    nextActionHint: "Feel the compression after the field, identify the gate logic, and confirm that narrowing reads as intentional rather than abrupt.",
    structuralMeaning: "This chamber proves that widened space can collapse back into authored pressure without losing continuity or readability.",
    visualTone: "Compressed, selective, consequential.",
    chamberTestCondition: "Can the player feel the contrast between open field and pressured gate without the transition becoming confusing?",
    arrivalRead: "You are entering a selective pressure space. Read the chamber as recontainment after openness, where passage becomes consequential again."
  },
  {
    chamberId: "CH-A1-007",
    chamberName: "Pressure Break",
    role: "rupture_transition",
    sharedMaterialIds: ["MAT-Q3-002", "MAT-Q3-001"],
    layoutType: "rupture",
    sizeClass: "medium",
    entryAnchor: { x: 18, y: 56 },
    exitAnchors: [
      { exitId: "BREAK_TO_GATE_RETURN", x: 10, y: 56, facing: "left" },
      { exitId: "BREAK_TO_BASIN_EXIT", x: 84, y: 42, facing: "right" }
    ],
    nutrientZones: [
      { id: "break_lower", x: 38, y: 66, radius: 10 }
    ],
    entityZones: [
      { id: "break_upper", x: 60, y: 38, radius: 14 }
    ],
    cameraFocus: { x: 52, y: 50, zoom: 0.97 },
    description: "A rupture chamber where compressed authored pressure breaks open into a less stable and more interpretive mode of space.",
    chamberRead: "Pressure Break should feel like the previous chamber logic has cracked. The player is no longer just advancing through authored compression; they are entering unstable world-read.",
    nextActionHint: "Confirm that the chamber feels like a rupture in world logic, not just another narrow transition room.",
    structuralMeaning: "This chamber proves that chamber logic can break, not just continue. It is the first sign that interpretation itself is becoming unstable.",
    visualTone: "Fractured, unstable, released-under-tension.",
    chamberTestCondition: "Can the player feel that the rules of authored pressure have ruptured into a different kind of world read?",
    arrivalRead: "You are crossing out of compressed pressure and into a chamber where prior rules begin to slip."
  },
  {
    chamberId: "CH-A1-008",
    chamberName: "Counterpart Basin",
    role: "counterpart_field",
    sharedMaterialIds: ["MAT-Q3-001", "MAT-Q3-002"],
    layoutType: "basin",
    sizeClass: "large",
    entryAnchor: { x: 18, y: 56 },
    exitAnchors: [
      { exitId: "BASIN_TO_BREAK_RETURN", x: 10, y: 56, facing: "left" },
      { exitId: "BASIN_TO_BRIDGE_EXIT", x: 86, y: 42, facing: "right" }
    ],
    nutrientZones: [
      { id: "basin_left", x: 36, y: 62, radius: 10 },
      { id: "basin_right", x: 68, y: 44, radius: 12 }
    ],
    entityZones: [
      { id: "basin_center", x: 54, y: 50, radius: 16 }
    ],
    cameraFocus: { x: 54, y: 50, zoom: 0.92 },
    description: "A mirrored basin chamber where nourishment, structure, and entity presence feel usable but not fully trustworthy.",
    chamberRead: "Counterpart Basin should feel broad enough to read, but wrong in a meaningful way. The chamber should not feel like chaos; it should feel like mirrored logic.",
    nextActionHint: "Test whether the chamber reads as governed by counterpart logic rather than ordinary continuity.",
    structuralMeaning: "This chamber proves that the world can contain meaningful anti-reads: a place where systems are present, but interpretation is doubled, mirrored, or suspect.",
    visualTone: "Mirrored, suspect, doubled, unstable ecology.",
    chamberTestCondition: "Can the player tell this chamber is governed by counterpart logic rather than normal continuity?",
    arrivalRead: "You are entering a basin of mirrored logic. Read the chamber as usable space that cannot be trusted in the same way as earlier chambers."
  },
  {
    chamberId: "CH-A1-009",
    chamberName: "Mirror Bridge",
    role: "contradiction_crossing",
    sharedMaterialIds: ["MAT-Q3-001", "MAT-Q4-001"],
    layoutType: "bridge",
    sizeClass: "medium",
    entryAnchor: { x: 16, y: 54 },
    exitAnchors: [
      { exitId: "BRIDGE_TO_BASIN_RETURN", x: 10, y: 54, facing: "left" },
      { exitId: "BRIDGE_TO_TUNING_EXIT", x: 88, y: 48, facing: "right" }
    ],
    nutrientZones: [
      { id: "bridge_seed", x: 46, y: 58, radius: 8 }
    ],
    entityZones: [
      { id: "bridge_span", x: 60, y: 44, radius: 12 }
    ],
    cameraFocus: { x: 52, y: 50, zoom: 1.0 },
    description: "A thin contradiction bridge where unstable mirrored logic can still be crossed without collapsing all chamber readability.",
    chamberRead: "Mirror Bridge should feel tense and resonant: not stable, not yet synthesis, but still traversable. It is a bridge across contradiction rather than a resolution of it.",
    nextActionHint: "Confirm that contradiction can be crossed as a readable path, rather than only endured as instability.",
    structuralMeaning: "This chamber proves that contradiction can be traversed without losing coherence. It begins the move from inversion into relation.",
    visualTone: "Thin, resonant, tense, connective.",
    chamberTestCondition: "Can the player move through contradiction and still retain a readable path forward?",
    arrivalRead: "You are entering a narrow crossing where contradiction becomes a bridge rather than a dead end."
  },
  {
    chamberId: "CH-A1-010",
    chamberName: "Tuning Span",
    role: "resonance_balancing",
    sharedMaterialIds: ["MAT-Q4-001", "MAT-Q2-002"],
    layoutType: "span",
    sizeClass: "medium",
    entryAnchor: { x: 18, y: 54 },
    exitAnchors: [
      { exitId: "TUNING_TO_BRIDGE_RETURN", x: 10, y: 54, facing: "left" },
      { exitId: "TUNING_TO_LOOM_EXIT", x: 86, y: 46, facing: "right" }
    ],
    nutrientZones: [
      { id: "tuning_low", x: 36, y: 62, radius: 10 },
      { id: "tuning_high", x: 66, y: 40, radius: 10 }
    ],
    entityZones: [
      { id: "tuning_anchor", x: 56, y: 50, radius: 12 }
    ],
    cameraFocus: { x: 52, y: 50, zoom: 0.98 },
    description: "A stretched chamber where instability is no longer only survived, but begins to feel tunable through resonance and relation.",
    chamberRead: "Tuning Span should feel like instability is being held in tension rather than simply endured. The chamber should suggest that fractured systems can begin to align without fully resolving.",
    nextActionHint: "Confirm that resonance feels like an organizing force here, not just another ambient effect.",
    structuralMeaning: "This chamber proves that contradiction can begin to balance into tunable relation. It is the first step from mere survival toward structured response.",
    visualTone: "Resonant, stretched, balancing.",
    chamberTestCondition: "Can the player feel that instability is becoming tunable rather than merely survivable?",
    arrivalRead: "You are entering a span where unstable forces begin to hold tension in a more organized way."
  },
  {
    chamberId: "CH-A1-011",
    chamberName: "Relation Loom",
    role: "woven_relation_field",
    sharedMaterialIds: ["MAT-Q4-001", "MAT-Q4-002"],
    layoutType: "loom",
    sizeClass: "large",
    entryAnchor: { x: 18, y: 54 },
    exitAnchors: [
      { exitId: "LOOM_TO_TUNING_RETURN", x: 10, y: 54, facing: "left" },
      { exitId: "LOOM_TO_CONFLUENCE_EXIT", x: 86, y: 44, facing: "right" }
    ],
    nutrientZones: [
      { id: "loom_left", x: 36, y: 60, radius: 10 },
      { id: "loom_right", x: 68, y: 42, radius: 10 }
    ],
    entityZones: [
      { id: "loom_center", x: 54, y: 50, radius: 16 }
    ],
    cameraFocus: { x: 54, y: 50, zoom: 0.92 },
    description: "A chamber where materials, nutrients, and entities begin to feel deliberately interwoven rather than merely co-present.",
    chamberRead: "Relation Loom should feel like structure is emerging from connection. Elements across space should read as linked with purpose instead of simply occupying the same environment.",
    nextActionHint: "Test whether the chamber reads as woven and relational across space, not just crowded with content.",
    structuralMeaning: "This chamber proves that relation can become a governing structure. The world is not only fractured or mirrored now; it is beginning to weave itself together.",
    visualTone: "Woven, connective, organized.",
    chamberTestCondition: "Can the player read relational structure across space rather than isolated components?",
    arrivalRead: "You are entering a chamber where distributed elements begin to feel linked on purpose."
  },
  {
    chamberId: "CH-A1-012",
    chamberName: "Confluence Threshold",
    role: "gathered_transition",
    sharedMaterialIds: ["MAT-Q4-002", "MAT-QC-001"],
    layoutType: "threshold_gathered",
    sizeClass: "medium",
    entryAnchor: { x: 18, y: 54 },
    exitAnchors: [
      { exitId: "CONFLUENCE_TO_LOOM_RETURN", x: 10, y: 54, facing: "left" }
    ],
    nutrientZones: [
      { id: "confluence_low", x: 40, y: 60, radius: 10 }
    ],
    entityZones: [
      { id: "confluence_center", x: 58, y: 46, radius: 14 }
    ],
    cameraFocus: { x: 54, y: 50, zoom: 0.96 },
    description: "A gathered threshold chamber where multiple prior chamber logics begin to converge into a more consequential transition space.",
    chamberRead: "Confluence Threshold should feel like several earlier modes are gathering into one place. It is not full synthesis yet, but it should read as a gateway into a larger organized state.",
    nextActionHint: "Confirm that convergence feels authored and consequential, not just like another hub or gate.",
    structuralMeaning: "This chamber proves that multiple prior chamber logics can gather into a new threshold without collapsing into sameness. It prepares the move into the next larger mode.",
    visualTone: "Convergent, consequential, gathered.",
    chamberTestCondition: "Can the player feel that earlier chamber logics are converging into a new kind of threshold?",
    arrivalRead: "You are entering a threshold where prior modes begin to gather into something larger than any one chamber logic."
  }
];