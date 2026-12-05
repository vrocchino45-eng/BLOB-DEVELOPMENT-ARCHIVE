export const VascularRouteRegistry = {
  playerSpawn: { x: 0, y: 14, z: 180 },

  corridorLength: 760,
  corridorWidth: 220,

  resonanceNodes: [
    { id: "pulse_01", x: 0, y: 14, z: 110, r: 12, color: 0xbceeff },
    { id: "pulse_02", x: -42, y: 14, z: 30, r: 12, color: 0xd8f7ff },
    { id: "pulse_03", x: 42, y: 14, z: -60, r: 12, color: 0xeafcff },
    { id: "pulse_04", x: 0, y: 14, z: -150, r: 12, color: 0xc9f2ff }
  ],

  nutrientNodes: [
    { id: "vascular_nutrient_01", x: -50, y: 14, z: 70, r: 7, energy: 1, color: 0xafefff },
    { id: "vascular_nutrient_02", x: 56, y: 14, z: -18, r: 7, energy: 1, color: 0xcff7ff },
    { id: "vascular_nutrient_03", x: 0, y: 14, z: -118, r: 7, energy: 1, color: 0xe9feff }
  ],

  relicSeed: {
    id: "embedded_pulse_shard",
    x: 0,
    y: 16,
    z: -210,
    r: 10,
    color: 0xe6fbff,
    title: "Embedded Pulse Shard"
  },

  exitMarker: {
    x: 0,
    y: 10,
    z: -280,
    r: 24,
    color: 0xb8eeff
  }
};