export class StoryExitSystem {
  constructor() {
    this.exitRegistry = [
      // Slice 01
      {
        exitId: "SW_TO_GT_EXIT",
        fromChamberId: "CH-A1-001",
        toChamberId: "CH-A1-002",
        read: "First forward threshold exit.",
      },
      {
        exitId: "GT_TO_SW_RETURN",
        fromChamberId: "CH-A1-002",
        toChamberId: "CH-A1-001",
        read: "Return route to Surface Wake.",
      },
      {
        exitId: "GT_TO_HUB_EXIT",
        fromChamberId: "CH-A1-002",
        toChamberId: "CH-A1-003",
        read: "Forward route into Hub Chamber.",
      },
      {
        exitId: "HUB_RETURN_GT",
        fromChamberId: "CH-A1-003",
        toChamberId: "CH-A1-002",
        read: "Return route from Hub Chamber to Guide Threshold.",
      },

      // Slice 02
      {
        exitId: "HUB_TO_BRANCH_EXIT",
        fromChamberId: "CH-A1-003",
        toChamberId: "CH-A1-004",
        read: "First outward branch from the hub into Slice 02.",
      },
      {
        exitId: "BRANCH_TO_HUB_RETURN",
        fromChamberId: "CH-A1-004",
        toChamberId: "CH-A1-003",
        read: "Return route from Branch Chamber back to Hub Chamber.",
      },
      {
        exitId: "BRANCH_TO_FIELD_EXIT",
        fromChamberId: "CH-A1-004",
        toChamberId: "CH-A1-005",
        read: "Forward route into the first wider field.",
      },
      {
        exitId: "FIELD_TO_BRANCH_RETURN",
        fromChamberId: "CH-A1-005",
        toChamberId: "CH-A1-004",
        read: "Return route from First Field back to Branch Chamber.",
      },
      {
        exitId: "FIELD_TO_GATE_EXIT",
        fromChamberId: "CH-A1-005",
        toChamberId: "CH-A1-006",
        read: "Forward route from openness into recontainment pressure.",
      },
      {
        exitId: "GATE_TO_FIELD_RETURN",
        fromChamberId: "CH-A1-006",
        toChamberId: "CH-A1-005",
        read: "Return route from Gate Pressure back into First Field.",
      },

      // Slice 03
      {
        exitId: "GATE_TO_BREAK_EXIT",
        fromChamberId: "CH-A1-006",
        toChamberId: "CH-A1-007",
        read: "Forward rupture from Gate Pressure into Pressure Break.",
      },
      {
        exitId: "BREAK_TO_GATE_RETURN",
        fromChamberId: "CH-A1-007",
        toChamberId: "CH-A1-006",
        read: "Return route from Pressure Break back to Gate Pressure.",
      },
      {
        exitId: "BREAK_TO_BASIN_EXIT",
        fromChamberId: "CH-A1-007",
        toChamberId: "CH-A1-008",
        read: "Forward route from rupture into Counterpart Basin.",
      },
      {
        exitId: "BASIN_TO_BREAK_RETURN",
        fromChamberId: "CH-A1-008",
        toChamberId: "CH-A1-007",
        read: "Return route from Counterpart Basin back to Pressure Break.",
      },
      {
        exitId: "BASIN_TO_BRIDGE_EXIT",
        fromChamberId: "CH-A1-008",
        toChamberId: "CH-A1-009",
        read: "Forward route from mirrored basin into Mirror Bridge.",
      },
      {
        exitId: "BRIDGE_TO_BASIN_RETURN",
        fromChamberId: "CH-A1-009",
        toChamberId: "CH-A1-008",
        read: "Return route from Mirror Bridge back to Counterpart Basin.",
      },

      // Slice 04
      {
        exitId: "BRIDGE_TO_TUNING_EXIT",
        fromChamberId: "CH-A1-009",
        toChamberId: "CH-A1-010",
        read: "Forward route from contradiction crossing into Tuning Span.",
      },
      {
        exitId: "TUNING_TO_BRIDGE_RETURN",
        fromChamberId: "CH-A1-010",
        toChamberId: "CH-A1-009",
        read: "Return route from Tuning Span back to Mirror Bridge.",
      },
      {
        exitId: "TUNING_TO_LOOM_EXIT",
        fromChamberId: "CH-A1-010",
        toChamberId: "CH-A1-011",
        read: "Forward route from resonance balancing into Relation Loom.",
      },
      {
        exitId: "LOOM_TO_TUNING_RETURN",
        fromChamberId: "CH-A1-011",
        toChamberId: "CH-A1-010",
        read: "Return route from Relation Loom back to Tuning Span.",
      },
      {
        exitId: "LOOM_TO_CONFLUENCE_EXIT",
        fromChamberId: "CH-A1-011",
        toChamberId: "CH-A1-012",
        read: "Forward route from woven relation into Confluence Threshold.",
      },
      {
        exitId: "CONFLUENCE_TO_LOOM_RETURN",
        fromChamberId: "CH-A1-012",
        toChamberId: "CH-A1-011",
        read: "Return route from Confluence Threshold back to Relation Loom.",
      },
    ];
  }

  getExits(chamberId) {
    return this.exitRegistry.filter((exit) => exit.fromChamberId === chamberId);
  }
}