

export class GraveyardMemorySystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.activeNodeIndex = -1;
    this.completed = new Set();
    this.activationRadius = 42;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.activeNodeIndex = -1;
    this.completed.clear();
  }

  update() {
    const playerMesh = this.player?.mesh;
    const nodes = this.world?.nodeGroups;

    if (!playerMesh || !nodes?.length) {
      return;
    }

    let nearestIndex = -1;
    let nearestDistance = Infinity;

    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      const distance = playerMesh.position.distanceTo(node.position);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = i;
      }

      if (distance <= this.activationRadius && !this.completed.has(i)) {
        this.completed.add(i);
        this.world?.setNodeTouched?.(i);
      }
    }

    if (nearestIndex !== this.activeNodeIndex) {
      this.activeNodeIndex = nearestIndex;
      this.world?.setNodeActive?.(nearestIndex);
    }
  }

  getTouchedCount() {
    return this.completed.size;
  }

  isComplete() {
    const total = this.world?.nodeGroups?.length ?? 0;
    return total > 0 && this.completed.size >= total;
  }

  clear() {
    this.player = null;
    this.world = null;
    this.activeNodeIndex = -1;
    this.completed.clear();
  }
}