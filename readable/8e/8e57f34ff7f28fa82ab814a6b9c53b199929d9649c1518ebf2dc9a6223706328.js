export const shadowHostBasin = {
  id: "shadow_host_basin",
  title: "Shadow Host Basin",
  subtitle: "Mirrored authority gathers in a basin of host pressure and controlled relation.",
  world: { width: 3600, height: 2200 },
  geometry: "hub",
  palette: {
    backgroundInner: "#261f34",
    backgroundOuter: "#0e0a16",
    line: "rgb(232, 206, 255)",
    exit: "#f1ddff"
  },
  playerSpawn: { x: 360, y: 1120 },
  objective: {
    text: "Enter the shadow basin and read mirrored authority as a living field condition.",
    hint: "The center is not only dangerous. It is interpretive pressure made spatial.",
    nutrientTarget: 5
  },

  nutrients: [
    { x: 860, y: 1060, r: 9, energy: 1, color: "#e8d4ff" },
    { x: 1260, y: 960, r: 9, energy: 1, color: "#f3e7ff" },
    { x: 1720, y: 1180, r: 9, energy: 1, color: "#ddc2ff" },
    { x: 2200, y: 940, r: 9, energy: 1, color: "#f8f0ff" },
    { x: 2700, y: 1120, r: 9, energy: 1, color: "#e4ccff" }
  ],

  relics: [
    {
      id: "shadow_host_mark",
      x: 1820,
      y: 1100,
      r: 14,
      h: 28,
      color: "#f3eaff",
      title: "Shadow Host Mark",
      text: "Authority on the mirrored side is not only command. It is pressure, permission, and worldview stabilized into structure."
    }
  ],

  entities: [
    {
      id: "shadow_host",
      x: 1760,
      y: 1060,
      r: 30,
      h: 48,
      color: "#edd9ff",
      label: "shadow host",
      behavior: "orbit",
      health: 6,
      maxHealth: 6,
      mass: 1.8,
      drift: { x: 128, y: 96, h: 48, speed: 0.26 }
    },
    {
      id: "host_witness",
      x: 2480,
      y: 920,
      r: 18,
      h: 34,
      color: "#f8efff",
      label: "host witness",
      behavior: "watcher",
      health: 3,
      maxHealth: 3,
      mass: 0.95,
      drift: { x: 68, y: 28, h: 34, speed: 0.58 }
    }
  ],

  exits: [
    { x: 260, y: 1120, r: 42, targetStageId: "inorganic_ocean_strings", color: "#d7e4ff" },
    { x: 3340, y: 1120, r: 46, targetStageId: "seed_exchange_chamber", color: "#f1ddff" }
  ]
};