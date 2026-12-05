export class ActSelectionSystem {
  constructor(sandboxState) {
    this.state = sandboxState;
  }

  getActiveAct() {
    return this.state.getActiveAct();
  }

  getAvailableRegions() {
    return this.state.getRegionsForActiveAct();
  }

  setAct(actId) {
    this.state.setActId(actId);
  }
}
