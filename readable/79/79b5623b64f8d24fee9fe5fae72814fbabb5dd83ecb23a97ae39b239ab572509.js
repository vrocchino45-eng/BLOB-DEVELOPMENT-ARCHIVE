export const HubReturnFlowRegistry = {
  rememberedRoutesRequired: 1,

  states: {
    first_return: {
      title: "First Return",
      hint: "The chamber now remembers what you have already read."
    },

    deeper_return: {
      title: "Deepening Return",
      hint: "The routes are no longer equal. Memory has changed the chamber."
    }
  }
};
