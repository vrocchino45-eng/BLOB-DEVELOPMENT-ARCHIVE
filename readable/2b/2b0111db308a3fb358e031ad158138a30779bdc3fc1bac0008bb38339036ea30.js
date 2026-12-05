export class StoryCameraSystem {
  constructor() {
    this.mode = "third_person";
  }

  setMode(mode) {
    this.mode = mode;
    return this.mode;
  }
}
