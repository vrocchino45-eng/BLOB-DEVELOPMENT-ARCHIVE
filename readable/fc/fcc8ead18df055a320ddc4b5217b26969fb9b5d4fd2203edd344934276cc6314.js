export const inorganicOceanStrings = {
  "id": "inorganic_ocean_strings",
  "title": "Inorganic Ocean Strings",
  "subtitle": "An opposite-material host-worker ecology stretches through conductive strands.",
  "world": {
    "width": 3800,
    "height": 2400
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#1c203d",
    "backgroundOuter": "#080b19",
    "line": "rgb(190, 210, 255)",
    "exit": "#d7e4ff"
  },
  "playerSpawn": {
    "x": 360,
    "y": 1220
  },
  "objective": {
    "text": "Enter the opposite-material ocean and survive its host-worker ecology.",
    "hint": "The larger strings imply labor, transmission, and dependence.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 880,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#d7e4ff"
    },
    {
      "x": 1360,
      "y": 1060,
      "r": 9,
      "energy": 1,
      "color": "#d7e4ff"
    },
    {
      "x": 1880,
      "y": 1320,
      "r": 9,
      "energy": 1,
      "color": "#d7e4ff"
    },
    {
      "x": 2440,
      "y": 1100,
      "r": 9,
      "energy": 1,
      "color": "#d7e4ff"
    },
    {
      "x": 2920,
      "y": 1240,
      "r": 9,
      "energy": 1,
      "color": "#d7e4ff"
    }
  ],
  "relics": [
    {
      "id": "ocean_string_segment",
      "x": 1900,
      "y": 1180,
      "r": 13,
      "h": 26,
      "color": "#dfe8ff",
      "title": "Ocean String Segment",
      "text": "The mirrored strand lives through different material assumptions, not different geometry alone."
    }
  ],
  "entities": [
    {
      "id": "vista_orbiter",
      "x": 1780,
      "y": 1180,
      "r": 30,
      "h": 48,
      "color": "#d4dcff",
      "label": "string host",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.8,
      "drift": {
        "x": 150,
        "y": 110,
        "h": 48,
        "speed": 0.28
      }
    },
    {
      "id": "ground_witness",
      "x": 2440,
      "y": 980,
      "r": 18,
      "h": 36,
      "color": "#eef2ff",
      "label": "worker node",
      "behavior": "watcher",
      "health": 3,
      "maxHealth": 3,
      "mass": 1,
      "drift": {
        "x": 72,
        "y": 32,
        "h": 36,
        "speed": 0.66
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1220,
      "r": 46,
      "targetStageId": "b_strand_threshold",
      "color": "#ffd8ff"
    },
    {
      "x": 3300,
      "y": 1220,
      "r": 46,
      "targetStageId": "seed_exchange_chamber",
      "color": "#d7e4ff"
    }
  ]
};
