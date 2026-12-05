export const GraveyardRouteRegistry = {
  playerSpawn: { x: 0, y: 14, z: 180 },

  chamberLength: 760,
  chamberWidth: 260,

  memoryNodes: [
    { id: "grave_01", x: 0, y: 14, z: 110, r: 13, color: 0xded8ef },
    { id: "grave_02", x: -52, y: 14, z: 28, r: 13, color: 0xece8f8 },
    { id: "grave_03", x: 48, y: 14, z: -56, r: 13, color: 0xd7d0ea },
    { id: "grave_04", x: 0, y: 14, z: -150, r: 13, color: 0xf3f0fb }
  ],

  nutrientNodes: [
    { id: "grave_nutrient_01", x: -58, y: 14, z: 74, r: 7, energy: 1, color: 0xe1ddf4 },
    { id: "grave_nutrient_02", x: 52, y: 14, z: -4, r: 7, energy: 1, color: 0xf0ecfa },
    { id: "grave_nutrient_03", x: 0, y: 14, z: -118, r: 7, energy: 1, color: 0xd9d2ee }
  ],

  relicSeed: {
    id: "grave_fragment",
    x: 0,
    y: 16,
    z: -214,
    r: 10,
    color: 0xf1eefb,
    title: "Grave Fragment"
  },

  exitMarker: {
    x: 0,
    y: 10,
    z: -286,
    r: 24,
    color: 0xe7e2ff
  }
};