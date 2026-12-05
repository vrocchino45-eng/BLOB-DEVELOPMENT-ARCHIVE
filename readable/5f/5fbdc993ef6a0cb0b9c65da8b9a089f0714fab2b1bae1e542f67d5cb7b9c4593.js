export const TutorialSurfaceRegistry = {
  playerSpawn: { x: 0, y: 14, z: 0 },

  nutrients: [
    {
      id: "tutorial_nutrient_01",
      x: 48,
      y: 14,
      z: -18,
      r: 7,
      energy: 1,
      color: 0xbaf2ff
    }
  ],

  guideApproachRadius: 72,

  thresholdTease: {
    x: 180,
    y: 0,
    z: -120,
    r: 22,
    color: 0xe7ddff,
    label: "distant threshold"
  },

  tutorialObjective: {
    id: "meet_the_guide",
    title: "First Contact",
    steps: [
      "Move",
      "Absorb the nutrient",
      "Approach the Guide"
    ]
  }
};
