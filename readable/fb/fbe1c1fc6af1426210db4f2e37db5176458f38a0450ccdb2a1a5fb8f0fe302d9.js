import * as THREE from "three";
import { EntityRoleRegistry } from "../../../authored/registries/EntityRoleRegistry.js";

export class EntitySystem {
  constructor(app) { this.app = app; }

  update(dt, elapsed) {
    const a = this.app;
    if (!a.stageRuntime || !a.player) return;

    a.nearestEntity = null;
    let nearest = Infinity;
    const aggression = a.currentStageRules?.entityAggression || 0;

    a.stageRuntime.traverse((child) => {
      if (child.userData.kind !== "entity") return;

      const drift = child.userData.drift;
      const home = child.userData.home;
      const t = elapsed * (drift.speed || 0.6) + child.userData.phase;

      if (child.userData.behavior === "watcher") {
        child.position.x = THREE.MathUtils.damp(child.position.x, home.x + Math.cos(t) * (drift.x || 60), 3, dt);
        child.position.z = THREE.MathUtils.damp(child.position.z, home.z + Math.sin(t * 0.8) * (drift.y || 40), 3, dt);
        child.position.y = THREE.MathUtils.damp(child.position.y, (drift.h || 36) + Math.sin(t * 2.1) * 8, 4, dt);
      } else {
        child.position.x = THREE.MathUtils.damp(child.position.x, home.x + Math.cos(t) * (drift.x || 100), 2.2, dt);
        child.position.z = THREE.MathUtils.damp(child.position.z, home.z + Math.sin(t * 1.1) * (drift.y || 70), 2.2, dt);
        child.position.y = THREE.MathUtils.damp(child.position.y, (drift.h || 40) + Math.sin(t * 1.6) * 6, 4, dt);
      }

      if (aggression > 0 && child.userData.behavior === "watcher") {
        const toPlayer = a.tmpVecA.copy(a.player.position).sub(child.position);
        const dist = toPlayer.length();
        if (dist < 180 && dist > 0.001) {
          toPlayer.normalize();
          const seek = Math.max(0, 1 - dist / 180) * aggression;
          child.position.x += toPlayer.x * seek * 55 * dt;
          child.position.z += toPlayer.z * seek * 55 * dt;
        }
      }

      child.rotation.x += 0.01;
      child.rotation.y += 0.02;
      const body = child.userData.body;
      const halo = child.userData.halo;
      if (halo) {
        halo.rotation.z += 0.015;
        halo.material.opacity = 0.22 + Math.sin(t * 2.3) * 0.04;
      }
      if (body) body.material.emissiveIntensity = 0.34 + Math.sin(t * 1.9) * 0.08 + aggression * 0.2;

      const dist = child.position.distanceTo(a.player.position);
      if (dist < nearest) {
        nearest = dist;

        a.nearestEntity = {
          entityId: child.userData.entityId,
          label: child.userData.label,
          distance: dist,
          health: child.userData.health,
          maxHealth: child.userData.maxHealth,
          state: aggression > 0 ? "agitated" : (child.userData.state || "stable"),
          caste: "unknown",
          faction: "unknown",
          temperament: "unknown"
        };
      }
    });
  }
}
