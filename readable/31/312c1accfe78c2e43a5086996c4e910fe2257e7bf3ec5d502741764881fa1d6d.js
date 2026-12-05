export const arrivalShelfFields = {
  "id": "arrival_shelf_fields",
  "title": "Arrival Shelf Fields",
  "subtitle": "The first shelf opens outward into ecological readability.",
  "world": {
    "width": 3400,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#163a34",
    "backgroundOuter": "#091917",
    "line": "rgb(168, 255, 232)",
    "exit": "#bbfff2"
  },
  "playerSpawn": {
    "x": 340,
    "y": 1120
  },
  "objective": {
    "text": "Enter the shelf fields and learn the first open ecology rhythm.",
    "hint": "Move toward the broad center where relation becomes more readable.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 860,
      "y": 1040,
      "r": 9,
      "energy": 1,
      "color": "#bbfff2"
    },
    {
      "x": 1220,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#bbfff2"
    },
    {
      "x": 1560,
      "y": 1160,
      "r": 9,
      "energy": 1,
      "color": "#bbfff2"
    },
    {
      "x": 1940,
      "y": 960,
      "r": 9,
      "energy": 1,
      "color": "#bbfff2"
    },
    {
      "x": 2280,
      "y": 1220,
      "r": 9,
      "energy": 1,
      "color": "#bbfff2"
    }
  ],
  "relics": [
    {
      "id": "arrival_shelf_marker",
      "x": 1540,
      "y": 1060,
      "r": 13,
      "h": 26,
      "color": "#d6fff8",
      "title": "Shelf Marker",
      "text": "Fields organize distance differently than chambers. Relation stretches instead of enclosing."
    }
  ],
  "entities": [
    {
      "id": "shelf_orbiter",
      "x": 1520,
      "y": 1100,
      "r": 28,
      "h": 48,
      "color": "#acfff0",
      "label": "shelf orbiter",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.6,
      "drift": {
        "x": 130,
        "y": 100,
        "h": 48,
        "speed": 0.3
      }
    },
    {
      "id": "shelf_watcher",
      "x": 2260,
      "y": 920,
      "r": 18,
      "h": 36,
      "color": "#d8fff9",
      "label": "shelf watcher",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1,
      "drift": {
        "x": 72,
        "y": 40,
        "h": 36,
        "speed": 0.58
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 46,
      "targetStageId": "aperture_fields",
      "color": "#f0d8ff"
    },
    {
      "x": 2960,
      "y": 1120,
      "r": 46,
      "targetStageId": "signal_plains",
      "color": "#bbfff2"
    }
  ]
};
