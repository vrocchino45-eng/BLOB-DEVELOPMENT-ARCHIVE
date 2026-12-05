export const SiltBurrowsRegistry = {
  playerSpawn: { x: 0, y: 14, z: 170 },

  chamberLength: 720,
  chamberWidth: 240,

  pressureNodes: [
    { id: "silt_01", x: 0, y: 14, z: 100, r: 14, color: 0xe9d1a8 },
    { id: "silt_02", x: -56, y: 14, z: 20, r: 14, color: 0xf3e1bc },
    { id: "silt_03", x: 48, y: 14, z: -50, r: 14, color: 0xe4c98f },
    { id: "silt_04", x: 0, y: 14, z: -140, r: 14, color: 0xf8e7c7 }
  ],

  nutrientNodes: [
    { id: "silt_nutrient_01", x: -64, y: 14, z: 70, r: 7, energy: 1, color: 0xeed6a8 },
    { id: "silt_nutrient_02", x: 54, y: 14, z: -6, r: 7, energy: 1, color: 0xf5e6c8 },
    { id: "silt_nutrient_03", x: -18, y: 14, z: -110, r: 7, energy: 1, color: 0xe7c887 }
  ],

  relicSeed: {
    id: "pressure_fossil",
    x: 0,
    y: 16,
    z: -210,
    r: 10,
    color: 0xf4e6c8,
    title: "Pressure Fossil"
  },

  exitMarker: {
    x: 0,
    y: 10,
    z: -280,
    r: 24,
    color: 0xf2e4b8
  }
};