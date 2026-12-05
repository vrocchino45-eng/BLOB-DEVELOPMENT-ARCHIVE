export const SeedExchangeChamberRegistry = {
  playerSpawn: { x: 0, y: 20, z: 190 },

  chamberLength: 520,
  chamberWidth: 220,

  exchangeNodes: [
    { id: "exchange_01", x: -60, y: 20, z: 70, r: 22, color: 0xf2e8ff },
    { id: "exchange_02", x: 60, y: 20, z: 70, r: 22, color: 0xe8f0ff },
    { id: "exchange_03", x: 0, y: 24, z: -90, r: 24, color: 0xfff3ff }
  ],

  nutrientNodes: [
    { id: "exchange_nutrient_01", x: -70, y: 18, z: 120, r: 8, color: 0xf6ecff },
    { id: "exchange_nutrient_02", x: 76, y: 18, z: 116, r: 8, color: 0xecf3ff }
  ],

  exchangeRelic: {
    id: "paired_seed",
    x: 0,
    y: 28,
    z: -180,
    r: 12,
    color: 0xfff7ff,
    title: "Paired Seed"
  }
};
