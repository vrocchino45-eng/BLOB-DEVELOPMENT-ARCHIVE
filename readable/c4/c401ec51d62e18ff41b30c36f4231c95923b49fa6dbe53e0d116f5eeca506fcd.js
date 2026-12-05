export const ShellPocketRegistry = {
  playerSpawn: { x: 0, y: 14, z: 150 },

  chamberLength: 500,
  chamberWidth: 230,

  shellNodes: [
    { id: "shell_01", x: 0, y: 14, z: 92, r: 12, color: 0xeaffd8 },
    { id: "shell_02", x: -46, y: 14, z: 24, r: 12, color: 0xf4ffe8 },
    { id: "shell_03", x: 46, y: 14, z: -42, r: 12, color: 0xddf7c8 },
    { id: "shell_04", x: 0, y: 14, z: -112, r: 12, color: 0xf6fff0 }
  ],

  nutrientNodes: [
    { id: "shell_nutrient_01", x: -52, y: 14, z: 56, r: 7, energy: 1, color: 0xe5ffd6 },
    { id: "shell_nutrient_02", x: 48, y: 14, z: -8, r: 7, energy: 1, color: 0xf2ffe9 }
  ],

  relicSeed: {
    id: "shell_membrane",
    x: 0,
    y: 16,
    z: -168,
    r: 10,
    color: 0xf4fff0,
    title: "Shell Membrane"
  },

  exitMarker: {
    x: 0,
    y: 10,
    z: -224,
    r: 22,
    color: 0xeaffd8
  }
};