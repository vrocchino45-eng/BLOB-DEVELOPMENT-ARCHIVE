export const TwinStrandConfluenceRegistry = {
  playerSpawn: { x: 0, y: 24, z: 220 },

  confluenceRadius: 560,

  confluenceNodes: [
    { id: "confluence_01", x: -190, y: 22, z: 90, r: 28, color: 0xf3eaff },
    { id: "confluence_02", x: 0, y: 24, z: -120, r: 30, color: 0xe8f2ff },
    { id: "confluence_03", x: 190, y: 22, z: 80, r: 28, color: 0xfff4ff }
  ],

  nutrientNodes: [
    { id: "confluence_nutrient_01", x: -140, y: 22, z: 130, r: 8, color: 0xf6ecff },
    { id: "confluence_nutrient_02", x: 110, y: 22, z: -24, r: 8, color: 0xecf4ff }
  ],

  confluenceRelic: {
    id: "strand_join",
    x: 0,
    y: 32,
    z: -240,
    r: 12,
    color: 0xfff8ff,
    title: "Strand Join"
  }
};