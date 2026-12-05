export const coreChoirFields = {
  "id": "core_choir_fields",
  "title": "Core Choir Fields",
  "subtitle": "Collective intelligence emerges as resonance and social chorus.",
  "world": {
    "width": 3800,
    "height": 2400
  },
  "geometry": "hub",
  "palette": {
    "backgroundInner": "#243642",
    "backgroundOuter": "#0c151b",
    "line": "rgb(198, 255, 244)",
    "exit": "#ddfff7"
  },
  "playerSpawn": {
    "x": 360,
    "y": 1180
  },
  "objective": {
    "text": "Enter the choir fields and witness collective intelligence through resonance.",
    "hint": "The denser chorus near the center reveals intelligence through relation.",
    "nutrientTarget": 5
  },
  "nutrients": [
    {
      "x": 900,
      "y": 1120,
      "r": 9,
      "energy": 1,
      "color": "#ddfff7"
    },
    {
      "x": 1380,
      "y": 1040,
      "r": 9,
      "energy": 1,
      "color": "#ddfff7"
    },
    {
      "x": 1900,
      "y": 1260,
      "r": 9,
      "energy": 1,
      "color": "#ddfff7"
    },
    {
      "x": 2460,
      "y": 1040,
      "r": 9,
      "energy": 1,
      "color": "#ddfff7"
    },
    {
      "x": 3000,
      "y": 1180,
      "r": 9,
      "energy": 1,
      "color": "#ddfff7"
    }
  ],
  "relics": [
    {
      "id": "choir_fragment",
      "x": 1900,
      "y": 1180,
      "r": 14,
      "h": 28,
      "color": "#ecfffc",
      "title": "Choir Fragment",
      "text": "Collective intelligence is not only many minds together. It is resonance becoming social structure."
    }
  ],
  "entities": [
    {
      "id": "gathering_elder",
      "x": 1900,
      "y": 1180,
      "r": 34,
      "h": 54,
      "color": "#d7fff8",
      "label": "choir elder",
      "behavior": "orbit",
      "health": 6,
      "maxHealth": 6,
      "mass": 2,
      "drift": {
        "x": 160,
        "y": 120,
        "h": 54,
        "speed": 0.22
      }
    }
  ],
  "exits": [
    {
      "x": 260,
      "y": 1180,
      "r": 46,
      "targetStageId": "twin_strand_confluence",
      "color": "#f0f4ff"
    },
    {
      "x": 3240,
      "y": 1180,
      "r": 46,
      "targetStageId": "beyond_shell",
      "color": "#ddfff7"
    }
  ]
};
