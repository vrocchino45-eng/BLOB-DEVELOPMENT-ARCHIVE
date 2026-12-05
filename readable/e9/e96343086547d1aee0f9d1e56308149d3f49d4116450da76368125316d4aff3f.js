export const mirroredAperture = {
  "id": "mirrored_aperture",
  "title": "Mirrored Aperture",
  "subtitle": "The familiar field returns, but ontology has changed.",
  "world": {
    "width": 3400,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#2a2f52",
    "backgroundOuter": "#0f1324",
    "line": "rgb(212, 230, 255)",
    "exit": "#e5f1ff"
  },
  "playerSpawn": {
    "x": 360,
    "y": 1120
  },
  "objective": {
    "text": "Re-enter openness and feel how meaning changes when ontology changes.",
    "hint": "The field is familiar, but your prior reading no longer fully holds.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 860,
      "y": 1060,
      "r": 9,
      "energy": 1,
      "color": "#e5f1ff"
    },
    {
      "x": 1280,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#e5f1ff"
    },
    {
      "x": 1720,
      "y": 1160,
      "r": 9,
      "energy": 1,
      "color": "#e5f1ff"
    },
    {
      "x": 2200,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#e5f1ff"
    },
    {
      "x": 2660,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#e5f1ff"
    }
  ],
  "relics": [
    {
      "id": "mirrored_aperture_lens",
      "x": 1720,
      "y": 1100,
      "r": 13,
      "h": 26,
      "color": "#edf3ff",
      "title": "Mirrored Aperture Lens",
      "text": "Returning to openness after inversion reveals that geometry was never the whole truth."
    }
  ],
  "entities": [
    {
      "id": "shelf_orbiter",
      "x": 1700,
      "y": 1100,
      "r": 30,
      "h": 50,
      "color": "#deebff",
      "label": "mirrored orbiter",
      "behavior": "orbit",
      "health": 5,
      "maxHealth": 5,
      "mass": 1.6,
      "drift": {
        "x": 130,
        "y": 100,
        "h": 50,
        "speed": 0.32
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1120,
      "r": 46,
      "targetStageId": "seed_exchange_chamber",
      "color": "#ffe4b8"
    },
    {
      "x": 3000,
      "y": 1120,
      "r": 46,
      "targetStageId": "octave_spine",
      "color": "#e5f1ff"
    }
  ]
};
