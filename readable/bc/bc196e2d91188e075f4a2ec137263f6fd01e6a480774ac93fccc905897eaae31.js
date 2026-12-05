export const surfaceWake = {
  "id": "surface_wake",
  "title": "Surface Wake",
  "subtitle": "Fragile awakening in a sacred enclosure.",
  "world": {
    "width": 2200,
    "height": 1200
  },
  "geometry": "circles",
  "palette": {
    "backgroundInner": "#143245",
    "backgroundOuter": "#06131d",
    "line": "rgb(170, 220, 255)",
    "exit": "#8ed7ff"
  },
  "playerSpawn": {
    "x": 220,
    "y": 620
  },
  "objective": {
    "text": "Wake and orient. Absorb nutrients and move toward the threshold.",
    "hint": "Follow the drifting sparks to the brighter opening.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 420,
      "y": 655,
      "r": 9,
      "energy": 1,
      "color": "#8be1ff"
    },
    {
      "x": 650,
      "y": 605,
      "r": 9,
      "energy": 1,
      "color": "#9fe7ff"
    },
    {
      "x": 930,
      "y": 575,
      "r": 9,
      "energy": 1,
      "color": "#b8f0ff"
    },
    {
      "x": 1230,
      "y": 560,
      "r": 9,
      "energy": 1,
      "color": "#d6f7ff"
    }
  ],
  "relics": [],
  "entities": [],
  "exits": [
    {
      "x": 1980,
      "y": 600,
      "r": 42,
      "targetStageId": "guide_threshold",
      "color": "#8ed7ff"
    }
  ]
};
