export const gatheringGrounds = {
  "id": "gathering_grounds",
  "title": "Gathering Grounds",
  "subtitle": "Living organization becomes visible as pattern, congregation, and route memory.",
  "world": {
    "width": 3400,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#233928",
    "backgroundOuter": "#0b1510",
    "line": "rgb(196, 255, 196)",
    "exit": "#d5ffd5"
  },
  "playerSpawn": {
    "x": 340,
    "y": 1120
  },
  "objective": {
    "text": "Enter the gathering grounds and witness organization at field scale.",
    "hint": "The denser central pattern suggests congregation rather than drift.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 880,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#d5ffd5"
    },
    {
      "x": 1260,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#d5ffd5"
    },
    {
      "x": 1660,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#d5ffd5"
    },
    {
      "x": 2040,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#d5ffd5"
    },
    {
      "x": 2420,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#d5ffd5"
    }
  ],
  "relics": [
    {
      "id": "gathering_mark",
      "x": 1680,
      "y": 1120,
      "r": 13,
      "h": 26,
      "color": "#e7ffe7",
      "title": "Gathering Mark",
      "text": "The world is not only distributed life. It forms roles, meetings, and centers of decision."
    }
  ],
  "entities": [
    {
      "id": "gathering_elder",
      "x": 1660,
      "y": 1120,
      "r": 30,
      "h": 48,
      "color": "#d2ffd8",
      "label": "gathering elder",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.8,
      "drift": {
        "x": 120,
        "y": 84,
        "h": 48,
        "speed": 0.28
      }
    },
    {
      "id": "ground_witness",
      "x": 2240,
      "y": 920,
      "r": 18,
      "h": 34,
      "color": "#e9fff0",
      "label": "ground witness",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1,
      "drift": {
        "x": 64,
        "y": 32,
        "h": 34,
        "speed": 0.6
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 46,
      "targetStageId": "signal_plains",
      "color": "#b8ecff"
    },
    {
      "x": 3000,
      "y": 1120,
      "r": 46,
      "targetStageId": "helix_vista",
      "color": "#d5ffd5"
    }
  ]
};
