export const helixVista = {
  "id": "helix_vista",
  "title": "Helix Vista",
  "subtitle": "Scale, repetition, and transformation begin to align in one reading.",
  "world": {
    "width": 4200,
    "height": 2600
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#1c2f46",
    "backgroundOuter": "#09121b",
    "line": "rgb(205, 230, 255)",
    "exit": "#e1f0ff"
  },
  "playerSpawn": {
    "x": 360,
    "y": 1320
  },
  "objective": {
    "text": "Reach the vista and read the first macro recurrence of the world.",
    "hint": "The longer route leads to a wider and more revealing edge.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 920,
      "y": 1260,
      "r": 9,
      "energy": 1,
      "color": "#e1f0ff"
    },
    {
      "x": 1520,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#e1f0ff"
    },
    {
      "x": 2280,
      "y": 1360,
      "r": 9,
      "energy": 1,
      "color": "#e1f0ff"
    },
    {
      "x": 3000,
      "y": 1220,
      "r": 9,
      "energy": 1,
      "color": "#e1f0ff"
    }
  ],
  "relics": [
    {
      "id": "helix_vista_fragment",
      "x": 2140,
      "y": 820,
      "r": 14,
      "h": 28,
      "color": "#e7f1ff",
      "title": "Helix Vista Fragment",
      "text": "Pattern is no longer local. The world now hints that repetition across scale is structural."
    }
  ],
  "entities": [
    {
      "id": "vista_orbiter",
      "x": 2120,
      "y": 980,
      "r": 34,
      "h": 56,
      "color": "#d8eaff",
      "label": "vista orbiter",
      "behavior": "orbit",
      "health": 6,
      "maxHealth": 6,
      "mass": 2,
      "drift": {
        "x": 160,
        "y": 120,
        "h": 56,
        "speed": 0.24
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1320,
      "r": 46,
      "targetStageId": "gathering_grounds",
      "color": "#d5ffd5"
    },
    {
      "x": 3780,
      "y": 1320,
      "r": 46,
      "targetStageId": "inverted_shelf",
      "color": "#f0ccff"
    }
  ]
};
