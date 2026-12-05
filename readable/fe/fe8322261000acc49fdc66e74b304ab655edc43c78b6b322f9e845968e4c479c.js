export class VascularResonanceSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.count = 0;
    this.total = 0;
    this.completed = false;
    this.activeNodeId = null;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.count = 0;
    this.total = world?.nodeGroups?.length || 0;
    this.completed = false;
    this.activeNodeId = null;
  }

  getProgress() {
    return {
      count: this.count,
      total: this.total,
      completed: this.completed
    };
  }

  update() {
    if (!this.player?.mesh || !this.world?.nodeGroups?.length) return;

    let nearest = null;
    let nearestDist = Infinity;

    for (const group of this.world.nodeGroups) {
      const dist = group.position.distanceTo(this.player.mesh.position);
      if (dist < nearestDist) {
        nearest = group;
        nearestDist = dist;
      }
    }

    this.activeNodeId = nearest?.userData?.nodeId || null;

    for (const group of this.world.nodeGroups) {
      const active = !!group.userData.activated || group.userData.nodeId === this.activeNodeId;
      this.world.setNodeActive(group.userData.nodeId, active);
    }

    if (
      nearest &&
      !nearest.userData.activated &&
      nearestDist <= 64
    ) {
      nearest.userData.activated = true;
      this.count += 1;
      this.world.setNodeActive(nearest.userData.nodeId, true);
      this.completed = this.count >= this.total;
      this.game.hud.setHint(`Resonance ${this.count}/${this.total}`);
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.count = 0;
    this.total = 0;
    this.completed = false;
    this.activeNodeId = null;
  }
}