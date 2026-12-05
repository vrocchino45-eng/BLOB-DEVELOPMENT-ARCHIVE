export const graveyardChamber = {
  "id": "graveyard_chamber",
  "title": "Graveyard Chamber",
  "subtitle": "Remains of prior becoming gather under a quiet pressure.",
  "world": {
    "width": 2200,
    "height": 1600
  },
  "geometry": "circles",
  "palette": {
    "backgroundInner": "#1c1e28",
    "backgroundOuter": "#0b0d14",
    "line": "rgb(188, 198, 235)",
    "exit": "#d8e2ff"
  },
  "playerSpawn": {
    "x": 260,
    "y": 820
  },
  "objective": {
    "text": "Enter the graveyard and witness the chamber of unfinished becoming.",
    "hint": "The denser cluster near the center marks the remains of prior attempts.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 720,
      "y": 780,
      "r": 8,
      "energy": 1,
      "color": "#d3defd"
    },
    {
      "x": 1020,
      "y": 690,
      "r": 8,
      "energy": 1,
      "color": "#c7d6ff"
    },
    {
      "x": 1280,
      "y": 910,
      "r": 8,
      "energy": 1,
      "color": "#e7edff"
    },
    {
      "x": 1480,
      "y": 760,
      "r": 8,
      "energy": 1,
      "color": "#d8e2ff"
    }
  ],
  "relics": [],
  "entities": [
    {
      "id": "grave_listener",
      "x": 1200,
      "y": 820,
      "r": 26,
      "h": 46,
      "color": "#cfd8ff",
      "label": "grave listener",
      "behavior": "orbit",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.5,
      "drift": {
        "x": 90,
        "y": 60,
        "h": 46,
        "speed": 0.3
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 820,
      "r": 40,
      "targetStageId": "hub_chamber",
      "color": "#d8e2ff"
    },
    {
      "x": 1880,
      "y": 820,
      "r": 42,
      "targetStageId": "comb_threshold",
      "color": "#efe6ff"
    }
  ]
};
