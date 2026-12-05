export const MembraneRidgesRegistry = {
  playerSpawn: { x: 0, y: 22, z: 220 },

  ridgeRadius: 500,

  ridgeNodes: [
    { id: "ridge_01", x: -170, y: 24, z: 90, r: 26, color: 0xe6f7ff },
    { id: "ridge_02", x: -20, y: 42, z: -90, r: 28, color: 0xf0fcff },
    { id: "ridge_03", x: 180, y: 58, z: 50, r: 26, color: 0xe9fff8 }
  ],

  nutrientNodes: [
    { id: "ridge_nutrient_01", x: -130, y: 22, z: 130, r: 8, color: 0xdcf6ff },
    { id: "ridge_nutrient_02", x: 96, y: 36, z: -8, r: 8, color: 0xeefff8 },
    { id: "ridge_nutrient_03", x: 210, y: 52, z: 148, r: 8, color: 0xf6fdff }
  ],

  edgeRelic: {
    id: "membrane_shard",
    x: 0,
    y: 72,
    z: -220,
    r: 12,
    color: 0xf4feff,
    title: "Membrane Shard"
  }
};
