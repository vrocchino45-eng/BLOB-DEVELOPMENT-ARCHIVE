export const siltBurrows = {
  id: "silt_burrows",
  title: "Silt Burrows",
  subtitle: "Compression, appetite, and unstable becoming shape the route.",
  world: { width: 2600, height: 1600 },
  geometry: "hub",
  palette: {
    backgroundInner: "#2e2618",
    backgroundOuter: "#120e08",
    line: "rgb(232, 214, 170)",
    exit: "#f2e4b8"
  },
  playerSpawn: { x: 320, y: 820 },
  objective: {
    text: "Move through appetite-pressure territory without losing orientation.",
    hint: "Dense pockets often feed growth, but they also distort movement.",
    nutrientTarget: 5
  },

  nutrients: [
    { x: 760, y: 840, r: 9, energy: 1, color: "#edd9a8" },
    { x: 980, y: 720, r: 9, energy: 1, color: "#f2e4b8" },
    { x: 1260, y: 940, r: 9, energy: 1, color: "#e4cb8b" },
    { x: 1540, y: 760, r: 9, energy: 1, color: "#f6e9c8" },
    { x: 1820, y: 900, r: 9, energy: 1, color: "#dfc27a" }
  ],

  relics: [
    {
      id: "silt_pressure_fossil",
      x: 1360,
      y: 820,
      r: 12,
      h: 24,
      color: "#f2e4b8",
      title: "Pressure Fossil",
      text: "Growth under hunger does not only enlarge form. It distorts decision, path, and identity."
    }
  ],

  entities: [
    {
      id: "silt_reader",
      x: 1180,
      y: 780,
      r: 20,
      h: 36,
      color: "#efdcae",
      label: "silt reader",
      behavior: "watcher",
      health: 4,
      maxHealth: 4,
      mass: 1.1,
      drift: { x: 68, y: 28, h: 36, speed: 0.58 }
    },
    {
      id: "burrow_maw",
      x: 1760,
      y: 860,
      r: 24,
      h: 42,
      color: "#e4c987",
      label: "burrow maw",
      behavior: "orbit",
      health: 5,
      maxHealth: 5,
      mass: 1.4,
      drift: { x: 86, y: 60, h: 42, speed: 0.36 }
    }
  ],

  exits: [
    { x: 260, y: 820, r: 40, targetStageId: "hub_chamber", color: "#9effdc" },
    { x: 2320, y: 820, r: 46, targetStageId: "graveyard_chamber", color: "#f2e4b8" }
  ]
};