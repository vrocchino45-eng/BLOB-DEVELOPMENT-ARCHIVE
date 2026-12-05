import * as THREE from "three";
import { SiltBurrowsRegistry } from "../../../authored/world/SiltBurrowsRegistry.js";
import { SiltBurrowsFlowRegistry } from "../../../authored/flow/SiltBurrowsFlowRegistry.js";

export class SiltPressureSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.index = 0;
    this.completed = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.index = 0;
    this.completed = false;
  }

  update() {
    if (!this.player?.mesh || !this.world || this.completed) return;

    const current = SiltBurrowsRegistry.pressureNodes[this.index];
    if (!current) return;

    const pos = new THREE.Vector3(current.x, current.y, current.z);
    const dist = pos.distanceTo(this.player.mesh.position);

    if (dist <= current.r + 16) {
      this.world.setNodeActive(current.id, true);
      this.index += 1;

      if (this.index >= SiltBurrowsFlowRegistry.requiredPressureCount) {
        this.completed = true;
        this.game.hud.setHint("Pressure line stabilized.");
      } else {
        this.game.hud.setHint(`Pressure ${this.index}/${SiltBurrowsFlowRegistry.requiredPressureCount}`);
      }
    }
  }

  getProgress() {
    return {
      count: this.index,
      total: SiltBurrowsFlowRegistry.requiredPressureCount,
      completed: this.completed
    };
  }

  clear() {
    this.player = null;
    this.world = null;
    this.index = 0;
    this.completed = false;
  }
}
