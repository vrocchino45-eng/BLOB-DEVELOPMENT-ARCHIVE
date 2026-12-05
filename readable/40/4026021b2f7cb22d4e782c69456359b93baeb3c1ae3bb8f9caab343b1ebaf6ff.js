export const invertedShelf = {
  "id": "inverted_shelf",
  "title": "Inverted Shelf",
  "subtitle": "A mirrored onboarding where familiarity and wrongness coexist.",
  "world": {
    "width": 3400,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#2b1f34",
    "backgroundOuter": "#110917",
    "line": "rgb(232, 182, 255)",
    "exit": "#f0ccff"
  },
  "playerSpawn": {
    "x": 340,
    "y": 1120
  },
  "objective": {
    "text": "Survive mirrored onboarding and learn that previous certainty no longer holds.",
    "hint": "The shelf still opens outward, but its logic now resists your first-reading habits.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 820,
      "y": 1100,
      "r": 9,
      "energy": 1,
      "color": "#f0ccff"
    },
    {
      "x": 1260,
      "y": 960,
      "r": 9,
      "energy": 1,
      "color": "#f0ccff"
    },
    {
      "x": 1680,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#f0ccff"
    },
    {
      "x": 2160,
      "y": 1020,
      "r": 9,
      "energy": 1,
      "color": "#f0ccff"
    }
  ],
  "relics": [
    {
      "id": "inverted_shelf_token",
      "x": 1540,
      "y": 1080,
      "r": 13,
      "h": 24,
      "color": "#ffdfff",
      "title": "Inverted Shelf Token",
      "text": "Mirroring is not simple reversal. It preserves form while changing what form means."
    }
  ],
  "entities": [
    {
      "id": "shelf_watcher",
      "x": 1500,
      "y": 1100,
      "r": 24,
      "h": 40,
      "color": "#f0d3ff",
      "label": "inverted watcher",
      "behavior": "watcher",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.1,
      "drift": {
        "x": 90,
        "y": 32,
        "h": 40,
        "speed": 0.66
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 46,
      "targetStageId": "helix_vista",
      "color": "#e1f0ff"
    },
    {
      "x": 2980,
      "y": 1120,
      "r": 46,
      "targetStageId": "b_strand_threshold",
      "color": "#f0ccff"
    }
  ]
};
