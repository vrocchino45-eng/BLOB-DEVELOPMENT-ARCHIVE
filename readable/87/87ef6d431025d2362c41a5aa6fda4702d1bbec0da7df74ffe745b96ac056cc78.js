import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";
import {
  getShellRadius,
  getShellCenterY,
  getPortAnchorsForQuadrant
} from "./RegionShellSystem.js";

export class SpawnSystem {
  constructor(scene, sandboxState) {
    this.scene = scene;
    this.state = sandboxState;
    this.entityMeshes = [];
    this.entityData = [];
    this.lastSpawnSignature = "";
    this.visible = true;
    this.visibleRegionIds = new Set(["Q1", "Q2", "Q3", "Q4"]);
  }

  clear() {
    this.entityMeshes.forEach((mesh) => {
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) mesh.material.dispose();
      this.scene.remove(mesh);
    });

    this.entityMeshes = [];
    this.entityData = [];
    this.lastSpawnSignature = "";
  }

  setVisible(isVisible, regionIds = null) {
    this.visible = !!isVisible;
    if (regionIds) {
      this.visibleRegionIds = new Set([...regionIds]);
    }

    this.entityData.forEach(({ mesh, quadId }) => {
      mesh.visible = this.visible && this.visibleRegionIds.has(quadId);
    });
  }

  rebuildIfNeeded() {
    const s = this.state.get();
    const signature = JSON.stringify({
      quadrants: s.world.quadrants.map((q) => ({
        id: q.id,
        center: q.center,
        radius: q.radius,
        regionId: q.regionId,
        chamberId: q.chamberId,
        materialId: q.materialId,
        lightingId: q.lightingId,
        entityDensity: q.entityDensity,
        layerConfig: q.layerConfig
      }))
    });

    if (signature === this.lastSpawnSignature) return;

    this.clear();
    this.lastSpawnSignature = signature;

    const entityProfiles = this.state.data.entities;
    const quadrantEntityMap = [
      { quadId: "Q1", entityId: "entity_surface_drifter_001", baseCount: 4 },
      { quadId: "Q2", entityId: "entity_field_forager_001", baseCount: 5 },
      { quadId: "Q3", entityId: "entity_inversion_watcher_001", baseCount: 4 },
      { quadId: "Q4", entityId: "entity_confluence_keeper_001", baseCount: 4 }
    ];

    quadrantEntityMap.forEach((entry) => {
      const quad = s.world.quadrants.find((q) => q.id === entry.quadId);
      const entity = entityProfiles.find((e) => e.entityId === entry.entityId);

      if (!quad || !entity) return;

      const density = Math.max(0, Number(quad.entityDensity ?? 1));
      const totalCount = Math.max(0, Math.round(entry.baseCount * density));
      if (totalCount <= 0) return;

      const shellRadius = getShellRadius(quad.radius);
      const shellCenterY = getShellCenterY(shellRadius);

      const entityPorts = getPortAnchorsForQuadrant(quad).filter(
        (anchor) => anchor.role === "entity"
      );

      let created = 0;

      entityPorts.forEach((anchor, portIndex) => {
        if (created >= totalCount) return;

        const mesh = buildEntityMesh(entity);
        mesh.position.set(anchor.x, anchor.y, anchor.z);
        mesh.userData = {
          entityId: entity.entityId,
          pulseReaction: entity.pulseReaction,
          motion: "socketed",
          driftSeed: portIndex * 0.73,
          quadId: entry.quadId,
          socketAnchor: { x: anchor.x, y: anchor.y, z: anchor.z }
        };

        this.scene.add(mesh);
        this.entityMeshes.push(mesh);
        this.entityData.push({
          mesh,
          entity,
          quadId: entry.quadId
        });

        created += 1;
      });

      const remaining = totalCount - created;

      for (let i = 0; i < remaining; i += 1) {
        const angle = (Math.PI * 2 * i) / Math.max(remaining, 1);
        const beltRadius = shellRadius * (0.48 + (i % 3) * 0.12);
        const heightOnShell = Math.sqrt(
          Math.max(shellRadius * shellRadius - beltRadius * beltRadius, 0)
        );

        const x = quad.center.x + Math.cos(angle) * beltRadius;
        const z = quad.center.z + Math.sin(angle) * beltRadius;
        const y = shellCenterY + heightOnShell + entity.height * 0.18;

        const mesh = buildEntityMesh(entity);
        mesh.position.set(x, y, z);
        mesh.userData = {
          entityId: entity.entityId,
          pulseReaction: entity.pulseReaction,
          motion: entity.motion,
          driftSeed: i * 0.73 + beltRadius * 0.01,
          quadId: entry.quadId,
          shell: {
            centerX: quad.center.x,
            centerZ: quad.center.z,
            centerY: shellCenterY,
            shellRadius,
            beltRadius,
            angle
          }
        };

        this.scene.add(mesh);
        this.entityMeshes.push(mesh);
        this.entityData.push({
          mesh,
          entity,
          quadId: entry.quadId
        });
      }
    });

    this.setVisible(this.visible, this.visibleRegionIds);
  }

  update(dt, elapsed, playerPosition, pulseState) {
    this.entityData.forEach(({ mesh }, index) => {
      const seed = mesh.userData.driftSeed || index;
      const shell = mesh.userData.shell;

      if (mesh.userData.motion === "socketed") {
        const anchor = mesh.userData.socketAnchor;
        mesh.position.x = anchor.x;
        mesh.position.y = anchor.y + Math.sin(elapsed * 2 + seed) * 0.08;
        mesh.position.z = anchor.z;
      } else if (shell) {
        let angle = shell.angle;
        let beltRadius = shell.beltRadius;

        if (mesh.userData.motion === "hover") {
          angle += dt * 0.16;
        }

        if (mesh.userData.motion === "wander") {
          angle += dt * (0.28 + Math.sin(elapsed * 0.6 + seed) * 0.08);
          beltRadius = shell.beltRadius + Math.sin(elapsed * 0.9 + seed) * 0.45;
        }

        if (mesh.userData.motion === "orbit") {
          angle += dt * 0.42;
          beltRadius = shell.beltRadius + Math.cos(elapsed * 1.1 + seed) * 0.3;
        }

        mesh.userData.shell.angle = angle;

        const heightOnShell = Math.sqrt(
          Math.max(shell.shellRadius * shell.shellRadius - beltRadius * beltRadius, 0)
        );

        mesh.position.x = shell.centerX + Math.cos(angle) * beltRadius;
        mesh.position.z = shell.centerZ + Math.sin(angle) * beltRadius;
        mesh.position.y =
          shell.centerY +
          heightOnShell +
          Math.sin(elapsed * 2.1 + seed) * 0.12 +
          0.18;
      }

      mesh.rotation.y += dt * 0.8;

      const dist = mesh.position.distanceTo(playerPosition);
      const nearPulse =
        pulseState.active &&
        dist <= pulseState.radius + 2.5 &&
        dist >= pulseState.radius - 3.5;

      let extraScale = 0;
      let extraGlow = 0;

      if (nearPulse) {
        if (mesh.userData.pulseReaction === "glow") {
          extraGlow = 0.8;
        }

        if (mesh.userData.pulseReaction === "scatter") {
          const push = pulseState.mode === "repel" || pulseState.mode === "scatter";
          if (push) {
            const dx = mesh.position.x - playerPosition.x;
            const dz = mesh.position.z - playerPosition.z;
            const len = Math.hypot(dx, dz) || 1;
            mesh.position.x += (dx / len) * dt * 7;
            mesh.position.z += (dz / len) * dt * 7;
          }
          extraGlow = 0.45;
        }

        if (mesh.userData.pulseReaction === "invert") {
          extraScale = pulseState.mode === "amplify" ? 0.55 : 0.35;
          extraGlow = 0.55;
        }

        if (mesh.userData.pulseReaction === "gather") {
          const pull = pulseState.mode === "attract" || pulseState.mode === "gather";
          if (pull) {
            const dx = playerPosition.x - mesh.position.x;
            const dz = playerPosition.z - mesh.position.z;
            const len = Math.hypot(dx, dz) || 1;
            mesh.position.x += (dx / len) * dt * 3.5;
            mesh.position.z += (dz / len) * dt * 3.5;
          }
          extraGlow = 0.65;
        }

        if (pulseState.mode === "stun") {
          mesh.rotation.y += dt * 3.5;
          extraGlow += 0.2;
        }
      }

      mesh.scale.setScalar(1 + extraScale);
      mesh.material.emissiveIntensity = 0.16 + extraGlow;
    });
  }

  getEntityCount() {
    return this.entityMeshes.filter((m) => m.visible).length;
  }
}

function buildEntityMesh(entity) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(entity.size, 18, 18),
    new THREE.MeshStandardMaterial({
      color: entity.colorHex,
      emissive: entity.colorHex,
      emissiveIntensity: 0.16,
      roughness: 0.45,
      metalness: 0.08
    })
  );
}