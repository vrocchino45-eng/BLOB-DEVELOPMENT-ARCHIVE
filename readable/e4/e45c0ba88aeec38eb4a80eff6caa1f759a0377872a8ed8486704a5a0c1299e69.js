export const InvertedShelfRegistry = {
  playerSpawn: { x: 0, y: 18, z: 200 },

  shelfRadius: 420,

  mirroredNodes: [
    { id: "invert_01", x: -140, y: 18, z: 70, r: 24, color: 0xf4eaff },
    { id: "invert_02", x: 0, y: 12, z: -90, r: 26, color: 0xece4ff },
    { id: "invert_03", x: 150, y: 22, z: 48, r: 24, color: 0xfff1ff }
  ],

  nutrientNodes: [
    { id: "invert_nutrient_01", x: -100, y: 18, z: 110, r: 8, color: 0xf7ecff },
    { id: "invert_nutrient_02", x: 92, y: 16, z: -12, r: 8, color: 0xf1e8ff }
  ],

  inversionRelic: {
    id: "inverted_scale",
    x: 0,
    y: 26,
    z: -180,
    r: 11,
    color: 0xfff4ff,
    title: "Inverted Scale"
  }
};
