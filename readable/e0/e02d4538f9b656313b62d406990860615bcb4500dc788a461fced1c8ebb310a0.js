import * as THREE from "three";

export class NutrientSystem {
  constructor(app) { this.app = app; }

  update(dt, elapsed) {
    const a = this.app;
    if (!a.stageRuntime || !a.player) return;

    const collected = [];
    const vacuumHeld = a.playerSystem.isVacuumHeld();
    const vacuumBoost = a.currentStageRules?.vacuumBoost || 1;
    const vacuumRadius = 210;

    a.stageRuntime.traverse((child) => {
      if (child.userData.kind !== "nutrient") return;

      child.position.y = child.userData.baseY + Math.sin(elapsed * 2 + child.userData.phase) * 4;
      child.rotation.y += 0.02;

      const dx = child.position.x - a.player.position.x;
      const dz = child.position.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (vacuumHeld && dist < vacuumRadius) {
        const dirX = dx / Math.max(dist, 0.001);
        const dirZ = dz / Math.max(dist, 0.001);
        const pull = Math.max(0.08, 1 - dist / vacuumRadius);
        child.position.x -= dirX * pull * 180 * vacuumBoost * dt;
        child.position.z -= dirZ * pull * 180 * vacuumBoost * dt;
        child.scale.setScalar(THREE.MathUtils.damp(child.scale.x, 1.18, 8, dt));
      } else {
        child.scale.setScalar(THREE.MathUtils.damp(child.scale.x, 1, 8, dt));
      }

      const ndx = child.position.x - a.player.position.x;
      const ndz = child.position.z - a.player.position.z;
      const ndist = Math.sqrt(ndx * ndx + ndz * ndz);
      if (ndist < 34) collected.push(child);
    });

    for (const child of collected) {
      child.parent.remove(child);
      child.geometry.dispose?.();
      child.material.dispose?.();
      a.progressionSystem.addNutrient(a.stage.id, child.userData.energy || 1);
    }
  }
}
