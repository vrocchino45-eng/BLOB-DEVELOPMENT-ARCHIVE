export class RoleBiasSystem {
  constructor(app) { this.app = app; this.bias = { signal: 0, gather: 0, helix: 0 }; }
  nudge(kind, amount = 1) { if (kind in this.bias) this.bias[kind] += amount; }
  getLeadingBias() { return Object.entries(this.bias).sort((a,b)=>b[1]-a[1])[0]?.[0] || "none"; }
}
