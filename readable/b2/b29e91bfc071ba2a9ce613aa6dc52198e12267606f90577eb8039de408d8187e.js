export const SignalPlainsRegistry = {
  playerSpawn: { x: 0, y: 14, z: 180 },

  fieldRadius: 500,

  relaySignals: [
    { id: "plain_signal_01", x: -190, y: 10, z: 50, r: 30, color: 0xd8f6ff },
    { id: "plain_signal_02", x: -20, y: 10, z: -130, r: 30, color: 0xe7fff7 },
    { id: "plain_signal_03", x: 180, y: 10, z: 30, r: 30, color: 0xf0fbff }
  ],

  nutrientNodes: [
    { id: "plain_nutrient_01", x: -130, y: 14, z: 104, r: 8, color: 0xd2f8ff },
    { id: "plain_nutrient_02", x: 94, y: 14, z: -30, r: 8, color: 0xe6fff6 },
    { id: "plain_nutrient_03", x: 176, y: 14, z: 148, r: 8, color: 0xf4fdff }
  ],

  signalRelic: {
    id: "signal_reed",
    x: 0,
    y: 18,
    z: -220,
    r: 11,
    color: 0xf4feff,
    title: "Signal Reed"
  }
};