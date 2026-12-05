export const octaveSpine = {
  "id": "octave_spine",
  "title": "Octave Spine",
  "subtitle": "Recurrence becomes transformation, and structure becomes law.",
  "world": {
    "width": 3800,
    "height": 2200
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#31254d",
    "backgroundOuter": "#120a1d",
    "line": "rgb(238, 210, 255)",
    "exit": "#f4dcff"
  },
  "playerSpawn": {
    "x": 280,
    "y": 1120
  },
  "objective": {
    "text": "Travel the octave spine and read transformation across recurrence.",
    "hint": "The longer path is not repetition. It changes meaning as it repeats.",
    "nutrientTarget": 4
  },
  "nutrients": [
    {
      "x": 920,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#f4dcff"
    },
    {
      "x": 1560,
      "y": 980,
      "r": 9,
      "energy": 1,
      "color": "#f4dcff"
    },
    {
      "x": 2280,
      "y": 1240,
      "r": 9,
      "energy": 1,
      "color": "#f4dcff"
    },
    {
      "x": 3020,
      "y": 1080,
      "r": 9,
      "energy": 1,
      "color": "#f4dcff"
    }
  ],
  "relics": [
    {
      "id": "octave_spine_tooth",
      "x": 1940,
      "y": 920,
      "r": 14,
      "h": 28,
      "color": "#f5e5ff",
      "title": "Octave Spine Tooth",
      "text": "An octave is not duplication. It is recurrence altered by position and scale."
    }
  ],
  "entities": [
    {
      "id": "signal_bearer",
      "x": 1920,
      "y": 1120,
      "r": 22,
      "h": 42,
      "color": "#f0d7ff",
      "label": "octave keeper",
      "behavior": "watcher",
      "health": 4,
      "maxHealth": 4,
      "mass": 1.1,
      "drift": {
        "x": 86,
        "y": 20,
        "h": 42,
        "speed": 0.7
      }
    }
  ],
  "exits": [
    {
      "x": 220,
      "y": 1120,
      "r": 46,
      "targetStageId": "mirrored_aperture",
      "color": "#e5f1ff"
    },
    {
      "x": 3500,
      "y": 1120,
      "r": 46,
      "targetStageId": "twin_strand_confluence",
      "color": "#f0f4ff"
    }
  ]
};
