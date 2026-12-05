export const OctaveLatticeRegistry = {
  playerSpawn: { x: 0, y: 28, z: 220 },

  latticeRadius: 580,

  latticeNodes: [
    { id: "lattice_01", x: -220, y: 26, z: 100, r: 28, color: 0xf4edff },
    { id: "lattice_02", x: -40, y: 46, z: -100, r: 30, color: 0xeee7ff },
    { id: "lattice_03", x: 180, y: 70, z: 44, r: 28, color: 0xfff5ff },
    { id: "lattice_04", x: 40, y: 96, z: -240, r: 30, color: 0xf7f1ff }
  ],

  nutrientNodes: [
    { id: "lattice_nutrient_01", x: -150, y: 26, z: 140, r: 8, color: 0xf8eeff },
    { id: "lattice_nutrient_02", x: 100, y: 50, z: -18, r: 8, color: 0xf2eaff }
  ],

  latticeRelic: {
    id: "lattice_key",
    x: 0,
    y: 112,
    z: -280,
    r: 12,
    color: 0xfff9ff,
    title: "Lattice Key"
  }
};
