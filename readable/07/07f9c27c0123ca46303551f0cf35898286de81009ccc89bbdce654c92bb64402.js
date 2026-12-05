export const octaveLattice = {
  id: "octave_lattice",
  title: "Octave Lattice",
  subtitle: "Recurrence becomes inhabitable architecture.",
  world: { width: 3600, height: 1800 },
  geometry: "corridor",
  palette: {
    backgroundInner: "#30254a",
    backgroundOuter: "#110b1b",
    line: "rgb(240, 222, 255)",
    exit: "#f6eaff"
  },
  playerSpawn: { x: 260, y: 920 },
  objective: {
    text: "Traverse recurrence as built law rather than metaphor.",
    hint: "Repeated forms should feel similar, but not identical in meaning.",
    nutrientTarget: 4
  },

  nutrients: [
    { x: 820, y: 920, r: 8, energy: 1, color: "#f2dcff" },
    { x: 1360, y: 820, r: 8, energy: 1, color: "#f8ebff" },
    { x: 2060, y: 1020, r: 8, energy: 1, color: "#ebcfff" },
    { x: 2820, y: 900, r: 8, energy: 1, color: "#fff0ff" }
  ],

  relics: [
    {
      id: "octave_lattice_node",
      x: 1760,
      y: 900,
      r: 13,
      h: 26,
      color: "#f7ecff",
      title: "Lattice Node",
      text: "Recurrence does not only repeat structure. It shifts consequence by position, scale, and relation."
    }
  ],

  entities: [
    {
      id: "lattice_keeper",
      x: 1540,
      y: 920,
      r: 20,
      h: 38,
      color: "#efd8ff",
      label: "lattice keeper",
      behavior: "watcher",
      health: 4,
      maxHealth: 4,
      mass: 1.1,
      drift: { x: 72, y: 18, h: 38, speed: 0.72 }
    },
    {
      id: "octave_witness",
      x: 2360,
      y: 920,
      r: 24,
      h: 44,
      color: "#f4e8ff",
      label: "octave witness",
      behavior: "orbit",
      health: 5,
      maxHealth: 5,
      mass: 1.45,
      drift: { x: 96, y: 58, h: 44, speed: 0.3 }
    }
  ],

  exits: [
    { x: 220, y: 920, r: 42, targetStageId: "twin_strand_confluence", color: "#f0f4ff" },
    { x: 3340, y: 920, r: 46, targetStageId: "final_integration_route", color: "#f6eaff" }
  ]
};