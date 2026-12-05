export const SandboxStageRegistry = {
  connectorArea: {
    id: "QC",
    name: "Open Connector Area",
    role: "comparison_and_remix_space",
    actAnalog: "Cross-Act Connector",
    description: "Large open connector used to compare systems, launch presets, and move between quadrants.",
    systems: ["comparison", "preset_launch", "cross-system testing"],
    cameraProfileId: "CAM_PROFILE_CONNECTOR"
  },
  quadrants: [
    {
      id: "Q1",
      name: "Awakening / Containment",
      actAnalog: "Act 1",
      role: "onboarding_and_chamber_logic",
      description: "Embryonic, intimate testing ground for first movement, thresholds, and minimal HUD readability.",
      systems: ["movement", "prompting", "starter_nutrients", "threshold_identity"],
      cameraProfileId: "CAM_PROFILE_Q1"
    },
    {
      id: "Q2",
      name: "Expansion / Ecology",
      actAnalog: "Act 2",
      role: "field_and_ecology_testing",
      description: "Open field testing ground for entities, materials, routes, signal, and macro camera use.",
      systems: ["entities", "materials", "signal", "ecology"],
      cameraProfileId: "CAM_PROFILE_Q2"
    },
    {
      id: "Q3",
      name: "Inversion / Counterpart",
      actAnalog: "Act 3",
      role: "mirrored_logic_testing",
      description: "Contradiction-safe space for mirrored navigation, inversion prompts, and orientation-sensitive camera behavior.",
      systems: ["inversion", "counterpart_materials", "mirrored_navigation"],
      cameraProfileId: "CAM_PROFILE_Q3"
    },
    {
      id: "Q4",
      name: "Confluence / Integration",
      actAnalog: "Act 4",
      role: "relation_and_synthesis_testing",
      description: "Late-system testing ground for bridge, synthesis, distributed reads, and choir logic.",
      systems: ["bridge", "synthesis", "distributed_read", "retune", "choir"],
      cameraProfileId: "CAM_PROFILE_Q4"
    }
  ]
};
