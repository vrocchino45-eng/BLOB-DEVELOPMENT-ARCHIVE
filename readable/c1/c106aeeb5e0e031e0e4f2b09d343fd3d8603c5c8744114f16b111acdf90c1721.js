export const vascular = {
  id: "vascular",
  title: "Vascular",
  subtitle: "Rhythm, charge, and flow become a living route.",
  world: { width: 2800, height: 1400 },
  geometry: "corridor",
  palette: {
    backgroundInner: "#182c3a",
    backgroundOuter: "#08121a",
    line: "rgb(170, 225, 255)",
    exit: "#b8eeff"
  },
  playerSpawn: { x: 260, y: 720 },
  objective: {
    text: "Cross the vascular route and read rhythm as structure.",
    hint: "The cleanest line of charge usually marks the truest route.",
    nutrientTarget: 4
  },

  nutrients: [
    { x: 620, y: 700, r: 8, energy: 1, color: "#a8e8ff" },
    { x: 980, y: 760, r: 8, energy: 1, color: "#c2f1ff" },
    { x: 1360, y: 660, r: 8, energy: 1, color: "#ddf8ff" },
    { x: 1820, y: 760, r: 8, energy: 1, color: "#bceeff" }
  ],

  relics: [
    {
      id: "vascular_pulse_shard",
      x: 1480,
      y: 720,
      r: 12,
      h: 24,
      color: "#dff7ff",
      title: "Pulse Shard",
      text: "Flow is not only movement through space. It is timing becoming route truth."
    }
  ],

  entities: [
    {
      id: "pulse_tender",
      x: 1180,
      y: 720,
      r: 22,
      h: 40,
      color: "#bceeff",
      label: "pulse-tender",
      behavior: "watcher",
      health: 4,
      maxHealth: 4,
      mass: 1.15,
      drift: { x: 74, y: 20, h: 40, speed: 0.72 }
    },
    {
      id: "conductor_knot",
      x: 1960,
      y: 720,
      r: 18,
      h: 34,
      color: "#e7fbff",
      label: "conductor knot",
      behavior: "watcher",
      health: 3,
      maxHealth: 3,
      mass: 0.95,
      drift: { x: 52, y: 16, h: 34, speed: 0.86 }
    }
  ],

  exits: [
    { x: 220, y: 720, r: 40, targetStageId: "hub_chamber", color: "#9effdc" },
    { x: 2540, y: 720, r: 46, targetStageId: "comb_threshold", color: "#b8eeff" }
  ]
};