export const seedExchangeChamber = {
  "id": "seed_exchange_chamber",
  "title": "Seed Exchange Chamber",
  "subtitle": "Transmission across strands changes futures, forms, and philosophical inheritance.",
  "world": {
    "width": 3000,
    "height": 1800
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#2a2436",
    "backgroundOuter": "#110d18",
    "line": "rgb(255, 214, 170)",
    "exit": "#ffe4b8"
  },
  "playerSpawn": {
    "x": 320,
    "y": 920
  },
  "objective": {
    "text": "Witness the exchange chamber and learn that strands transmit futures between them.",
    "hint": "The center holds the exchange logic. Move inward and read the crossing.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 820,
      "y": 900,
      "r": 9,
      "energy": 1,
      "color": "#ffe4b8"
    },
    {
      "x": 1180,
      "y": 760,
      "r": 9,
      "energy": 1,
      "color": "#ffe4b8"
    },
    {
      "x": 1560,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#ffe4b8"
    },
    {
      "x": 2020,
      "y": 860,
      "r": 9,
      "energy": 1,
      "color": "#ffe4b8"
    }
  ],
  "relics": [
    {
      "id": "exchange_seed_fragment",
      "x": 1500,
      "y": 880,
      "r": 14,
      "h": 28,
      "color": "#ffe7c8",
      "title": "Exchange Seed Fragment",
      "text": "Cross-strand transmission is not symbolic. It is biological, philosophical, and historical."
    }
  ],
  "entities": [
    {
      "id": "gathering_elder",
      "x": 1500,
      "y": 880,
      "r": 28,
      "h": 46,
      "color": "#ffe1ba",
      "label": "exchange keeper",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.7,
      "drift": {
        "x": 120,
        "y": 80,
        "h": 46,
        "speed": 0.24
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 920,
      "r": 46,
      "targetStageId": "inorganic_ocean_strings",
      "color": "#d7e4ff"
    },
    {
      "x": 2680,
      "y": 920,
      "r": 46,
      "targetStageId": "mirrored_aperture",
      "color": "#ffe4b8"
    }
  ]
};
