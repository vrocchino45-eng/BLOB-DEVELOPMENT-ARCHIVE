export const ChargePocketRegistry = {
  playerSpawn: { x: 0, y: 14, z: 150 },

  chamberLength: 520,
  chamberWidth: 210,

  chargeNodes: [
    { id: "charge_01", x: 0, y: 14, z: 90, r: 12, color: 0xcff6ff },
    { id: "charge_02", x: -42, y: 14, z: 20, r: 12, color: 0xe8fbff },
    { id: "charge_03", x: 42, y: 14, z: -50, r: 12, color: 0xdaf8ff },
    { id: "charge_04", x: 0, y: 14, z: -120, r: 12, color: 0xf1fdff }
  ],

  nutrientNodes: [
    { id: "charge_nutrient_01", x: -44, y: 14, z: 58, r: 7, energy: 1, color: 0xbff1ff },
    { id: "charge_nutrient_02", x: 50, y: 14, z: -6, r: 7, energy: 1, color: 0xddf9ff }
  ],

  relicSeed: {
    id: "charge_filament",
    x: 0,
    y: 16,
    z: -176,
    r: 10,
    color: 0xf3fdff,
    title: "Charge Filament"
  },

  exitMarker: {
    x: 0,
    y: 10,
    z: -230,
    r: 22,
    color: 0xd9f6ff
  }
};
