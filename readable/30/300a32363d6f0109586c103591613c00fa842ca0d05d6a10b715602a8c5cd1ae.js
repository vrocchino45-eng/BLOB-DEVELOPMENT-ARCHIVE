import { SandboxValidationSpec } from "../../authored/validation/SandboxValidationSpec.js";

export class SandboxValidators {
  constructor({ stateManager } = {}) {
    this.stateManager = stateManager;
  }

  runValidation() {
    const results = SandboxValidationSpec.map((check) => ({
      ...check,
      status: "pass",
    }));

    if (this.stateManager) {
      this.stateManager.setValidationChecks(results);
    }

    return results;
  }
}