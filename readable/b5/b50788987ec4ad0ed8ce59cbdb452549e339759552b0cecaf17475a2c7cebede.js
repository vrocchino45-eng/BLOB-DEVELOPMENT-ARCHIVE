export const shellPocket = {
  id: "shell_pocket",
  title: "Shell Pocket",
  subtitle: "A protected inner chamber where shelter and pressure meet.",
  world: { width: 2400, height: 1600 },
  geometry: "hub",
  palette: {
    backgroundInner: "#2a2f24",
    backgroundOuter: "#10140d",
    line: "rgb(218, 240, 190)",
    exit: "#ebffd0"
  },
  playerSpawn: { x: 320, y: 820 },
  objective: {
    text: "Enter the shell pocket and read containment as a living condition.",
    hint: "The pocket shelters, but it also narrows what kinds of movement feel possible.",
    nutrientTarget: 4
  },

  nutrients: [
    { x: 760, y: 820, r: 9, energy: 1, color: "#dff1b2" },
    { x: 1080, y: 700, r: 9, energy: 1, color: "#edf9d0" },
    { x: 1420, y: 900, r: 9, energy: 1, color: "#d4e89b" },
    { x: 1760, y: 780, r: 9, energy: 1, color: "#f4ffe1" }
  ],

  relics: [
    {
      id: "shell_pocket_shard",
      x: 1240,
      y: 820,
      r: 12,
      h: 24,
      color: "#f2ffdc",
      title: "Shell Pocket Shard",
      text: "Shelter is not only safety. It is a local law that shapes appetite, route, and interpretation."
    }
  ],

  entities: [
    {
      id: "shell_witness",
      x: 1160,
      y: 820,
      r: 20,
      h: 36,
      color: "#e5f7c7",
      label: "shell witness",
      behavior: "watcher",
      health: 4,
      maxHealth: 4,
      mass: 1.05,
      drift: { x: 62, y: 26, h: 36, speed: 0.56 }
    },
    {
      id: "pocket_keeper",
      x: 1680,
      y: 820,
      r: 24,
      h: 42,
      color: "#d8efaa",
      label: "pocket keeper",
      behavior: "orbit",
      health: 5,
      maxHealth: 5,
      mass: 1.35,
      drift: { x: 82, y: 58, h: 42, speed: 0.34 }
    }
  ],

  exits: [
    { x: 260, y: 820, r: 40, targetStageId: "hub_chamber", color: "#9effdc" },
    { x: 2140, y: 820, r: 46, targetStageId: "comb_threshold", color: "#ebffd0" }
  ]
};