export const hubChamber = {
  "id": "hub_chamber",
  "title": "Hub Chamber",
  "subtitle": "The first living nexus gathers motion, memory, and choice.",
  "world": {
    "width": 2600,
    "height": 1800
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#102a29",
    "backgroundOuter": "#071312",
    "line": "rgb(140, 255, 224)",
    "exit": "#9effdc"
  },
  "playerSpawn": {
    "x": 340,
    "y": 900
  },
  "objective": {
    "text": "Enter the nexus. Observe the chamber and read the branching world.",
    "hint": "The bloom route softens to the left. The charge route sharpens to the right.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 760,
      "y": 900,
      "r": 9,
      "energy": 1,
      "color": "#8ff6d8"
    },
    {
      "x": 980,
      "y": 800,
      "r": 9,
      "energy": 1,
      "color": "#a5ffe3"
    },
    {
      "x": 1180,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#bbffe9"
    },
    {
      "x": 1380,
      "y": 790,
      "r": 9,
      "energy": 1,
      "color": "#c8ffee"
    }
  ],
  "relics": [
    {
      "id": "hub_nexus_shard",
      "x": 1320,
      "y": 900,
      "r": 12,
      "h": 26,
      "color": "#ffe3a8",
      "title": "Nexus Shard",
      "text": "The nexus does not only connect routes. It stores prior readings."
    }
  ],
  "entities": [
    {
      "id": "hub_organism",
      "x": 1320,
      "y": 900,
      "r": 32,
      "h": 58,
      "color": "#8fffe0",
      "label": "hub organism",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.8,
      "drift": {
        "x": 120,
        "y": 86,
        "h": 58,
        "speed": 0.42
      }
    }
  ],
  "exits": [
    {
      "x": 280,
      "y": 900,
      "r": 44,
      "targetStageId": "guide_threshold",
      "color": "#9effdc"
    },
    {
      "x": 620,
      "y": 430,
      "r": 40,
      "targetStageId": "bloom_pocket",
      "color": "#a8ffcf"
    },
    {
      "x": 2120,
      "y": 520,
      "r": 40,
      "targetStageId": "charge_pocket",
      "color": "#9defff"
    },
    {
      "x": 1320,
      "y": 1420,
      "r": 42,
      "targetStageId": "graveyard_chamber",
      "color": "#d8e2ff",
      "lockedBy": "both_branches_complete"
    }
  ]
};
