export const signalPlains = {
  "id": "signal_plains",
  "title": "Signal Plains",
  "subtitle": "Routes speak through tone, spacing, and directional emphasis.",
  "world": {
    "width": 3600,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#143540",
    "backgroundOuter": "#08141a",
    "line": "rgb(170, 232, 255)",
    "exit": "#b8ecff"
  },
  "playerSpawn": {
    "x": 320,
    "y": 1120
  },
  "objective": {
    "text": "Read the plains through signal and move toward the stronger route logic.",
    "hint": "The brighter chain of signals marks the intended continuation.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 760,
      "y": 1040,
      "r": 9,
      "energy": 1,
      "color": "#b8ecff"
    },
    {
      "x": 1180,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#b8ecff"
    },
    {
      "x": 1640,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#b8ecff"
    },
    {
      "x": 2120,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#b8ecff"
    },
    {
      "x": 2580,
      "y": 1080,
      "r": 9,
      "energy": 1,
      "color": "#b8ecff"
    }
  ],
  "relics": [
    {
      "id": "signal_node_fragment",
      "x": 1780,
      "y": 1120,
      "r": 12,
      "h": 26,
      "color": "#d8f9ff",
      "title": "Signal Node Fragment",
      "text": "Communication in the plains is not verbal first. It is patterned spacing, brightness, and route bias."
    }
  ],
  "entities": [
    {
      "id": "signal_bearer",
      "x": 1700,
      "y": 1120,
      "r": 24,
      "h": 42,
      "color": "#b8efff",
      "label": "signal bearer",
      "behavior": "watcher",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.2,
      "drift": {
        "x": 80,
        "y": 26,
        "h": 42,
        "speed": 0.72
      }
    },
    {
      "id": "tone_marker",
      "x": 2440,
      "y": 960,
      "r": 18,
      "h": 34,
      "color": "#ddfbff",
      "label": "tone marker",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 0.95,
      "drift": {
        "x": 60,
        "y": 22,
        "h": 34,
        "speed": 0.82
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 46,
      "targetStageId": "arrival_shelf_fields",
      "color": "#bbfff2"
    },
    {
      "x": 3160,
      "y": 1120,
      "r": 46,
      "targetStageId": "gathering_grounds",
      "color": "#b8ecff"
    }
  ]
};
