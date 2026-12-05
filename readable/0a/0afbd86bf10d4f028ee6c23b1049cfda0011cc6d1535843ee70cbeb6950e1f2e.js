export const OctaveSpineRegistry = {
  playerSpawn: { x: 0, y: 26, z: 220 },

  spineRadius: 560,

  octaveNodes: [
    { id: "octave_01", x: -210, y: 24, z: 100, r: 28, color: 0xf2e9ff },
    { id: "octave_02", x: -40, y: 42, z: -90, r: 30, color: 0xe9e2ff },
    { id: "octave_03", x: 180, y: 64, z: 40, r: 28, color: 0xfff3ff },
    { id: "octave_04", x: 30, y: 88, z: -230, r: 30, color: 0xf4efff }
  ],

  nutrientNodes: [
    { id: "octave_nutrient_01", x: -150, y: 24, z: 140, r: 8, color: 0xf6ecff },
    { id: "octave_nutrient_02", x: 100, y: 46, z: -20, r: 8, color: 0xefe7ff },
    { id: "octave_nutrient_03", x: 220, y: 68, z: 160, r: 8, color: 0xfff6ff }
  ],

  octaveRelic: {
    id: "octave_shard",
    x: 0,
    y: 104,
    z: -270,
    r: 12,
    color: 0xfff8ff,
    title: "Octave Shard"
  }
};