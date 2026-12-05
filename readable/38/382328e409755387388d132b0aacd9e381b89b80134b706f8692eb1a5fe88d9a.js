export const twinStrandConfluence = {
  "id": "twin_strand_confluence",
  "title": "Twin Strand Confluence",
  "subtitle": "Both strands become legible together without cancelling one another.",
  "world": {
    "width": 3600,
    "height": 2400
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#25354a",
    "backgroundOuter": "#0d1420",
    "line": "rgb(220, 230, 255)",
    "exit": "#f0f4ff"
  },
  "playerSpawn": {
    "x": 360,
    "y": 1120
  },
  "objective": {
    "text": "Enter the confluence and hold both strands in one reading.",
    "hint": "The center gathers opposed truths into one legible structure.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 860,
      "y": 1080,
      "r": 9,
      "energy": 1,
      "color": "#f0f4ff"
    },
    {
      "x": 1320,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#f0f4ff"
    },
    {
      "x": 1820,
      "y": 1160,
      "r": 9,
      "energy": 1,
      "color": "#f0f4ff"
    },
    {
      "x": 2360,
      "y": 1020,
      "r": 9,
      "energy": 1,
      "color": "#f0f4ff"
    }
  ],
  "relics": [
    {
      "id": "confluence_knot",
      "x": 1800,
      "y": 1120,
      "r": 14,
      "h": 28,
      "color": "#eef3ff",
      "title": "Confluence Knot",
      "text": "Opposites do not only conflict. At sufficient scale, they reveal each other."
    }
  ],
  "entities": [
    {
      "id": "vista_orbiter",
      "x": 1800,
      "y": 1120,
      "r": 34,
      "h": 54,
      "color": "#dde7ff",
      "label": "confluence orbiter",
      "behavior": "orbit",
      "health": 6,
      "maxHealth": 6,
      "mass": 1.9,
      "drift": {
        "x": 150,
        "y": 110,
        "h": 54,
        "speed": 0.24
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 46,
      "targetStageId": "octave_spine",
      "color": "#f4dcff"
    },
    {
      "x": 3160,
      "y": 1120,
      "r": 46,
      "targetStageId": "core_choir_fields",
      "color": "#f0f4ff"
    }
  ]
};
