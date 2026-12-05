export class SandboxTimeController {
  constructor() {
    this.paused = false;
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }
}
