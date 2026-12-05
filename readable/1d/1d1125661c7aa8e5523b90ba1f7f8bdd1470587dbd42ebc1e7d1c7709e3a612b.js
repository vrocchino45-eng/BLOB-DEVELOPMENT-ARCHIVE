export const reverseThresholdOrgan = {
  id: "reverse_threshold_organ",
  title: "Reverse Threshold Organ",
  subtitle: "A living threshold where passage works in both directions at once.",
  world: { width: 3000, height: 1400 },
  geometry: "corridor",
  palette: {
    backgroundInner: "#2b2238",
    backgroundOuter: "#100b16",
    line: "rgb(244, 214, 255)",
    exit: "#f7e6ff"
  },
  playerSpawn: { x: 260, y: 720 },
  objective: {
    text: "Cross the reverse threshold and learn that passage itself can become reciprocal.",
    hint: "This route does not only send you onward. It changes what counts as return.",
    nutrientTarget: 4
  },

  nutrients: [
    { x: 760, y: 720, r: 8, energy: 1, color: "#f2d8ff" },
    { x: 1280, y: 640, r: 8, energy: 1, color: "#f8eaff" },
    { x: 1840, y: 820, r: 8, energy: 1, color: "#eccdff" },
    { x: 2420, y: 700, r: 8, energy: 1, color: "#fff0ff" }
  ],

  relics: [
    {
      id: "reverse_threshold_tooth",
      x: 1500,
      y: 720,
      r: 13,
      h: 26,
      color: "#f8edff",
      title: "Reverse Threshold Tooth",
      text: "A threshold can cease to be one-way. Once reciprocal, it changes both departure and return."
    }
  ],

  entities: [
    {
      id: "reverse_ferrier",
      x: 1420,
      y: 720,
      r: 20,
      h: 38,
      color: "#f1dcff",
      label: "reverse ferrier",
      behavior: "watcher",
      health: 4,
      maxHealth: 4,
      mass: 1.1,
      drift: { x: 72, y: 18, h: 38, speed: 0.72 }
    },
    {
      id: "organ_witness",
      x: 2140,
      y: 720,
      r: 18,
      h: 34,
      color: "#fbf2ff",
      label: "organ witness",
      behavior: "watcher",
      health: 3,
      maxHealth: 3,
      mass: 0.95,
      drift: { x: 56, y: 18, h: 34, speed: 0.64 }
    }
  ],

  exits: [
    { x: 220, y: 720, r: 42, targetStageId: "seed_exchange_chamber", color: "#ffe4b8" },
    { x: 2760, y: 720, r: 46, targetStageId: "mirrored_aperture", color: "#f7e6ff" }
  ]
};