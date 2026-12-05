import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";
import { getPortAnchorsForQuadrant } from "./RegionShellSystem.js";

export class SocketAttachmentSystem {
  constructor(scene, sandboxState) {
    this.scene = scene;
    this.state = sandboxState;
    this.attachments = [];
    this.lastSignature = "";
    this.visible = true;
    this.visibleRegionIds = new Set(["Q1", "Q2", "Q3", "Q4"]);
  }

  clear() {
    this.attachments.forEach((entry) => {
      disposeGroup(entry.group);
      this.scene.remove(entry.group);
    });
    this.attachments = [];
    this.lastSignature = "";
  }

  rebuildIfNeeded() {
    const s = this.state.get();
    const signature = JSON.stringify(
      s.world.quadrants.map((q) => ({
        id: q.id,
        center: q.center,
        radius: q.radius,
        regionId: q.regionId,
        materialId: q.materialId,
        layerConfig: q.layerConfig
      }))
    );

    if (signature === this.lastSignature) return;

    this.clear();
    this.lastSignature = signature;

    s.world.quadrants.forEach((quad) => {
      const anchors = getPortAnchorsForQuadrant(quad);

      anchors.forEach((anchor) => {
        if (anchor.role === "empty" || anchor.role === "entity") return;

        const group = this.buildAttachmentGroup(quad, anchor);
        this.scene.add(group);

        this.attachments.push({
          quadId: quad.id,
          role: anchor.role,
          portIndex: anchor.index,
          anchor,
          group
        });
      });
    });

    this.setVisible(this.visible, this.visibleRegionIds);
  }

  buildAttachmentGroup(quad, anchor) {
    const group = new THREE.Group();
    const role = anchor.role;
    const color = getRoleColor(role);
    const baseSize = Math.max(0.35, quad.radius * 0.01);

    group.position.set(anchor.x, anchor.y, anchor.z);

    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(baseSize * 1.1, baseSize * 0.12, 10, 24),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.7
      })
    );
    group.add(baseRing);

    let body = null;

    if (role === "orbiter") {
      body = new THREE.Mesh(
        new THREE.SphereGeometry(baseSize * 0.38, 14, 14),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.08
        })
      );
      body.position.z = baseSize * 0.55;
    }

    if (role === "relic") {
      body = new THREE.Mesh(
        new THREE.OctahedronGeometry(baseSize * 0.5),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.65,
          roughness: 0.22,
          metalness: 0.12
        })
      );
      body.position.z = baseSize * 0.55;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(baseSize * 0.08, baseSize * 0.08, baseSize * 1.1, 10),
        new THREE.MeshStandardMaterial({
          color: brighten(color, 0.25),
          emissive: color,
          emissiveIntensity: 0.22,
          roughness: 0.4,
          metalness: 0.06
        })
      );
      stem.position.z = baseSize * 0.2;
      stem.rotation.x = Math.PI / 2;
      group.add(stem);
    }

    if (role === "entrance") {
      body = new THREE.Mesh(
        new THREE.CylinderGeometry(baseSize * 0.2, baseSize * 0.2, baseSize * 1.35, 12),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.35,
          roughness: 0.28,
          metalness: 0.08
        })
      );
      body.rotation.x = Math.PI / 2;
      body.position.z = baseSize * 0.45;

      const cap = new THREE.Mesh(
        new THREE.TorusGeometry(baseSize * 0.5, baseSize * 0.08, 8, 20, Math.PI),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.8
        })
      );
      cap.rotation.z = Math.PI / 2;
      cap.position.z = baseSize * 0.95;
      group.add(cap);
    }

    if (body) {
      group.add(body);
    }

    group.lookAt(quad.center.x, getApproxRegionY(quad), quad.center.z);

    group.userData = {
      role,
      baseSize
    };

    return group;
  }

  setVisible(isVisible, regionIds = null) {
    this.visible = !!isVisible;

    if (regionIds) {
      this.visibleRegionIds = new Set([...regionIds]);
    }

    this.attachments.forEach((entry) => {
      entry.group.visible = this.visible && this.visibleRegionIds.has(entry.quadId);
    });
  }

  update(dt, elapsed) {
    this.attachments.forEach((entry, index) => {
      const { group, role, anchor } = entry;
      const baseSize = group.userData.baseSize ?? 1;

      group.position.x = anchor.x;
      group.position.y = anchor.y + Math.sin(elapsed * 1.7 + index) * 0.04;
      group.position.z = anchor.z;

      group.rotation.z += dt * 0.2;

      if (role === "relic") {
        group.rotation.y += dt * 0.8;
      }

      if (role === "orbiter") {
        group.rotation.y += dt * 1.2;
        const ring = group.children[0];
        if (ring?.material) {
          ring.material.opacity = 0.45 + (Math.sin(elapsed * 3 + index) * 0.2 + 0.2);
        }
      }

      if (role === "entrance") {
        group.scale.setScalar(1 + Math.sin(elapsed * 2.4 + index) * 0.05);
      }

      if (role === "relic") {
        group.scale.setScalar(1 + Math.sin(elapsed * 2 + index) * 0.04);
      }
    });
  }

  getDockAnchorsForQuadrant(quadId) {
    return this.attachments
      .filter((entry) => entry.quadId === quadId && entry.role === "orbiter")
      .map((entry) => ({
        x: entry.anchor.x,
        y: entry.anchor.y,
        z: entry.anchor.z,
        portIndex: entry.portIndex
      }));
  }

  getCounts() {
    const counts = {
      orbiter: 0,
      relic: 0,
      entrance: 0
    };

    this.attachments.forEach((entry) => {
      if (counts[entry.role] != null) {
        counts[entry.role] += 1;
      }
    });

    return counts;
  }
}

function getRoleColor(role) {
  if (role === "orbiter") return new THREE.Color("#9dd9ff");
  if (role === "relic") return new THREE.Color("#ffd76f");
  if (role === "entrance") return new THREE.Color("#a5ffb2");
  return new THREE.Color("#7f8ea5");
}

function brighten(color, amount = 0.2) {
  const c = color.clone();
  c.lerp(new THREE.Color("#ffffff"), amount);
  return c;
}

function getApproxRegionY(quad) {
  const radius = Math.min(18, Math.max(6, quad.radius * 0.17));
  return -radius + 0.85;
}

function disposeGroup(group) {
  group.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) node.material.dispose();
  });
}
