export const BloomPocketRegistry = {
  playerSpawn: { x: 0, y: 14, z: 150 },

  chamberLength: 510,
  chamberWidth: 235,

  bloomNodes: [
    { id: "bloom_01", x: 0, y: 14, z: 94, r: 12, color: 0xf4e6ff },
    { id: "bloom_02", x: -44, y: 14, z: 26, r: 12, color: 0xffeef9 },
    { id: "bloom_03", x: 46, y: 14, z: -40, r: 12, color: 0xf1d8ff },
    { id: "bloom_04", x: 0, y: 14, z: -114, r: 12, color: 0xfff3ff }
  ],

  nutrientNodes: [
    { id: "bloom_nutrient_01", x: -54, y: 14, z: 58, r: 7, energy: 1, color: 0xf7e6ff },
    { id: "bloom_nutrient_02", x: 50, y: 14, z: -10, r: 7, energy: 1, color: 0xfff0ff }
  ],

  relicSeed: {
    id: "bloom_spore",
    x: 0,
    y: 16,
    z: -172,
    r: 10,
    color: 0xfff4ff,
    title: "Bloom Spore"
  },

  exitMarker: {
    x: 0,
    y: 10,
    z: -228,
    r: 22,
    color: 0xf4e6ff
  }
};