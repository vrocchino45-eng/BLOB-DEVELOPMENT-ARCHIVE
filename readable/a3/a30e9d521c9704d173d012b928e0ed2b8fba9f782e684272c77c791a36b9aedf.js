export const workerTendrilRoute = {
  id: "worker_tendril_route",
  title: "Worker Tendril Route",
  subtitle: "Labor, service, and route assignment become spatial law.",
  world: { width: 3400, height: 1800 },
  geometry: "corridor",
  palette: {
    backgroundInner: "#22284a",
    backgroundOuter: "#0a0d18",
    line: "rgb(206, 220, 255)",
    exit: "#e4ecff"
  },
  playerSpawn: { x: 260, y: 920 },
  objective: {
    text: "Follow the tendril service route and read labor as movement structure.",
    hint: "Where the route narrows, the social meaning sharpens.",
    nutrientTarget: 4
  },

  nutrients: [
    { x: 760, y: 920, r: 8, energy: 1, color: "#d8e4ff" },
    { x: 1240, y: 840, r: 8, energy: 1, color: "#e8efff" },
    { x: 1780, y: 990, r: 8, energy: 1, color: "#cfdcff" },
    { x: 2360, y: 900, r: 8, energy: 1, color: "#f1f5ff" }
  ],

  relics: [
    {
      id: "worker_tendril_mark",
      x: 1540,
      y: 1080,
      r: 13,
      h: 26,
      color: "#edf2ff",
      title: "Tendril Mark",
      text: "In the mirrored route, movement is not neutral. It belongs to labor, duty, and transmission."
    }
  ],

  entities: [
    {
      id: "tendril_worker",
      x: 1420,
      y: 920,
      r: 20,
      h: 38,
      color: "#dfe7ff",
      label: "tendril worker",
      behavior: "watcher",
      health: 4,
      maxHealth: 4,
      mass: 1.1,
      drift: { x: 70, y: 20, h: 38, speed: 0.7 }
    },
    {
      id: "route_overseer",
      x: 2220,
      y: 920,
      r: 24,
      h: 44,
      color: "#cfd9ff",
      label: "route overseer",
      behavior: "orbit",
      health: 5,
      maxHealth: 5,
      mass: 1.5,
      drift: { x: 92, y: 54, h: 44, speed: 0.34 }
    }
  ],

  exits: [
    { x: 220, y: 920, r: 42, targetStageId: "b_strand_threshold", color: "#ffd8ff" },
    { x: 3140, y: 920, r: 46, targetStageId: "inorganic_ocean_strings", color: "#e4ecff" }
  ]
};