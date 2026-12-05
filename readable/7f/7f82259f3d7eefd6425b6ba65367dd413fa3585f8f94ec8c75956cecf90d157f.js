export const apertureFields = {
  "id": "aperture_fields",
  "title": "Aperture Fields",
  "subtitle": "The chamber logic opens into a wider living ecology.",
  "world": {
    "width": 3200,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#163433",
    "backgroundOuter": "#081716",
    "line": "rgb(170, 255, 236)",
    "exit": "#b8fff0"
  },
  "playerSpawn": {
    "x": 340,
    "y": 1120
  },
  "objective": {
    "text": "Enter the first field and witness the world opening beyond the chamber band.",
    "hint": "Move into the broader center and read how space has changed.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 820,
      "y": 1080,
      "r": 9,
      "energy": 1,
      "color": "#a7fff0"
    },
    {
      "x": 1180,
      "y": 940,
      "r": 9,
      "energy": 1,
      "color": "#b8fff0"
    },
    {
      "x": 1560,
      "y": 1260,
      "r": 9,
      "energy": 1,
      "color": "#d4fff8"
    },
    {
      "x": 1980,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#c8fff4"
    },
    {
      "x": 2380,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#e6fffb"
    }
  ],
  "relics": [
    {
      "id": "aperture_field_seed",
      "x": 1620,
      "y": 1100,
      "r": 13,
      "h": 26,
      "color": "#d8fff9",
      "title": "Field Seed",
      "text": "Beyond the chamber band, relation becomes ecology instead of enclosure."
    }
  ],
  "entities": [
    {
      "id": "field_orbiter",
      "x": 1620,
      "y": 1100,
      "r": 30,
      "h": 52,
      "color": "#a9fff0",
      "label": "field orbiter",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.7,
      "drift": {
        "x": 140,
        "y": 110,
        "h": 52,
        "speed": 0.34
      }
    },
    {
      "id": "ledge_watcher",
      "x": 2140,
      "y": 860,
      "r": 18,
      "h": 38,
      "color": "#d2fff8",
      "label": "ledge watcher",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1,
      "drift": {
        "x": 70,
        "y": 36,
        "h": 38,
        "speed": 0.62
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 44,
      "targetStageId": "comb_threshold",
      "color": "#f0d8ff"
    },
    {
      "x": 2960,
      "y": 1120,
      "r": 46,
      "targetStageId": "arrival_shelf_fields",
      "color": "#bbfff2"
    }
  ]
};
