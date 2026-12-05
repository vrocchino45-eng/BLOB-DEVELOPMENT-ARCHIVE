export const FilamentNestRegistry = {
  playerSpawn: { x: 0, y: 20, z: 220 },

  nestRadius: 520,

  filamentNodes: [
    { id: "filament_01", x: -190, y: 24, z: 90, r: 26, color: 0xe3fbff },
    { id: "filament_02", x: -30, y: 38, z: -80, r: 28, color: 0xf0feff },
    { id: "filament_03", x: 170, y: 54, z: 40, r: 26, color: 0xe8fff7 },
    { id: "filament_04", x: 40, y: 68, z: -210, r: 28, color: 0xf6ffff }
  ],

  nutrientNodes: [
    { id: "nest_nutrient_01", x: -140, y: 20, z: 130, r: 8, color: 0xdff8ff },
    { id: "nest_nutrient_02", x: 96, y: 36, z: -10, r: 8, color: 0xeefffa },
    { id: "nest_nutrient_03", x: 210, y: 54, z: 144, r: 8, color: 0xf7ffff }
  ],

  nestRelic: {
    id: "filament_core",
    x: 0,
    y: 86,
    z: -250,
    r: 12,
    color: 0xf5ffff,
    title: "Filament Core"
  }
};
