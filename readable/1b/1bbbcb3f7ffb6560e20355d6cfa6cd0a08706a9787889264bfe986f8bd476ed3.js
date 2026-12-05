export const membraneRidges = {
  id: "membrane_ridges",
  title: "Membrane Ridges",
  subtitle: "Field scale gains layered edges and elevated reading.",
  world: { width: 3200, height: 2200 },
  geometry: "hub",
  palette: {
    backgroundInner: "#1f3a34",
    backgroundOuter: "#0a1714",
    line: "rgb(188, 255, 228)",
    exit: "#d8fff1"
  },
  playerSpawn: { x: 360, y: 1120 },
  objective: {
    text: "Read vertical contour and edge relation in the membrane band.",
    hint: "The safest route may not be the straightest route.",
    nutrientTarget: 4
  },

  nutrients: [
    { x: 900, y: 1180, r: 9, energy: 1, color: "#c8fff1" },
    { x: 1240, y: 980, r: 9, energy: 1, color: "#dffff7" },
    { x: 1720, y: 1320, r: 9, energy: 1, color: "#bfffe9" },
    { x: 2240, y: 940, r: 9, energy: 1, color: "#ecfffb" }
  ],

  relics: [
    {
      id: "membrane_ridge_shard",
      x: 1600,
      y: 980,
      r: 13,
      h: 26,
      color: "#eafffb",
      title: "Membrane Ridge Shard",
      text: "The field does not only spread outward. It gathers into edges, ledges, and layered decisions."
    }
  ],

  entities: [
    {
      id: "ridge_orbiter",
      x: 1460,
      y: 1060,
      r: 26,
      h: 46,
      color: "#c7fff0",
      label: "ridge orbiter",
      behavior: "orbit",
      health: 5,
      maxHealth: 5,
      mass: 1.5,
      drift: { x: 120, y: 90, h: 46, speed: 0.3 }
    },
    {
      id: "edge_watcher",
      x: 2160,
      y: 900,
      r: 18,
      h: 34,
      color: "#e5fffa",
      label: "edge watcher",
      behavior: "watcher",
      health: 3,
      maxHealth: 3,
      mass: 0.95,
      drift: { x: 64, y: 28, h: 34, speed: 0.6 }
    }
  ],

  exits: [
    { x: 260, y: 1120, r: 42, targetStageId: "arrival_shelf_fields", color: "#bbfff2" },
    { x: 2940, y: 1120, r: 46, targetStageId: "signal_plains", color: "#d8fff1" }
  ]
};
