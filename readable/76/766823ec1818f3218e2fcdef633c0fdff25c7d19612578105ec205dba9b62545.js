import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class NutrientSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.meshes = [];
    this.pendingEvents = [];
  }

  applyProfiles() {
    const nutrients = this.getScopedNutrients();
    const total = nutrients.reduce((sum, nutrient) => {
      return sum + this.getSpawnCount(nutrient);
    }, 0);

    while (this.meshes.length > total) {
      const mesh = this.meshes.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.meshes.length < total) {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.18, 1),
        new THREE.MeshStandardMaterial({
          color: 0x9cf7c8,
          emissive: 0x20513a,
          emissiveIntensity: 0.22,
          roughness: 0.45,
          metalness: 0.02,
          transparent: true,
          opacity: 0.92
        })
      );

      mesh.userData.absorbedAt = null;
      mesh.userData.eventLockUntil = 0;
      mesh.userData.nutrientIndex = 0;
      mesh.userData.localIndex = 0;
      mesh.userData.nutrient = null;
      mesh.userData.style = null;

      this.meshes.push(mesh);
      this.scene.add(mesh);
    }

    let idx = 0;
    nutrients.forEach((nutrient, nutrientIndex) => {
      const count = this.getSpawnCount(nutrient);
      const style = getNutrientStyle(nutrient);

      for (let i = 0; i < count && idx < this.meshes.length; i++, idx++) {
        const mesh = this.meshes[idx];
        mesh.material.color.setHex(style.color);
        mesh.material.emissive.setHex(style.emissive);
        mesh.material.emissiveIntensity = style.emissiveIntensity;
        mesh.material.opacity = style.opacity;
        mesh.scale.setScalar(style.scale);
        mesh.visible = true;

        mesh.userData.absorbedAt = mesh.userData.absorbedAt ?? null;
        mesh.userData.nutrientIndex = nutrientIndex;
        mesh.userData.localIndex = i;
        mesh.userData.nutrient = nutrient;
        mesh.userData.style = style;
      }
    });
  }

  update(dt, elapsed, playerPos) {
    const nutrients = this.getScopedNutrients();
    const reaction = this.state.get()?.runtime?.abilityReaction || null;
    let idx = 0;

    nutrients.forEach((nutrient, nutrientIndex) => {
      const count = this.getSpawnCount(nutrient);

      for (let i = 0; i < count && idx < this.meshes.length; i++, idx++) {
        const mesh = this.meshes[idx];
        const style = mesh.userData.style || getNutrientStyle(nutrient);

        if (mesh.userData.absorbedAt != null) {
          const elapsedSinceAbsorb = elapsed - mesh.userData.absorbedAt;
          if (elapsedSinceAbsorb > 10) {
            mesh.userData.absorbedAt = null;
            mesh.visible = true;
          } else {
            mesh.visible = false;
            continue;
          }
        }

        const angle =
          elapsed * style.speed +
          nutrientIndex * 1.15 +
          i * ((Math.PI * 2) / Math.max(count, 1));
        const radius = style.radiusBase + i * style.radiusStep + nutrientIndex * 0.65;
        const x = Math.cos(angle) * radius;
        const y = style.height + Math.sin(elapsed * style.bobSpeed + i) * style.bobAmount;
        const z = Math.sin(angle * style.orbitSkew) * radius;

        let nx = x;
        let ny = y;
        let nz = z;

        if (reaction?.strength > 0.001) {
          const rx = nx - reaction.origin.x;
          const rz = nz - reaction.origin.z;
          const dist = Math.max(Math.hypot(rx, rz), 0.0001);
          const ux = rx / dist;
          const uz = rz / dist;
          const proximity = Math.max(0, 1 - dist / 10);
          const influence = reaction.strength * proximity;

          if (reaction.kind === 'pulse') {
            ny += influence * 0.22;
            mesh.material.emissiveIntensity = style.emissiveIntensity + influence * 0.12;
          } else if (reaction.kind === 'vacuum') {
            nx -= ux * influence * 2.1;
            nz -= uz * influence * 2.1;
            ny -= influence * 0.05;

            if (dist < 1.4) {
              this.absorb(mesh, nutrient, elapsed, 'reaction_vacuum');
              continue;
            }
          } else if (reaction.kind === 'blade') {
            const shear = Math.sin(angle * 3 + elapsed * 5) * influence * 0.7;
            nx += uz * shear;
            nz -= ux * shear;
            mesh.material.emissiveIntensity = style.emissiveIntensity + influence * 0.08;
          } else if (reaction.kind === 'shield') {
            ny = THREE.MathUtils.lerp(ny, style.height + 0.08, 0.2);
            mesh.material.emissiveIntensity = style.emissiveIntensity + influence * 0.04;
          }
        }

        mesh.position.set(nx, ny, nz);
        mesh.rotation.x += dt * style.rotationSpeed;
        mesh.rotation.y += dt * style.rotationSpeed * 1.4;

        const playerDist = Math.hypot(nx - playerPos.x, nz - playerPos.z);
        if (playerDist < style.absorbRadius) {
          this.absorb(mesh, nutrient, elapsed, 'player_contact');
          continue;
        }

        if (!reaction?.strength) {
          mesh.material.emissiveIntensity = style.emissiveIntensity;
        }
      }
    });
  }

  absorb(mesh, nutrient, elapsed, source) {
    const lockedUntil = Number(mesh.userData.eventLockUntil || 0);
    if (elapsed < lockedUntil) return;

    mesh.userData.absorbedAt = elapsed;
    mesh.userData.eventLockUntil = elapsed + 10;
    mesh.visible = false;

    this.pendingEvents.push({
      type: 'nutrient_absorbed',
      source,
      nutrientId: nutrient?.nutrientId || '',
      nutrientName: nutrient?.nutrientName || nutrient?.name || '',
      nutrientFamily: nutrient?.family || nutrient?.nutrientClass || '',
      gameplayFunction: nutrient?.gameplayFunction || nutrient?.useProfile || '',
      ecologyRelation: nutrient?.ecologyRelation || '',
      pathLean: nutrient?.pathLean || nutrient?.role || '',
      firstRegion: nutrient?.firstRegion || '',
      firstAct: nutrient?.firstAct || ''
    });
  }

  consumeEvents() {
    const events = this.pendingEvents.slice();
    this.pendingEvents.length = 0;
    return events;
  }

  getScopedNutrients() {
    const breakdown = this.state.getRegionChemistryBreakdown?.() || {};
    return breakdown.nutrients || [];
  }

  getSpawnCount(nutrient) {
    const text = [nutrient?.family, nutrient?.gameplayFunction, nutrient?.role]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (text.includes('signal')) return 4;
    if (text.includes('pressure')) return 3;
    if (text.includes('memory')) return 2;
    return 3;
  }

  getCount() {
    return this.meshes.length;
  }
}

function getNutrientStyle(nutrient) {
  const text = [
    nutrient?.nutrientName,
    nutrient?.name,
    nutrient?.family,
    nutrient?.gameplayFunction,
    nutrient?.ecologyRelation,
    nutrient?.pathLean,
    nutrient?.role
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const style = {
    color: 0x9cf7c8,
    emissive: 0x20513a,
    emissiveIntensity: 0.22,
    opacity: 0.92,
    scale: 1,
    speed: 0.22,
    radiusBase: 2.4,
    radiusStep: 0.85,
    height: 0.34,
    bobAmount: 0.1,
    bobSpeed: 1.8,
    orbitSkew: 1,
    rotationSpeed: 0.8,
    absorbRadius: 0.72
  };

  if (text.includes('pulse') || text.includes('signal') || text.includes('reson')) {
    return {
      ...style,
      color: 0x8ffcff,
      emissive: 0x1d7280,
      emissiveIntensity: 0.28,
      speed: 0.34,
      bobSpeed: 2.3,
      orbitSkew: 1.15,
      absorbRadius: 0.78
    };
  }

  if (text.includes('shell') || text.includes('form') || text.includes('structure')) {
    return {
      ...style,
      color: 0xdff7c8,
      emissive: 0x405d2f,
      speed: 0.16,
      scale: 1.08,
      height: 0.28,
      absorbRadius: 0.76
    };
  }

  if (text.includes('spore') || text.includes('bloom') || text.includes('nursery')) {
    return {
      ...style,
      color: 0xa6ffc2,
      emissive: 0x2c7141,
      emissiveIntensity: 0.26,
      radiusBase: 2.1,
      bobAmount: 0.16,
      absorbRadius: 0.82
    };
  }

  if (text.includes('burrow') || text.includes('pressure') || text.includes('dense')) {
    return {
      ...style,
      color: 0xffc078,
      emissive: 0x7a3b19,
      emissiveIntensity: 0.24,
      scale: 1.14,
      speed: 0.13,
      height: 0.22,
      absorbRadius: 0.68
    };
  }

  if (text.includes('residue') || text.includes('grave') || text.includes('memory')) {
    return {
      ...style,
      color: 0xc6b7ff,
      emissive: 0x3b2e72,
      emissiveIntensity: 0.24,
      speed: 0.18,
      bobSpeed: 1.3,
      height: 0.42,
      absorbRadius: 0.74
    };
  }

  return style;
}
