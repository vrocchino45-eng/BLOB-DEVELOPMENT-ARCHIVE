export class InfluenceFieldSystem {
  constructor(sandboxState) {
    this.state = sandboxState;
  }

  compute(x, z) {
    const s = this.state.get();
    const quadrants = s.world.quadrants || [];
    const softness = Number(s.world.blendSoftness ?? 1);

    const raw = {};
    let total = 0;

    quadrants.forEach((quad) => {
      const dx = x - quad.center.x;
      const dz = z - quad.center.z;
      const dist = Math.hypot(dx, dz);

      const radius = Math.max(1, Number(quad.radius ?? 1));
      const falloff = Math.max(0.05, Number(quad.falloff ?? 1));

      const softRadius = radius * Math.max(0.2, softness);
      const t = Math.max(0, 1 - dist / softRadius);
      const weight = Math.pow(t, falloff);

      raw[quad.id] = weight;
      total += weight;
    });

    if (total <= 0) {
      const fallback = {};
      quadrants.forEach((quad, index) => {
        fallback[quad.id] = index === 0 ? 1 : 0;
      });
      return fallback;
    }

    const normalized = {};
    quadrants.forEach((quad) => {
      normalized[quad.id] = raw[quad.id] / total;
    });

    return normalized;
  }
}