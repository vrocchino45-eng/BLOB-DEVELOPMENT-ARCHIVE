export const guideThreshold = {
  "id": "guide_threshold",
  "title": "Guide Threshold",
  "subtitle": "A narrowing current pulls awareness forward.",
  "world": {
    "width": 2600,
    "height": 1200
  },
  "geometry": "corridor",
  "palette": {
    "backgroundInner": "#14293a",
    "backgroundOuter": "#071019",
    "line": "rgb(150, 210, 255)",
    "exit": "#b7e6ff"
  },
  "playerSpawn": {
    "x": 180,
    "y": 620
  },
  "objective": {
    "text": "Cross the threshold and continue into the living chamber.",
    "hint": "Stay with the current and move toward the brighter chamber ahead.",
    "nutrientTarget": 3
  },
  "nutrients": [
    {
      "x": 760,
      "y": 600,
      "r": 8,
      "energy": 1,
      "color": "#97e5ff"
    },
    {
      "x": 1320,
      "y": 565,
      "r": 8,
      "energy": 1,
      "color": "#b7eeff"
    },
    {
      "x": 1840,
      "y": 585,
      "r": 8,
      "energy": 1,
      "color": "#d8f7ff"
    }
  ],
  "relics": [],
  "entities": [
    {
      "x": 1500,
      "y": 600,
      "r": 18,
      "h": 48,
      "color": "#9deaff",
      "label": "threshold watcher",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1,
      "drift": {
        "x": 50,
        "y": 26,
        "h": 48,
        "speed": 0.55
      }
    }
  ],
  "exits": [
    {
      "x": 2380,
      "y": 590,
      "r": 46,
      "targetStageId": "hub_chamber",
      "color": "#b7e6ff"
    }
  ]
};
