import * as THREE from "three";
import { ApertureFieldsRegistry } from "../authored/world/ApertureFieldsRegistry.js";

function makeFieldLabel(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(10, 20, 22, 0.72)";
  ctx.fillRect(0, 14, canvas.width, 68);
  ctx.strokeStyle = "#dffeff";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 15, canvas.width - 2, 66);

  ctx.font = "28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ecffff";
  ctx.fillText(text, canvas.width * 0.5, canvas.height * 0.5);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    })
  );
  sprite.scale.set(76, 20, 1);
  return sprite;
}

function resolveFieldNodes() {
  if (Array.isArray(ApertureFieldsRegistry.signalPoints) && ApertureFieldsRegistry.signalPoints.length) {
    const labels = ["Signal Lane", "Memory Drift", "Field Residue"];
    const colors = [0x8de0ff, 0xe8d8ff, 0xcfffe8];

    return ApertureFieldsRegistry.signalPoints.map((node, index) => ({
      id: `signal_point_${index + 1}`,
      x: node.x,
      y: 8,
      z: node.z,
      r: node.r || 24,
      color: colors[index % colors.length],
      label: labels[index % labels.length]
    }));
  }

  return [
    { id: "field_opening", x: 0, y: 8, z: 40, r: 28, color: 0x8ffcff, label: "Field Opening" },
    { id: "signal_lane", x: -160, y: 8, z: -60, r: 24, color: 0x8de0ff, label: "Signal Lane" },
    { id: "memory_lane", x: 0, y: 8, z: -140, r: 26, color: 0xe8d8ff, label: "Memory Drift" },
    { id: "field_residue", x: 170, y: 8, z: 10, r: 22, color: 0xcfffe8, label: "Field Residue" }
  ];
}

function resolveCastes() {
  if (Array.isArray(ApertureFieldsRegistry.castes) && ApertureFieldsRegistry.castes.length) {
    return ApertureFieldsRegistry.castes;
  }

  return [
    { id: "field_watcher", x: -80, y: 20, z: -120, color: 0xd7f6ff, label: "Field Watcher" },
    { id: "field_tender", x: 120, y: 18, z: 60, color: 0xe7ffd4, label: "Field Tender" }
  ];
}

export class ApertureFieldsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.rings = [];
    this.fieldNodes = [];
    this.fieldLines = [];
    this.casteGroups = [];
    this.mounds = [];
    this.shards = [];
  }

  build() {
    const fieldRadius = ApertureFieldsRegistry.fieldRadius || 420;

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(fieldRadius + 180, 96),
      new THREE.MeshStandardMaterial({
        color: 0x143537,
        roughness: 0.94
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const innerBasin = new THREE.Mesh(
      new THREE.CircleGeometry(fieldRadius * 0.42, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0d2326,
        emissive: 0x0d2326,
        emissiveIntensity: 0.12,
        transparent: true,
        opacity: 0.9
      })
    );
    innerBasin.rotation.x = -Math.PI * 0.5;
    innerBasin.position.y = 1;
    this.group.add(innerBasin);

    for (let i = 0; i < 4; i += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(170 + i * 85, 8, 16, 96),
        new THREE.MeshStandardMaterial({
          color: 0x2d7f83,
          emissive: 0x2d7f83,
          emissiveIntensity: 0.14,
          transparent: true,
          opacity: 0.16
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 2 + i * 1.4;
      this.group.add(ring);
      this.rings.push(ring);
    }

    for (let i = 0; i < 10; i += 1) {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(28 + (i % 3) * 8, 16, 14),
        new THREE.MeshStandardMaterial({
          color: 0x246569,
          emissive: 0x163d40,
          emissiveIntensity: 0.14,
          roughness: 0.95
        })
      );
      mound.scale.y = 0.3 + (i % 2) * 0.15;
      mound.position.set(
        Math.cos(i * 0.62) * (260 + (i % 2) * 90),
        6,
        Math.sin(i * 0.62) * (180 + (i % 3) * 70)
      );
      this.group.add(mound);
      this.mounds.push(mound);
    }

    for (let i = 0; i < 18; i += 1) {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(5 + (i % 4), 0),
        new THREE.MeshStandardMaterial({
          color: i % 3 === 0 ? 0xa8ffff : i % 3 === 1 ? 0x9fffc1 : 0xe8d8ff,
          emissive: i % 3 === 0 ? 0xa8ffff : i % 3 === 1 ? 0x9fffc1 : 0xe8d8ff,
          emissiveIntensity: 0.75
        })
      );
      shard.position.set(
        Math.cos(i * 0.51) * (120 + (i % 5) * 60),
        16 + (i % 4) * 8,
        Math.sin(i * 0.51) * (110 + (i % 6) * 54)
      );
      this.group.add(shard);
      this.shards.push(shard);
    }

    const nodes = resolveFieldNodes();

    for (const node of nodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "aperture_node",
        nodeId: node.id,
        radius: node.r || 22
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r || 22, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color || 0x8ffcff,
          emissive: node.color || 0x8ffcff,
          emissiveIntensity: 0.92,
          transparent: true,
          opacity: 0.9
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const core = new THREE.Mesh(
        new THREE.SphereGeometry(7, 12, 12),
        new THREE.MeshStandardMaterial({
          color: node.color || 0x8ffcff,
          emissive: node.color || 0x8ffcff,
          emissiveIntensity: 1
        })
      );
      core.position.y = 18;
      group.add(core);

      if (node.label) {
        const sprite = makeFieldLabel(node.label);
        sprite.position.y = 42;
        group.add(sprite);
      }

      this.group.add(group);
      this.fieldNodes.push(group);
    }

    for (let i = 0; i < this.fieldNodes.length - 1; i += 1) {
      const a = this.fieldNodes[i].position;
      const b = this.fieldNodes[i + 1].position;
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(a.x, 8, a.z),
          new THREE.Vector3(b.x, 8, b.z)
        ]),
        new THREE.LineBasicMaterial({
          color: 0xa7ffff,
          transparent: true,
          opacity: 0.24
        })
      );
      this.group.add(line);
      this.fieldLines.push(line);
    }

    for (const caste of resolveCastes()) {
      const group = new THREE.Group();
      group.position.set(caste.x, caste.y || 10, caste.z);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(30, 3, 12, 42),
        new THREE.MeshStandardMaterial({
          color: caste.color || 0xb9ffff,
          emissive: caste.color || 0xb9ffff,
          emissiveIntensity: 0.84,
          transparent: true,
          opacity: 0.72
        })
      );
      halo.rotation.x = Math.PI * 0.5;
      group.add(halo);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(8, 12, 12),
        new THREE.MeshStandardMaterial({
          color: caste.color || 0xd2ffff,
          emissive: caste.color || 0xd2ffff,
          emissiveIntensity: 0.96
        })
      );
      orb.position.y = 20;
      group.add(orb);

      const label = makeFieldLabel(caste.label || "Field Caste");
      label.position.y = 48;
      group.add(label);

      this.group.add(group);
      this.casteGroups.push(group);
    }

    const hemi = new THREE.HemisphereLight(0xe8ffff, 0x071414, 1.2);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  update(dt, elapsed) {
    for (let i = 0; i < this.rings.length; i += 1) {
      const ring = this.rings[i];
      ring.rotation.z += dt * (0.02 + i * 0.01);
      ring.material.opacity = 0.12 + (Math.sin(elapsed * 0.8 + i) + 1) * 0.04;
    }

    for (let i = 0; i < this.mounds.length; i += 1) {
      const mound = this.mounds[i];
      mound.position.y = 6 + Math.sin(elapsed * 0.7 + i * 0.8) * 0.8;
    }

    for (let i = 0; i < this.shards.length; i += 1) {
      const shard = this.shards[i];
      shard.rotation.y += dt * (0.5 + (i % 4) * 0.15);
      shard.position.y += Math.sin(elapsed * 1.3 + i * 0.55) * 0.02;
    }

    for (let i = 0; i < this.fieldNodes.length; i += 1) {
      const group = this.fieldNodes[i];
      group.rotation.y += dt * 0.45;
      const core = group.children[1];
      if (core) {
        core.position.y = 18 + Math.sin(elapsed * 1.8 + i * 0.7) * 3;
      }
    }

    for (let i = 0; i < this.fieldLines.length; i += 1) {
      this.fieldLines[i].material.opacity = 0.18 + (Math.sin(elapsed * 1.2 + i) + 1) * 0.05;
    }

    for (let i = 0; i < this.casteGroups.length; i += 1) {
      const group = this.casteGroups[i];
      group.rotation.y += dt * 0.28;
      const orb = group.children[1];
      if (orb) {
        orb.position.y = 20 + Math.sin(elapsed * 1.6 + i * 0.9) * 4;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}