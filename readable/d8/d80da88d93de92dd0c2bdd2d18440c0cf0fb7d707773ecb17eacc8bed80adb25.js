import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class OrbiterSystem {
  constructor(scene, state, playerSystem) {
    this.scene = scene;
    this.state = state;
    this.playerSystem = playerSystem;
    this.items = [];
    this.signature = "";
    this.chemistryMood = "neutral";
  }

  applyProfiles() {
    const s = this.state.get();
    const selectedOrbiters = this.state.getResolvedOrbiterProfiles?.() || [];
    const visible = !!s.orbiters?.visibility;
    const formation = s.orbiters?.formationMode || "escort";
    const slotCount = Math.max(0, Number(s.core?.orbiterSlotCount ?? 0));

    const orbitersToSpawn = selectedOrbiters.slice(0, slotCount || selectedOrbiters.length);

    const signature = JSON.stringify({
      ids: orbitersToSpawn.map((o) => o.orbiterId),
      visible,
      formation,
      slotCount
    });

    if (signature === this.signature) return;

    this.signature = signature;
    this.rebuild(orbitersToSpawn);
  }

  setChemistryMood(mood) {
    this.chemistryMood = mood || "neutral";
  }

  rebuild(orbiters) {
    this.items.forEach((item) => {
      this.scene.remove(item.mesh);
      item.mesh.geometry.dispose?.();
      item.mesh.material.dispose?.();
    });
    this.items = [];

    const sourceList = orbiters || [];

    sourceList.forEach((orbiter, i) => {
      const color = getOrbiterColor(orbiter, i);

      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.35 + (i % 2) * 0.05),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.34,
          roughness: 0.18,
          metalness: 0.12
        })
      );

      mesh.castShadow = false;
      mesh.receiveShadow = false;
      this.scene.add(mesh);

      this.items.push({
        mesh,
        orbiter,
        angleOffset: sourceList.length
          ? (Math.PI * 2 * i) / sourceList.length
          : 0,
        bobOffset: i * 0.7
      });
    });
  }

  update(dt, elapsed, playerPos) {
    const s = this.state.get();
    const visible = !!s.orbiters?.visibility;
    const formation = s.orbiters?.formationMode || "escort";
    const supportMode = s.orbiters?.supportMode || "guide";

    let radius = getFormationRadius(formation, this.items.length);
    let height = getFormationHeight(formation);
    let speed = getFormationSpeed(formation, supportMode);

    if (this.chemistryMood === "energized") {
      radius *= 1.08;
      speed *= 1.18;
    } else if (this.chemistryMood === "heavy") {
      radius *= 0.9;
      speed *= 0.78;
      height *= 0.92;
    } else if (this.chemistryMood === "volatile") {
      radius *= 1.04;
      speed *= 1.1;
    }

    this.items.forEach((item, i) => {
      item.mesh.visible = visible;
      if (!visible) return;

      const angle = elapsed * speed + item.angleOffset;
      const bob = Math.sin(elapsed * 2.4 + item.bobOffset) * 0.16;

      item.mesh.position.set(
        playerPos.x + Math.cos(angle) * radius,
        playerPos.y + height + bob,
        playerPos.z + Math.sin(angle) * radius
      );

      item.mesh.rotation.x += dt * (0.7 + i * 0.04);
      item.mesh.rotation.y += dt * (0.9 + i * 0.05);

      const color = getChemistryAdjustedColor(
        item.orbiter,
        i,
        this.chemistryMood
      );
      item.mesh.material.color.setHex(color);
      item.mesh.material.emissive.setHex(color);
      item.mesh.material.emissiveIntensity =
        this.chemistryMood === "energized"
          ? 0.46
          : this.chemistryMood === "volatile"
          ? 0.4
          : this.chemistryMood === "heavy"
          ? 0.24
          : 0.34;
    });
  }

  getCount() {
    return this.items.filter((item) => item.mesh.visible).length;
  }
}

function getFormationRadius(formation, count) {
  switch (formation) {
    case "tight":
      return 1.5 + count * 0.08;
    case "wide":
      return 3.2 + count * 0.16;
    case "trail":
      return 2.0;
    case "escort":
    default:
      return 2.3 + count * 0.12;
  }
}

function getFormationHeight(formation) {
  switch (formation) {
    case "tight":
      return 0.8;
    case "trail":
      return 0.65;
    case "wide":
      return 1.2;
    case "escort":
    default:
      return 1.0;
  }
}

function getFormationSpeed(formation, supportMode) {
  const base =
    formation === "tight"
      ? 1.8
      : formation === "wide"
      ? 0.8
      : formation === "trail"
      ? 1.1
      : 1.3;

  if (supportMode === "shield") return base * 0.75;
  if (supportMode === "scout") return base * 1.25;
  return base;
}

function getOrbiterColor(orbiter, index) {
  const line = String(orbiter?.line || "").toLowerCase();
  if (line.includes("grave")) return 0xbca7ff;
  if (line.includes("pulse")) return 0x7fe7ff;
  if (line.includes("bloom")) return 0x93ffb3;
  if (line.includes("threshold")) return 0xffd27a;
  if (line.includes("watch")) return 0xd8e7ff;

  return index % 2 === 0 ? 0x9dd9ff : 0xcab8ff;
}

function getChemistryAdjustedColor(orbiter, index, chemistryMood) {
  const base = getOrbiterColor(orbiter, index);

  if (chemistryMood === "energized") return shiftHex(base, 0x102020);
  if (chemistryMood === "volatile") return shiftHex(base, 0x102810);
  if (chemistryMood === "heavy") return shiftHex(base, -0x101018);

  return base;
}

function shiftHex(hex, delta) {
  const next = Math.max(0, Math.min(0xffffff, hex + delta));
  return next;
}
