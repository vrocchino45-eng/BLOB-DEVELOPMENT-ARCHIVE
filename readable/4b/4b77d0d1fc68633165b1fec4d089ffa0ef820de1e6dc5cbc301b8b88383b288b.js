export const beyondShell = {
  "id": "beyond_shell",
  "title": "Beyond Shell",
  "subtitle": "The final threshold before deepest entry and organismal interior truth.",
  "world": {
    "width": 3000,
    "height": 1200
  },
  "geometry": "corridor",
  "palette": {
    "backgroundInner": "#2e2a3f",
    "backgroundOuter": "#120f1a",
    "line": "rgb(244, 224, 255)",
    "exit": "#fff1ff"
  },
  "playerSpawn": {
    "x": 260,
    "y": 620
  },
  "objective": {
    "text": "Cross beyond shell and prepare for the largest interior reading yet.",
    "hint": "This threshold is less about passage and more about surrendering older scale assumptions.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 820,
      "y": 620,
      "r": 9,
      "energy": 1,
      "color": "#fff1ff"
    },
    {
      "x": 1300,
      "y": 560,
      "r": 9,
      "energy": 1,
      "color": "#fff1ff"
    },
    {
      "x": 1840,
      "y": 690,
      "r": 9,
      "energy": 1,
      "color": "#fff1ff"
    },
    {
      "x": 2380,
      "y": 620,
      "r": 9,
      "energy": 1,
      "color": "#fff1ff"
    }
  ],
  "relics": [
    {
      "id": "beyond_shell_key",
      "x": 1500,
      "y": 620,
      "r": 14,
      "h": 28,
      "color": "#fff0ff",
      "title": "Beyond Shell Key",
      "text": "The final threshold does not lead outside the world. It leads deeper into it."
    }
  ],
  "entities": [
    {
      "id": "signal_bearer",
      "x": 1540,
      "y": 620,
      "r": 22,
      "h": 40,
      "color": "#fce6ff",
      "label": "shell ferrier",
      "behavior": "watcher",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.2,
      "drift": {
        "x": 84,
        "y": 18,
        "h": 40,
        "speed": 0.68
      }
    }
  ],
  "exits": [
    {
      "x": 220,
      "y": 620,
      "r": 46,
      "targetStageId": "core_choir_fields",
      "color": "#ddfff7"
    },
    {
      "x": 2700,
      "y": 620,
      "r": 50,
      "targetStageId": "great_host_interior",
      "color": "#fff1ff"
    }
  ]
};
