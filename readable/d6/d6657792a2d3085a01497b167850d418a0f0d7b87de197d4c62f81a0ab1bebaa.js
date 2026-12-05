import * as THREE from "three";

export class PlayerMovementSystem {
  constructor(game, player) {
    this.game = game;
    this.player = player;
    this.velocity = new THREE.Vector3();
  }

  update(dt) {
    if (!this.player.mesh) return;

    let x = 0;
    let z = 0;

    if (this.game.input.isHeld("KeyA")) x -= 1;
    if (this.game.input.isHeld("KeyD")) x += 1;
    if (this.game.input.isHeld("KeyW")) z -= 1;
    if (this.game.input.isHeld("KeyS")) z += 1;

    const dir = new THREE.Vector3(x, 0, z);
    if (dir.lengthSq() > 1) dir.normalize();

    this.velocity.lerp(dir.multiplyScalar(140), 0.12);
    this.player.mesh.position.addScaledVector(this.velocity, dt);
  }
}
