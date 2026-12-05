export const greatHostInterior = {
  "id": "great_host_interior",
  "title": "Great Host Interior",
  "subtitle": "The larger organismal whole is finally revealed from within.",
  "world": {
    "width": 4000,
    "height": 2400
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#321f24",
    "backgroundOuter": "#14090c",
    "line": "rgb(255, 210, 214)",
    "exit": "#ffe7ea"
  },
  "playerSpawn": {
    "x": 360,
    "y": 1180
  },
  "objective": {
    "text": "Enter the greater host interior and understand the world as one organismal whole.",
    "hint": "The deepest center reveals that previous scales were partial interiors.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 920,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#ffe7ea"
    },
    {
      "x": 1440,
      "y": 1020,
      "r": 9,
      "energy": 1,
      "color": "#ffe7ea"
    },
    {
      "x": 1980,
      "y": 1240,
      "r": 9,
      "energy": 1,
      "color": "#ffe7ea"
    },
    {
      "x": 2540,
      "y": 1060,
      "r": 9,
      "energy": 1,
      "color": "#ffe7ea"
    },
    {
      "x": 3100,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#ffe7ea"
    }
  ],
  "relics": [
    {
      "id": "great_host_mark",
      "x": 1880,
      "y": 980,
      "r": 15,
      "h": 30,
      "color": "#fff0f2",
      "title": "Great Host Mark",
      "text": "The world was never only environment. It was always body, philosophy, and living process together."
    }
  ],
  "entities": [
    {
      "id": "gathering_elder",
      "x": 1880,
      "y": 980,
      "r": 36,
      "h": 56,
      "color": "#ffe1e6",
      "label": "host witness",
      "behavior": "orbit",
      "health": 7,
      "maxHealth": 7,
      "mass": 2.1,
      "drift": {
        "x": 170,
        "y": 126,
        "h": 56,
        "speed": 0.2
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1180,
      "r": 46,
      "targetStageId": "beyond_shell",
      "color": "#fff1ff"
    },
    {
      "x": 3400,
      "y": 1180,
      "r": 46,
      "targetStageId": "final_integration_route",
      "color": "#ffe7ea"
    }
  ]
};
