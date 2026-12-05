export const chargePocket = {
  "id": "charge_pocket",
  "title": "Charge Pocket",
  "subtitle": "A sharper chamber where current gathers into tense lines.",
  "world": {
    "width": 1900,
    "height": 1400
  },
  "geometry": "corridor",
  "palette": {
    "backgroundInner": "#112434",
    "backgroundOuter": "#071019",
    "line": "rgb(150, 230, 255)",
    "exit": "#a6ecff"
  },
  "playerSpawn": {
    "x": 320,
    "y": 1080
  },
  "objective": {
    "text": "Cross the charged route and absorb the brighter current.",
    "hint": "The most energized path runs through the sharper blue sparks.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 620,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#a7ecff"
    },
    {
      "x": 860,
      "y": 880,
      "r": 9,
      "energy": 1,
      "color": "#b8f2ff"
    },
    {
      "x": 1120,
      "y": 760,
      "r": 9,
      "energy": 1,
      "color": "#c8f6ff"
    },
    {
      "x": 1360,
      "y": 650,
      "r": 9,
      "energy": 1,
      "color": "#ddfbff"
    },
    {
      "x": 1540,
      "y": 560,
      "r": 10,
      "energy": 1,
      "color": "#e8fdff"
    }
  ],
  "relics": [],
  "entities": [
    {
      "id": "charge_node",
      "x": 1180,
      "y": 760,
      "r": 22,
      "h": 42,
      "color": "#9fe7ff",
      "label": "charge node",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1,
      "drift": {
        "x": 66,
        "y": 22,
        "h": 42,
        "speed": 0.85
      }
    },
    {
      "id": "current_shard",
      "x": 1460,
      "y": 640,
      "r": 16,
      "h": 34,
      "color": "#d4f9ff",
      "label": "current shard",
      "behavior": "watcher",
      "health": 2,
      "maxHealth": 2,
      "mass": 0.8,
      "drift": {
        "x": 36,
        "y": 18,
        "h": 34,
        "speed": 1.05
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1100,
      "r": 40,
      "targetStageId": "hub_chamber",
      "color": "#a6ecff"
    }
  ]
};
