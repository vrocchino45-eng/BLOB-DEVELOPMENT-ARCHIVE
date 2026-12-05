import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class ChemistrySystem {
  constructor(scene, state, playerSystem, orbiterSystem) {
    this.scene = scene;
    this.state = state;
    this.playerSystem = playerSystem;
    this.orbiterSystem = orbiterSystem;

    this.root = new THREE.Group();
    this.root.name = "chemistry-fields-root";
    this.scene.add(this.root);

    this.fieldMeshes = [];
    this.signature = "";
    this.activeMood = "neutral";
    this.activeRecipeEffect = "";
  }

  applyProfiles() {
    const s = this.state.get();
    const chemistry = this.state.getRegionChemistryBreakdown?.() || {};
    const activeNutrientIds = s.chemistry?.selectedNutrientIds || [];
    const activeEffectIds = s.chemistry?.selectedEffectIds || [];

    const nutrients = activeNutrientIds.length
      ? (chemistry.nutrients || []).filter((n) =>
          activeNutrientIds.includes(n.nutrientId || n.id || n.name)
        )
      : (chemistry.nutrients || []).slice(0, 3);

    const signature = JSON.stringify({
      regionId: s.scene?.selectedRegionId || "",
      chamberId: s.scene?.selectedChamberId || "",
      activeNutrientIds,
      activeEffectIds,
      nutrientNames: nutrients.map((n) => n.nutrientId || n.id || n.name || "")
    });

    if (signature === this.signature) return;
    this.signature = signature;

    this.rebuildFields(nutrients, activeEffectIds);
  }

  rebuildFields(nutrients, activeEffectIds) {
    this.clearFields();

    const s = this.state.get();
    const width = Number(s.region?.runtimeWidth ?? 144);
    const depth = Number(s.region?.runtimeDepth ?? 144);

    const chosen = nutrients.length ? nutrients : [{ name: "neutral field" }];

    chosen.forEach((nutrient, i) => {
      const mood = classifyNutrientMood(nutrient);
      const color = getMoodColor(mood);

      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(8 + i * 2, 10 + i * 2, 0.18, 32),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.22,
          transparent: true,
          opacity: 0.22,
          roughness: 0.48,
          metalness: 0.08
        })
      );

      const x = lerp(-width * 0.28, width * 0.28, spreadIndex(i, chosen.length));
      const z = lerp(
        -depth * 0.22,
        depth * 0.22,
        spreadIndex((i + 1) % chosen.length, chosen.length)
      );

      mesh.position.set(x, 0.12 + i * 0.01, z);

      this.root.add(mesh);
      this.fieldMeshes.push({
        mesh,
        mood,
        nutrient,
        baseY: mesh.position.y,
        offset: i * 0.7
      });
    });

    this.activeMood = classifyEffectsMood(activeEffectIds, chosen);
    this.applyRuntimeMood(this.activeMood);
  }

  applyRuntimeMood(mood) {
    const s = this.state.get();

    if (mood === "energized") {
      s.runtime.activeChemistryFields = ["energized"];
      s.runtime.diagnostics = dedupeDiagnostics(
        s.runtime.diagnostics,
        "Chemistry mood: energized"
      );
      this.state.setCoreConfig(
        "runtimeGlow",
        Math.max(Number(s.core.runtimeGlow ?? 1), 1.35)
      );
    } else if (mood === "heavy") {
      s.runtime.activeChemistryFields = ["heavy"];
      s.runtime.diagnostics = dedupeDiagnostics(
        s.runtime.diagnostics,
        "Chemistry mood: heavy"
      );
    } else if (mood === "volatile") {
      s.runtime.activeChemistryFields = ["volatile"];
      s.runtime.diagnostics = dedupeDiagnostics(
        s.runtime.diagnostics,
        "Chemistry mood: volatile"
      );
      this.state.setCoreConfig(
        "runtimeGlow",
        Math.max(Number(s.core.runtimeGlow ?? 1), 1.2)
      );
    } else {
      s.runtime.activeChemistryFields = ["neutral"];
    }
  }

  update(dt, elapsed, playerPos) {
    this.fieldMeshes.forEach((item, i) => {
      item.mesh.rotation.y += dt * (0.12 + i * 0.03);
      item.mesh.position.y =
        item.baseY + Math.sin(elapsed * 1.3 + item.offset) * 0.08;

      const dist = distanceXZ(
        playerPos.x,
        playerPos.z,
        item.mesh.position.x,
        item.mesh.position.z
      );

      const near = dist < 12;
      item.mesh.material.opacity = near ? 0.34 : 0.2;
      item.mesh.material.emissiveIntensity = near ? 0.42 : 0.22;
    });

    this.applyPlayerChemistryInfluence(playerPos);
    this.applyRecipeVisuals(elapsed);
    this.applyOrbiterChemistryInfluence();
  }

  applyPlayerChemistryInfluence(playerPos) {
    const s = this.state.get();
    let localMood = "neutral";

    for (const item of this.fieldMeshes) {
      const dist = distanceXZ(
        playerPos.x,
        playerPos.z,
        item.mesh.position.x,
        item.mesh.position.z
      );

      if (dist < 10) {
        localMood = item.mood;
        break;
      }
    }

    if (localMood === "energized") {
      s.runtime.activeChemistryFields = ["energized"];
    } else if (localMood === "heavy") {
      s.runtime.activeChemistryFields = ["heavy"];
    } else if (localMood === "volatile") {
      s.runtime.activeChemistryFields = ["volatile"];
    } else {
      s.runtime.activeChemistryFields = ["neutral"];
    }
  }

  applyRecipeVisuals(elapsed) {
    const effectId = this.state.get().runtime?.activeRecipeEffects?.[0] || "";
    this.activeRecipeEffect = effectId;

    this.fieldMeshes.forEach((item, i) => {
      item.mesh.scale.set(1, 1, 1);
      item.mesh.rotation.z = 0;

      if (!effectId) {
        return;
      }

      const pulse = 0.5 + Math.sin(elapsed * 4 + i * 0.6) * 0.5;

      if (effectId.includes("energized")) {
        item.mesh.material.opacity = Math.max(
          item.mesh.material.opacity,
          0.26 + pulse * 0.12
        );
        item.mesh.scale.setScalar(1 + pulse * 0.08);
      } else if (effectId.includes("heavy")) {
        item.mesh.material.opacity = Math.max(item.mesh.material.opacity, 0.28);
        item.mesh.scale.set(1.06, 1, 1.06);
      } else if (effectId.includes("volatile")) {
        item.mesh.material.opacity = Math.max(
          item.mesh.material.opacity,
          0.24 + pulse * 0.1
        );
        item.mesh.rotation.z = Math.sin(elapsed * 2.2 + i) * 0.06;
      } else {
        item.mesh.material.opacity = Math.max(item.mesh.material.opacity, 0.24);
      }
    });
  }

  applyOrbiterChemistryInfluence() {
    if (!this.orbiterSystem?.setChemistryMood) return;
    this.orbiterSystem.setChemistryMood(this.activeMood);
  }

  clearFields() {
    this.fieldMeshes.forEach((item) => {
      this.root.remove(item.mesh);
      item.mesh.geometry.dispose?.();
      item.mesh.material.dispose?.();
    });
    this.fieldMeshes = [];
  }
}

function classifyNutrientMood(nutrient) {
  const raw = JSON.stringify(nutrient || {}).toLowerCase();

  if (raw.includes("charge") || raw.includes("spark") || raw.includes("pulse")) {
    return "energized";
  }
  if (raw.includes("salt") || raw.includes("stone") || raw.includes("dense")) {
    return "heavy";
  }
  if (
    raw.includes("bloom") ||
    raw.includes("volatile") ||
    raw.includes("reactive")
  ) {
    return "volatile";
  }
  return "neutral";
}

function classifyEffectsMood(effectIds, nutrients) {
  const raw = JSON.stringify({ effectIds, nutrients }).toLowerCase();
  if (raw.includes("charge") || raw.includes("energ")) return "energized";
  if (raw.includes("dense") || raw.includes("slow") || raw.includes("weight")) {
    return "heavy";
  }
  if (raw.includes("volatile") || raw.includes("bloom") || raw.includes("flare")) {
    return "volatile";
  }
  return "neutral";
}

function getMoodColor(mood) {
  if (mood === "energized") return 0x7fd7ff;
  if (mood === "heavy") return 0xaebdff;
  if (mood === "volatile") return 0x92ffc2;
  return 0xbfe9ff;
}

function spreadIndex(i, total) {
  if (total <= 1) return 0.5;
  return i / (total - 1);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function distanceXZ(ax, az, bx, bz) {
  const dx = ax - bx;
  const dz = az - bz;
  return Math.sqrt(dx * dx + dz * dz);
}

function dedupeDiagnostics(list, msg) {
  const next = Array.isArray(list) ? [...list] : [];
  if (!next.includes(msg)) next.push(msg);
  return next.slice(-8);
}