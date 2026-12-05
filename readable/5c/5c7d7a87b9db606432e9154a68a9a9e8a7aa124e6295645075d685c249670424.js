export const bloomPocket = {
  "id": "bloom_pocket",
  "title": "Bloom Pocket",
  "subtitle": "A softer chamber where growth gathers in layered clusters.",
  "world": {
    "width": 1800,
    "height": 1400
  },
  "geometry": "circles",
  "palette": {
    "backgroundInner": "#173225",
    "backgroundOuter": "#09140f",
    "line": "rgb(180, 255, 210)",
    "exit": "#b8ffd8"
  },
  "playerSpawn": {
    "x": 1540,
    "y": 1120
  },
  "objective": {
    "text": "Enter the bloom pocket and absorb its clustered nutrients.",
    "hint": "The denser glow near the center marks the living concentration.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 1100,
      "y": 780,
      "r": 10,
      "energy": 1,
      "color": "#baffdc"
    },
    {
      "x": 980,
      "y": 700,
      "r": 10,
      "energy": 1,
      "color": "#ccffe6"
    },
    {
      "x": 900,
      "y": 840,
      "r": 10,
      "energy": 1,
      "color": "#d9ffec"
    },
    {
      "x": 820,
      "y": 720,
      "r": 10,
      "energy": 1,
      "color": "#c2ffe3"
    },
    {
      "x": 1020,
      "y": 900,
      "r": 10,
      "energy": 1,
      "color": "#e7fff5"
    }
  ],
  "relics": [],
  "entities": [
    {
      "id": "bloom_keeper",
      "x": 940,
      "y": 780,
      "r": 24,
      "h": 44,
      "color": "#b8ffd8",
      "label": "bloom keeper",
      "behavior": "orbit",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.4,
      "drift": {
        "x": 90,
        "y": 70,
        "h": 44,
        "speed": 0.36
      }
    },
    {
      "id": "petal_fragment",
      "x": 760,
      "y": 620,
      "r": 16,
      "h": 34,
      "color": "#d8ffee",
      "label": "petal fragment",
      "behavior": "watcher",
      "health": 2,
      "maxHealth": 2,
      "mass": 0.9,
      "drift": {
        "x": 48,
        "y": 28,
        "h": 34,
        "speed": 0.62
      }
    }
  ],
  "exits": [
    {
      "x": 1560,
      "y": 1140,
      "r": 40,
      "targetStageId": "hub_chamber",
      "color": "#b8ffd8"
    }
  ]
};
