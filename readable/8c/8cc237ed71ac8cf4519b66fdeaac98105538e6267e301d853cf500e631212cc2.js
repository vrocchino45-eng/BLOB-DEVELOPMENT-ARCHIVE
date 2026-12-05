export const finalIntegrationRoute = {
  "id": "final_integration_route",
  "title": "Final Integration Route",
  "subtitle": "The route resolves what kind of participant the player has become.",
  "world": {
    "width": 3400,
    "height": 1400
  },
  "geometry": "corridor",
  "palette": {
    "backgroundInner": "#2a3142",
    "backgroundOuter": "#0d1017",
    "line": "rgb(255, 245, 220)",
    "exit": "#fff8ea"
  },
  "playerSpawn": {
    "x": 260,
    "y": 720
  },
  "objective": {
    "text": "Travel the final route and resolve participation into one chosen relation.",
    "hint": "This passage is not testing movement. It is reading who you have become through what you now recognize.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 900,
      "y": 720,
      "r": 9,
      "energy": 1,
      "color": "#fff8ea"
    },
    {
      "x": 1480,
      "y": 620,
      "r": 9,
      "energy": 1,
      "color": "#fff8ea"
    },
    {
      "x": 2120,
      "y": 800,
      "r": 9,
      "energy": 1,
      "color": "#fff8ea"
    },
    {
      "x": 2780,
      "y": 700,
      "r": 9,
      "energy": 1,
      "color": "#fff8ea"
    }
  ],
  "relics": [
    {
      "id": "integration_thread",
      "x": 1760,
      "y": 920,
      "r": 16,
      "h": 30,
      "color": "#fff7e8",
      "title": "Integration Thread",
      "text": "The ending is not escape. It is the resolution of relation into participation."
    }
  ],
  "entities": [
    {
      "id": "vista_orbiter",
      "x": 1760,
      "y": 720,
      "r": 30,
      "h": 50,
      "color": "#fff1d8",
      "label": "integration guide",
      "behavior": "watcher",
      "health": 6,
      "maxHealth": 6,
      "mass": 1.8,
      "drift": {
        "x": 120,
        "y": 24,
        "h": 50,
        "speed": 0.26
      }
    }
  ],
  "exits": [
    {
      "x": 220,
      "y": 720,
      "r": 50,
      "targetStageId": "great_host_interior",
      "color": "#ffe7ea"
    }
  ]
};
