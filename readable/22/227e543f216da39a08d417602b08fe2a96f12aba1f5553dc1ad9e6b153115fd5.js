export class Time {
  constructor() {
    this.last = performance.now();
    this.elapsed = 0;
  }

  tick() {
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.033);
    this.last = now;
    this.elapsed += dt;
    return { dt, elapsed: this.elapsed };
  }
}
