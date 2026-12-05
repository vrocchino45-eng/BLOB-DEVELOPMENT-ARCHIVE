export const bloomStormBasin = {
  id: "bloom_storm_basin",
  title: "Bloom Storm Basin",
  subtitle: "Mutation, volatility, and beauty gather into unstable ecology.",
  world: { width: 3400, height: 2200 },
  geometry: "hub",
  palette: {
    backgroundInner: "#20352a",
    backgroundOuter: "#0b1410",
    line: "rgb(210, 255, 196)",
    exit: "#e4ffd8"
  },
  playerSpawn: { x: 360, y: 1120 },
  objective: {
    text: "Cross the basin and learn that growth can become weather.",
    hint: "The brightest bloom clusters are not always the safest route.",
    nutrientTarget: 5
  },

  nutrients: [
    { x: 820, y: 1080, r: 9, energy: 1, color: "#d8ffba" },
    { x: 1180, y: 940, r: 9, energy: 1, color: "#e8ffd2" },
    { x: 1660, y: 1240, r: 9, energy: 1, color: "#cfff9f" },
    { x: 2140, y: 960, r: 9, energy: 1, color: "#f2ffe6" },
    { x: 2580, y: 1160, r: 9, energy: 1, color: "#dfffba" }
  ],

  relics: [
    {
      id: "bloom_storm_core",
      x: 1680,
      y: 1100,
      r: 13,
      h: 26,
      color: "#f1ffe8",
      title: "Bloom Storm Core",
      text: "Growth ceases to be local when it becomes atmospheric. Ecology begins to act like weather."
    }
  ],

  entities: [
    {
      id: "storm_bloom",
      x: 1500,
      y: 1060,
      r: 28,
      h: 46,
      color: "#ddffca",
      label: "storm bloom",
      behavior: "orbit",
      health: 5,
      maxHealth: 5,
      mass: 1.5,
      drift: { x: 132, y: 96, h: 46, speed: 0.34 }
    },
    {
      id: "pollen_witness",
      x: 2320,
      y: 980,
      r: 18,
      h: 34,
      color: "#f0ffe5",
      label: "pollen witness",
      behavior: "watcher",
      health: 3,
      maxHealth: 3,
      mass: 0.95,
      drift: { x: 68, y: 34, h: 34, speed: 0.62 }
    }
  ],

  exits: [
    { x: 260, y: 1120, r: 42, targetStageId: "gathering_grounds", color: "#d5ffd5" },
    { x: 3140, y: 1120, r: 46, targetStageId: "helix_vista", color: "#e4ffd8" }
  ]
};