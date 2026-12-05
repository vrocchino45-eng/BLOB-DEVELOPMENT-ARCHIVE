export class GraveyardMemorySystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.count = 0;
    this.total = 0;
    this.completed = false;
    this.activeIndex = -1;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.count = 0;
    this.total = world?.nodeGroups?.length || 0;
    this.completed = false;
    this.activeIndex = -1;
    this.world?.setNodeActive?.(-1);
  }

  getProgress() {
    return {
      count: this.count,
      total: this.total,
      completed: this.completed
    };
  }

  getTouchedCount() {
    return this.count;
  }

  isComplete() {
    return this.completed;
  }

  update() {
    if (!this.player?.mesh || !this.world?.nodeGroups?.length) return;

    let nearestIndex = -1;
    let nearestDist = Infinity;

    for (let i = 0; i < this.world.nodeGroups.length; i += 1) {
      const group = this.world.nodeGroups[i];
      const dist = group.position.distanceTo(this.player.mesh.position);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIndex = i;
      }
    }

    this.activeIndex = nearestIndex;
    this.world.setNodeActive(nearestIndex);

    if (
      nearestIndex >= 0 &&
      !this.world.nodeGroups[nearestIndex].userData.touched &&
      nearestDist <= 64
    ) {
      this.world.nodeGroups[nearestIndex].userData.touched = true;
      this.world.setNodeTouched(nearestIndex);
      this.count += 1;
      this.completed = this.count >= this.total;
      this.game.hud.setHint(`Memory ${this.count}/${this.total}`);
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.count = 0;
    this.total = 0;
    this.completed = false;
    this.activeIndex = -1;
  }
}