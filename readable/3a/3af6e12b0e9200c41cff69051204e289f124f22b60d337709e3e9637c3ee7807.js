export const StartupFlowRegistry = {
  title: {
    title: "BLOB",
    subtitle: "Press Enter to begin"
  },

  introFall: {
    duration: 3.2,
    nextState: "tutorial_surface"
  },

  tutorialSurface: {
    stageName: "Tutorial Surface",
    initialHint: "Move with WASD",
    guideRevealTime: 0.8,
    gathererRevealTime: 1.8,
    firstPromptTime: 2.2
  }
};