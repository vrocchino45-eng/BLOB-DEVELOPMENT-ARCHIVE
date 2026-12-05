export const bStrandThreshold = {
  "id": "b_strand_threshold",
  "title": "B-Strand Threshold",
  "subtitle": "Formal mirrored entry under ritualized pressure.",
  "world": {
    "width": 2800,
    "height": 1200
  },
  "geometry": "corridor",
  "palette": {
    "backgroundInner": "#2f1736",
    "backgroundOuter": "#120818",
    "line": "rgb(240, 180, 255)",
    "exit": "#ffd8ff"
  },
  "playerSpawn": {
    "x": 240,
    "y": 620
  },
  "objective": {
    "text": "Cross the mirrored threshold and enter the counterpart strand.",
    "hint": "The passage is ceremonial. Continue even when its logic feels wrong.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 760,
      "y": 620,
      "r": 9,
      "energy": 1,
      "color": "#ffd8ff"
    },
    {
      "x": 1200,
      "y": 560,
      "r": 9,
      "energy": 1,
      "color": "#ffd8ff"
    },
    {
      "x": 1680,
      "y": 690,
      "r": 9,
      "energy": 1,
      "color": "#ffd8ff"
    },
    {
      "x": 2140,
      "y": 620,
      "r": 9,
      "energy": 1,
      "color": "#ffd8ff"
    }
  ],
  "relics": [
    {
      "id": "b_strand_gate_shard",
      "x": 1380,
      "y": 620,
      "r": 12,
      "h": 24,
      "color": "#ffd8ff",
      "title": "B-Strand Gate Shard",
      "text": "Thresholds do not only sort regions. They sort ways of reading reality."
    }
  ],
  "entities": [
    {
      "id": "signal_bearer",
      "x": 1440,
      "y": 620,
      "r": 20,
      "h": 38,
      "color": "#f3d3ff",
      "label": "threshold ferrier",
      "behavior": "watcher",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.2,
      "drift": {
        "x": 70,
        "y": 18,
        "h": 38,
        "speed": 0.78
      }
    }
  ],
  "exits": [
    {
      "x": 200,
      "y": 620,
      "r": 46,
      "targetStageId": "inverted_shelf",
      "color": "#f0ccff"
    },
    {
      "x": 2560,
      "y": 620,
      "r": 46,
      "targetStageId": "inorganic_ocean_strings",
      "color": "#ffd8ff"
    }
  ]
};
