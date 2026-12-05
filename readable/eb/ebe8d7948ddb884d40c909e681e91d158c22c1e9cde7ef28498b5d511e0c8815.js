import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class SpawnSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.items = [];
    this.signature = "";
    this.activeChemistryField = "neutral";
    this.pulseState = "idle";
  }

  applyProfiles() {
    const region = this.state.getActiveRegion();
    const act = this.state.getActiveAct();
    const chamber = this.state.getActiveChamber();
    const ecology = this.state.data?.regionEcology || [];
    const entitiesById = this.state.data?.index?.entitiesRegistryById || {};

    const regionRows = ecology.filter(
      (row) =>
        row.regionName === region?.name ||
        row.act === act?.actId ||
        row.act === act?.name
    );

    const chamberSpecific = regionRows.filter(
      (row) =>
        row.chamberHint &&
        chamber?.name &&
        normalizeText(row.chamberHint) === normalizeText(chamber.name)
    );

    const fallbackRows = regionRows.filter((row) => !row.chamberHint);
    const relevant = chamberSpecific.length ? chamberSpecific : [...chamberSpecific, ...fallbackRows];

    const signature = JSON.stringify({
      region: region?.name || "",
      chamber: chamber?.name || "",
      rows: relevant.map((r) => [r.ecologyId, r.entityId, r.spawnCount, r.spawnStyle])
    });

    if (signature === this.signature) return;
    this.signature = signature;

    this.rebuild(relevant, entitiesById);
  }

  rebuild(rows, entitiesById) {
    this.items.forEach((item) => {
      this.scene.remove(item.mesh);
      item.mesh.geometry.dispose?.();
      item.mesh.material.dispose?.();
    });
    this.items = [];

    rows.forEach((row, rowIndex) => {
      const count = Math.max(0, Number(row.spawnCount || 0));
      const entity = entitiesById[row.entityId] || null;

      for (let i = 0; i < count; i += 1) {
        const size = getEntitySize(entity, i);
        const color = getEntityColor(entity, row);

        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(size, 14, 14),
          new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.08,
            roughness: 0.58,
            metalness: 0.04
          })
        );

        const position = getSpawnPosition(row, rowIndex, i);
        mesh.position.set(position.x, position.y, position.z);
        this.scene.add(mesh);

        this.items.push({
          mesh,
          row,
          entity,
          entityId: row.entityId || row.entityName || `entity_${rowIndex}_${i}`,
          homeX: position.x,
          homeY: position.y,
          homeZ: position.z,
          phase: i * 0.65 + rowIndex * 0.8,
          driftScale: 0.45 + (i % 3) * 0.12,
          pulseKick: 0,
          baseColor: color
        });
      }
    });
  }

  update(dt, elapsed) {
    const s = this.state.get();
    this.activeChemistryField = s.runtime?.activeChemistryFields?.[0] || "neutral";
    this.pulseState = s.runtime?.pulseState || "idle";

    this.items.forEach((item, i) => {
      const chemistryMode = resolveChemistryResponse(item, this.activeChemistryField);
      const pulseActive = this.pulseState !== "idle";

      item.pulseKick = Math.max(0, item.pulseKick - dt * 2.4);
      if (pulseActive) {
        item.pulseKick = Math.min(1, item.pulseKick + dt * 1.8);
      }

      const movement = getMovementProfile(item, chemistryMode, pulseActive);
      const bob = Math.sin(elapsed * movement.bobSpeed + item.phase) * movement.bobAmp;
      const swayX =
        Math.sin(elapsed * movement.xSpeed + item.phase) *
        movement.radius *
        item.driftScale;
      const swayZ =
        Math.cos(elapsed * movement.zSpeed + item.phase) *
        movement.radius *
        item.driftScale;

      item.mesh.position.x = item.homeX + swayX;
      item.mesh.position.z = item.homeZ + swayZ;
      item.mesh.position.y = item.homeY + bob + item.pulseKick * 0.18;

      item.mesh.rotation.y += dt * movement.spin;
      item.mesh.rotation.x += dt * movement.roll;

      const emissiveBoost =
        chemistryMode === "energized"
          ? 0.22
          : chemistryMode === "volatile"
          ? 0.18
          : chemistryMode === "heavy"
          ? 0.06
          : 0.1;

      item.mesh.material.emissiveIntensity = emissiveBoost + item.pulseKick * 0.16;
      item.mesh.material.color.setHex(adjustColorForChemistry(item.baseColor, chemistryMode));
      item.mesh.material.emissive.setHex(adjustColorForChemistry(item.baseColor, chemistryMode));
    });
  }

  getCount() {
    return this.items.length;
  }
}

function getSpawnPosition(row, rowIndex, i) {
  const style = row.spawnStyle || "scatter";

  if (style === "hover_cluster") {
    return {
      x: -10 + rowIndex * 6 + (i % 2) * 1.5,
      y: 1.7 + (i % 2) * 0.25,
      z: -8 + Math.floor(i / 2) * 1.6
    };
  }

  if (style === "seam_cluster") {
    return {
      x: -18 + rowIndex * 4.6 + (i % 4) * 1.1,
      y: 0.95,
      z: -11 + Math.floor(i / 4) * 1.0
    };
  }

  if (style === "edge_roamer") {
    return {
      x: 10 + rowIndex * 2.2 + (i % 2) * 1.4,
      y: 1.0,
      z: -8 + i * 1.8
    };
  }

  return {
    x: -16 + rowIndex * 6 + (i % 3) * 2.2,
    y: 1.05,
    z: -10 + Math.floor(i / 3) * 2.2
  };
}

function getEntitySize(entity, i) {
  const family = String(entity?.family || "").toLowerCase();
  if (family.includes("mite")) return 0.18 + (i % 2) * 0.03;
  if (family.includes("drifter")) return 0.42 + (i % 2) * 0.06;
  if (family.includes("grazer")) return 0.34 + (i % 2) * 0.05;
  if (family.includes("skitter")) return 0.3 + (i % 2) * 0.04;
  return 0.32 + (i % 2) * 0.04;
}

function getEntityColor(entity, row) {
  const family = String(entity?.family || "").toLowerCase();
  const tendencies = (row?.chemistryTendency || []).join(" ").toLowerCase();

  if (family.includes("drifter")) return 0x9fe6ff;
  if (family.includes("mite")) return 0xe8f1ff;
  if (family.includes("grazer")) return 0xcde7ff;
  if (family.includes("skitter")) return 0xffd3a4;
  if (tendencies.includes("rupture")) return 0xffc08f;
  if (tendencies.includes("bind")) return 0xcde7ff;

  return 0xbfe7ff;
}

function resolveChemistryResponse(item, activeField) {
  const entityBias = (item.entity?.chemistryBias || []).map((v) => String(v).toLowerCase());
  const ecologyBias = (item.row?.chemistryTendency || []).map((v) => String(v).toLowerCase());
  const allBias = [...entityBias, ...ecologyBias];
  const field = String(activeField || "neutral").toLowerCase();

  if (field === "energized") {
    if (allBias.some((v) => v.includes("rupture") || v.includes("pulse") || v.includes("tune"))) {
      return "energized";
    }
    if (allBias.some((v) => v.includes("bind") || v.includes("mend"))) {
      return "neutral";
    }
  }

  if (field === "heavy") {
    if (allBias.some((v) => v.includes("bind") || v.includes("mend") || v.includes("condense"))) {
      return "heavy";
    }
  }

  if (field === "volatile") {
    if (allBias.some((v) => v.includes("seed") || v.includes("tune") || v.includes("rupture"))) {
      return "volatile";
    }
  }

  return field || "neutral";
}

function getMovementProfile(item, chemistryMode, pulseActive) {
  const family = String(item.entity?.family || "").toLowerCase();
  const style = String(item.row?.spawnStyle || "").toLowerCase();

  let profile = {
    radius: 0.8,
    bobAmp: 0.08,
    bobSpeed: 1.5,
    xSpeed: 0.7,
    zSpeed: 0.9,
    spin: 0.45,
    roll: 0.12
  };

  if (family.includes("drifter") || style.includes("hover")) {
    profile = {
      radius: 1.2,
      bobAmp: 0.16,
      bobSpeed: 1.1,
      xSpeed: 0.5,
      zSpeed: 0.7,
      spin: 0.25,
      roll: 0.08
    };
  } else if (family.includes("mite") || style.includes("seam")) {
    profile = {
      radius: 0.35,
      bobAmp: 0.03,
      bobSpeed: 2.2,
      xSpeed: 1.2,
      zSpeed: 1.3,
      spin: 0.35,
      roll: 0.06
    };
  } else if (family.includes("skitter") || style.includes("edge")) {
    profile = {
      radius: 1.0,
      bobAmp: 0.05,
      bobSpeed: 2.6,
      xSpeed: 1.7,
      zSpeed: 1.8,
      spin: 1.0,
      roll: 0.22
    };
  }

  if (chemistryMode === "energized") {
    profile.radius *= 1.18;
    profile.bobSpeed *= 1.18;
    profile.xSpeed *= 1.2;
    profile.zSpeed *= 1.2;
    profile.spin *= 1.2;
  } else if (chemistryMode === "heavy") {
    profile.radius *= 0.72;
    profile.bobAmp *= 0.65;
    profile.bobSpeed *= 0.78;
    profile.spin *= 0.7;
  } else if (chemistryMode === "volatile") {
    profile.radius *= 1.08;
    profile.bobAmp *= 1.15;
    profile.xSpeed *= 1.3;
    profile.zSpeed *= 1.28;
    profile.spin *= 1.1;
  }

  if (pulseActive) {
    profile.radius *= 1.12;
    profile.bobAmp *= 1.2;
  }

  return profile;
}

function adjustColorForChemistry(baseColor, chemistryMode) {
  if (chemistryMode === "energized") return clampHex(baseColor + 0x102020);
  if (chemistryMode === "volatile") return clampHex(baseColor + 0x081810);
  if (chemistryMode === "heavy") return clampHex(baseColor - 0x101018);
  return baseColor;
}

function clampHex(v) {
  return Math.max(0, Math.min(0xffffff, v));
}

function normalizeText(v) {
  return String(v || "").trim().toLowerCase();
}
