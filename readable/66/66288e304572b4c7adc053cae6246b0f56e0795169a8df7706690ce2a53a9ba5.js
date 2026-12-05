import * as THREE from "three";

export class RelicSystem {
  constructor(app) { this.app = app; }

  buildRelics(stage) {
    const a = this.app;
    for (const relic of stage.relics || []) {
      if (a.progressionSystem.hasRelic(relic.id)) continue;
      const pos = a.stageSystem.worldToStagePosition(relic.x, relic.y);
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(relic.r || 12, 0),
        new THREE.MeshStandardMaterial({
          color: relic.color || "#ffe8a8",
          emissive: relic.color || "#ffe8a8",
          emissiveIntensity: 0.9,
          roughness: 0.25,
          metalness: 0.1
        })
      );
      mesh.position.set(pos.x, relic.h || 22, pos.z);
      mesh.userData.kind = "relic";
      Object.assign(mesh.userData, { relicId: relic.id, title: relic.title, text: relic.text, baseY: relic.h || 22, phase: Math.random() * Math.PI * 2 });
      a.stageRuntime.add(mesh);
    }
  }

  update(dt, elapsed) {
    const a = this.app;
    if (!a.stageRuntime || !a.player) return;
    const collected = [];
    a.stageRuntime.traverse((child) => {
      if (child.userData.kind !== "relic") return;
      child.position.y = child.userData.baseY + Math.sin(elapsed * 1.8 + child.userData.phase) * 5;
      child.rotation.x += dt * 1.2;
      child.rotation.y += dt * 1.7;
      const dx = child.position.x - a.player.position.x;
      const dz = child.position.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 42) collected.push(child);
    });
    for (const child of collected) {
      a.progressionSystem.collectRelic(child.userData.relicId);
      a.memoryLogSystem.pushEntry(child.userData.title, child.userData.text);
      child.parent.remove(child);
      child.geometry.dispose?.();
      child.material.dispose?.();
    }
  }
}
