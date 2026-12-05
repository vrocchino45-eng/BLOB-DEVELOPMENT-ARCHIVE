import { InversionRegistry } from "../../../authored/registries/InversionRegistry.js";

export class InversionSystem {
  constructor(app) { this.app = app; }

  onStageLoaded(stageId) {
    this.app.activeInversionState = InversionRegistry[stageId] || null;
  }

  update() {
    const a = this.app;
    if (!a.activeInversionState) { a.inversionReadout = null; return; }
    const inv = a.activeInversionState;
    const map = {
      partial: "familiar-but-wrong",
      threshold: "formal-entry",
      material_opposition: "opposite-material",
      exchange: "cross-strand",
      familiar_but_other: "returned-differently",
      recurrence_transform: "octave-law"
    };
    a.inversionReadout = map[inv.inversionState] || null;
  }
}
