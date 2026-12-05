export const combThreshold = {
  "id": "comb_threshold",
  "title": "Comb Threshold",
  "subtitle": "A ceremonial lattice compresses many readings into one passage.",
  "world": {
    "width": 2600,
    "height": 1200
  },
  "geometry": "corridor",
  "palette": {
    "backgroundInner": "#241a33",
    "backgroundOuter": "#0e0a16",
    "line": "rgb(226, 198, 255)",
    "exit": "#f0d8ff"
  },
  "playerSpawn": {
    "x": 220,
    "y": 620
  },
  "objective": {
    "text": "Cross the ceremonial threshold and prepare for first field emergence.",
    "hint": "Follow the denser pulse through the center of the comb.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 720,
      "y": 620,
      "r": 8,
      "energy": 1,
      "color": "#f0d8ff"
    },
    {
      "x": 1120,
      "y": 560,
      "r": 8,
      "energy": 1,
      "color": "#ebc8ff"
    },
    {
      "x": 1520,
      "y": 690,
      "r": 8,
      "energy": 1,
      "color": "#e4b8ff"
    },
    {
      "x": 1920,
      "y": 620,
      "r": 8,
      "energy": 1,
      "color": "#f4e6ff"
    }
  ],
  "relics": [
    {
      "id": "comb_memory_tooth",
      "x": 1320,
      "y": 620,
      "r": 12,
      "h": 24,
      "color": "#ffe1ff",
      "title": "Comb Memory Tooth",
      "text": "Thresholds do not only separate regions. They compress and filter what may continue."
    }
  ],
  "entities": [
    {
      "id": "threshold_knot",
      "x": 1320,
      "y": 620,
      "r": 20,
      "h": 40,
      "color": "#efd6ff",
      "label": "threshold knot",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1.1,
      "drift": {
        "x": 60,
        "y": 18,
        "h": 40,
        "speed": 0.78
      }
    }
  ],
  "exits": [
    {
      "x": 180,
      "y": 620,
      "r": 40,
      "targetStageId": "graveyard_chamber",
      "color": "#d8e2ff"
    },
    {
      "x": 2380,
      "y": 620,
      "r": 48,
      "targetStageId": "aperture_fields",
      "color": "#f0d8ff"
    }
  ]
};
