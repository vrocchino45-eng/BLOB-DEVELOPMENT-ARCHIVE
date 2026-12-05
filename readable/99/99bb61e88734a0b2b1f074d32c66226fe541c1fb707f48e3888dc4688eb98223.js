import * as THREE from "three";

export class PlayerMovementSystem {
  constructor(game, player) {
    this.game = game;
    this.player = player;
    this.velocity = new THREE.Vector3();
    this.burstCooldown = 0;
  }

  getCurrentState() {
    return this.game?.stateManager?.current || null;
  }

  getNearbyNode(world, center, radius) {
    if (!world?.nodeGroups?.length) return { nearest: null, nearestIndex: -1 };

    let nearest = null;
    let nearestIndex = -1;
    let nearestDist = Infinity;

    for (let i = 0; i < world.nodeGroups.length; i += 1) {
      const group = world.nodeGroups[i];
      const dist = group.position.distanceTo(center);
      if (dist < radius && dist < nearestDist) {
        nearest = group;
        nearestIndex = i;
        nearestDist = dist;
      }
    }

    return { nearest, nearestIndex };
  }

  pulseWorld(center) {
    const current = this.getCurrentState();
    const world = current?.world;
    if (!world) return;

    current?.entityManager?.applyPulse?.(center, 110);
    current?.nutrientSystem?.applyPulse?.(center, 120);

    const { nearest, nearestIndex } = this.getNearbyNode(world, center, 110);
    if (!nearest) return;

    if (nearest.userData?.nodeId && typeof world.setNodeActive === "function") {
      nearest.userData.activated = true;
      world.setNodeActive(nearest.userData.nodeId, true);
    } else if (typeof world.setNodeTouched === "function") {
      nearest.userData.touched = true;
      world.setNodeTouched(nearestIndex);
    }
  }

  bladeWorld(center) {
    const current = this.getCurrentState();
    const world = current?.world;
    if (!world) return;

    current?.entityManager?.applyBlade?.(center, 90);

    if (world.relicMesh && !world.relicMesh.userData?.collected) {
      const dist = world.relicMesh.position.distanceTo(center);
      if (dist <= 80) {
        world.relicMesh.userData.collected = true;
        world.relicMesh.visible = false;
        this.game.hud?.setHint?.("Relic collected.");
      }
    }

    const { nearest, nearestIndex } = this.getNearbyNode(world, center, 90);
    if (!nearest) return;

    if (nearest.userData?.nodeId && typeof world.setNodeActive === "function") {
      nearest.userData.activated = true;
      world.setNodeActive(nearest.userData.nodeId, true);
    } else if (typeof world.setNodeTouched === "function") {
      nearest.userData.touched = true;
      world.setNodeTouched(nearestIndex);
    }
  }

  shieldWorld(center) {
    const current = this.getCurrentState();
    const world = current?.world;
    current?.entityManager?.applyShield?.(center, 100);

    if (world?.exitGroup?.children?.[0]?.material) {
      world.exitGroup.children[0].material.opacity = Math.min(
        1,
        (world.exitGroup.children[0].material.opacity || 0.5) + 0.04
      );
    }

    if (world?.gateGroup?.children?.[0]?.material) {
      world.gateGroup.children[0].material.opacity = Math.min(
        1,
        (world.gateGroup.children[0].material.opacity || 0.4) + 0.04
      );
    }
  }

  vacuumWorld(center) {
    const current = this.getCurrentState();
    const world = current?.world;
    if (!world) return;

    current?.entityManager?.applyVacuum?.(center, 160, 4.5);
    current?.nutrientSystem?.applyVacuum?.(center, 180, 6);

    if (world.relicMesh && !world.relicMesh.userData?.collected) {
      const dist = world.relicMesh.position.distanceTo(center);
      if (dist <= 180) {
        const dir = center.clone().sub(world.relicMesh.position);
        if (dir.lengthSq() > 0) {
          dir.normalize();
          world.relicMesh.position.addScaledVector(dir, 7);
        }
      }
    }
  }

  update(dt) {
    if (!this.player?.mesh || !this.game?.input) return;

    let x = 0;
    let z = 0;

    if (this.game.input.isActionHeld("moveLeft")) x -= 1;
    if (this.game.input.isActionHeld("moveRight")) x += 1;
    if (this.game.input.isActionHeld("moveUp")) z -= 1;
    if (this.game.input.isActionHeld("moveDown")) z += 1;

    const dir = new THREE.Vector3(x, 0, z);
    if (dir.lengthSq() > 1) dir.normalize();

    let speed = 140;
    const center = this.player.mesh.position.clone();

    if (this.game.input.wasActionPressed?.("pulse")) {
      this.player.activatePulse?.();
      this.pulseWorld(center);
      this.game.hud?.setHint?.("Pulse triggered.");
    }

    if (this.game.input.wasActionPressed?.("blade")) {
      this.player.activateBlade?.();
      this.bladeWorld(center);
      this.game.hud?.setHint?.("Blade triggered.");
    }

    if (this.game.input.isActionHeld?.("shield")) {
      this.player.activateShield?.();
      this.shieldWorld(center);
    }

    if (this.game.input.isActionHeld?.("vacuum")) {
      this.player.activateVacuum?.();
      this.vacuumWorld(center);
    }

    this.burstCooldown = Math.max(0, this.burstCooldown - dt);
    if (this.game.input.wasActionPressed?.("burst") && this.burstCooldown <= 0) {
      this.player.activateBurst?.();
      this.burstCooldown = 0.35;
      speed = 280;
      if (dir.lengthSq() > 0) {
        this.velocity.copy(dir).multiplyScalar(280);
      }
      this.game.hud?.setHint?.("Burst triggered.");
    }

    this.velocity.lerp(dir.multiplyScalar(speed), 0.12);
    this.player.mesh.position.addScaledVector(this.velocity, dt);
    this.player.update?.(dt);
  }
}