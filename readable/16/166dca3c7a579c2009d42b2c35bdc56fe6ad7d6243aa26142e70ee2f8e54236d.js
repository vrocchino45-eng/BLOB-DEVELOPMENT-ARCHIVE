import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class EcologySystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.meshes = [];
    this.pendingEvents = [];
  }

  applyProfiles() {
    const chamber = this.state.getActiveChamber?.();
    const region = this.state.getActiveRegion?.();
    const rows = this.getScopedRows(chamber, region);

    const total = rows.reduce((n, r) => n + (Number(r.spawnCount) || 0), 0);

    while (this.meshes.length > total) {
      const mesh = this.meshes.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.meshes.length < total) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0x2f4d67,
          emissive: 0x8edbff,
          emissiveIntensity: 0.18,
          roughness: 0.55,
          metalness: 0.05
        })
      );

      mesh.userData.absorbedAt = null;
      mesh.userData.eventLockUntil = 0;
      mesh.userData.rowIndex = 0;
      mesh.userData.localIndex = 0;
      mesh.userData.ecologyStyle = null;
      mesh.userData.ecologyKey = '';
      mesh.userData.homePosition = new THREE.Vector3();
      mesh.userData.seed = Math.random() * 1000;

      this.meshes.push(mesh);
      this.scene.add(mesh);
    }

    const bossCount = this.state.getActiveRegionBosses?.().length || 0;
    const rivalCount = this.state.getActiveRivalEncounters?.().length || 0;
    const chamberText = String(chamber?.name || '').toLowerCase();

    let idx = 0;
    rows.forEach((row, rIndex) => {
      const count = Number(row.spawnCount) || 0;
      const style = getEcologyStyle(row, chamberText, bossCount, rivalCount);

      for (let i = 0; i < count && idx < this.meshes.length; i++, idx++) {
        const mesh = this.meshes[idx];

        mesh.material.color.setHex(style.color);
        mesh.material.emissive.setHex(style.emissive);
        mesh.material.emissiveIntensity = style.emissiveIntensity;
        mesh.scale.setScalar(style.scale);
        mesh.visible = true;

        const ecologyKey = `${row.ecologyId || row.regionEcologyId || rIndex}:${i}`;
        if (mesh.userData.ecologyKey !== ecologyKey) {
          mesh.userData.ecologyKey = ecologyKey;
          mesh.userData.seed = seededValue(ecologyKey);
          mesh.userData.homePosition.copy(getEntityHomePosition(rIndex, i, style, mesh.userData.seed));
          mesh.position.copy(mesh.userData.homePosition);
        }

        mesh.userData.ecologyStyle = style;
        mesh.userData.rowIndex = rIndex;
        mesh.userData.localIndex = i;
      }
    });
  }

  update(dt, elapsed, playerPos) {
    const chamber = this.state.getActiveChamber?.();
    const region = this.state.getActiveRegion?.();
    const rows = this.getScopedRows(chamber, region);

    const bossCount = this.state.getActiveRegionBosses?.().length || 0;
    const rivalCount = this.state.getActiveRivalEncounters?.().length || 0;
    const reaction = this.state.get()?.runtime?.abilityReaction || null;
    const activeEntityGrowthMatrixIds =
      this.state.getProgressionState?.().activeEntityGrowthMatrixIds || [];

    let idx = 0;

    rows.forEach((row, rIndex) => {
      const count = Number(row.spawnCount) || 0;

      for (let i = 0; i < count && idx < this.meshes.length; i++, idx++) {
        const mesh = this.meshes[idx];
        const style =
          mesh.userData.ecologyStyle ||
          getEcologyStyle(row, '', bossCount, rivalCount);

        if (mesh.userData.absorbedAt != null) {
          const elapsedSinceAbsorb = elapsed - mesh.userData.absorbedAt;
          if (elapsedSinceAbsorb > 8) {
            mesh.userData.absorbedAt = null;
            mesh.visible = true;
          } else {
            mesh.visible = false;
            continue;
          }
        }

        const home = mesh.userData.homePosition || getEntityHomePosition(rIndex, i, style, 0.5);
        const seed = Number(mesh.userData.seed || 0.5);
        const compression = 1 - Math.min(bossCount * 0.06, 0.22);
        const distortion = rivalCount * 0.12;
        const driftSpeed = style.speed * 1.8 + 0.15;
        const driftA = elapsed * driftSpeed + seed * 6.283;
        const driftB = elapsed * (driftSpeed * 0.63 + 0.11) + seed * 9.17;
        const driftRadius = style.wanderRadius + distortion;

        let x = home.x * compression + Math.sin(driftA) * driftRadius;
        let y =
          home.y +
          Math.sin(elapsed * style.bobSpeed + seed * 12.0) * style.heightBob;
        let z = home.z * compression + Math.cos(driftB) * driftRadius * 0.8;

        if (reaction?.strength > 0.001) {
          const rx = x - reaction.origin.x;
          const rz = z - reaction.origin.z;
          const reactDist = Math.max(Math.hypot(rx, rz), 0.0001);
          const nx = rx / reactDist;
          const nz = rz / reactDist;
          const proximity = Math.max(0, 1 - reactDist / 12);
          const influence = reaction.strength * proximity;

          if (reaction.kind === 'pulse') {
            x += nx * influence * 2.2;
            z += nz * influence * 2.2;
            y += influence * 0.18;
          } else if (reaction.kind === 'vacuum') {
            x -= nx * influence * 2.4;
            z -= nz * influence * 2.4;
            y -= influence * 0.08;

            if (reactDist < 1.25) {
              const rowId =
                activeEntityGrowthMatrixIds[
                  Math.min(
                    rIndex,
                    Math.max(activeEntityGrowthMatrixIds.length - 1, 0)
                  )
                ] || '';

              if (this.tryAbsorbMesh(mesh, elapsed)) {
                this.pendingEvents.push({
                  type: 'entity_absorbed',
                  source: 'reaction_vacuum',
                  rowId,
                  rowIndex: rIndex,
                  ecologyId: row.ecologyId || '',
                  entityId: row.entityId || '',
                  entityName: row.entityName || '',
                  entityBand: row.entityBand || '',
                  encounterRole: row.encounterRole || ''
                });
              }

              continue;
            }
          } else if (reaction.kind === 'blade') {
            const angle = Math.atan2(nz, nx);
            const shear =
              Math.sin(angle * 2 + elapsed * 6 + idx) * influence * 1.4;
            x += nz * shear;
            z -= nx * shear;
            y += influence * 0.1;

            if (reactDist < 1.0 && influence > 0.35) {
              const rowId =
                activeEntityGrowthMatrixIds[
                  Math.min(
                    rIndex,
                    Math.max(activeEntityGrowthMatrixIds.length - 1, 0)
                  )
                ] || '';

              if (this.tryAbsorbMesh(mesh, elapsed)) {
                this.pendingEvents.push({
                  type: 'entity_absorbed',
                  source: 'reaction_blade',
                  rowId,
                  rowIndex: rIndex,
                  ecologyId: row.ecologyId || '',
                  entityId: row.entityId || '',
                  entityName: row.entityName || '',
                  entityBand: row.entityBand || '',
                  encounterRole: row.encounterRole || ''
                });
              }

              continue;
            }
          } else if (reaction.kind === 'shield') {
            const settle = influence * 0.55;
            x *= 1 - settle * 0.08;
            z *= 1 - settle * 0.08;
            y = THREE.MathUtils.lerp(y, style.heightBase + 0.16, 0.18);
          }
        }

        mesh.position.set(x, y, z);

        const dx = x - playerPos.x;
        const dz = z - playerPos.z;
        const playerDist = Math.hypot(dx, dz);

        if (playerDist < 1.1) {
          const rowId =
            activeEntityGrowthMatrixIds[
              Math.min(
                rIndex,
                Math.max(activeEntityGrowthMatrixIds.length - 1, 0)
              )
            ] || '';

          if (this.tryAbsorbMesh(mesh, elapsed)) {
            this.pendingEvents.push({
              type: 'entity_absorbed',
              source: 'player_contact',
              rowId,
              rowIndex: rIndex,
              ecologyId: row.ecologyId || '',
              entityId: row.entityId || '',
              entityName: row.entityName || '',
              entityBand: row.entityBand || '',
              encounterRole: row.encounterRole || ''
            });
          }

          continue;
        }

        const reactionGlow =
          reaction?.strength && reaction.kind !== 'shield'
            ? reaction.strength * 0.08
            : reaction?.strength && reaction.kind === 'shield'
              ? reaction.strength * 0.04
              : 0;

        mesh.material.emissiveIntensity = style.emissiveIntensity + reactionGlow;
      }
    });
  }

  consumeEvents() {
    const events = this.pendingEvents.slice();
    this.pendingEvents.length = 0;
    return events;
  }

  tryAbsorbMesh(mesh, elapsed) {
    const lockedUntil = Number(mesh.userData.eventLockUntil || 0);
    if (elapsed < lockedUntil) return false;

    mesh.userData.absorbedAt = elapsed;
    mesh.userData.eventLockUntil = elapsed + 8;
    mesh.visible = false;
    return true;
  }

  getScopedRows(chamber, region) {
    return (this.state.data.regionEcology || []).filter(
      (r) =>
        r.chamberId === chamber?.chamberId ||
        r.regionId === region?.regionId ||
        r.regionName === region?.name
    );
  }

  getCount() {
    return this.meshes.length;
  }
}

function getEcologyStyle(row, chamberText, bossCount, rivalCount) {
  const text = [
    row?.entityBand,
    row?.encounterRole,
    row?.socialBehavior,
    row?.threatSupportProfile,
    row?.entityName,
    chamberText
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const base = {
    color: 0x6fd8ff,
    emissive: 0x1d6480,
    emissiveIntensity: 0.18,
    scale: 1,
    speed: 0.18,
    phaseStep: 0.7,
    radiusBase: 4.5,
    radiusStep: 2.2,
    bandOffset: 0.4,
    wanderRadius: 0.45,
    heightBase: 0.6,
    heightBob: 0.12,
    bobSpeed: 1.4,
    wobbleSpeed: 1.2
  };

  let style = base;

  if (text.includes('signal') || text.includes('octave')) {
    style = {
      ...base,
      color: 0x73fff1,
      emissive: 0x127b76,
      emissiveIntensity: 0.22,
      scale: 0.8,
      speed: 0.34,
      phaseStep: 1.05,
      radiusBase: 5.5,
      heightBase: 0.8,
      heightBob: 0.22,
      bobSpeed: 2.1,
      wobbleSpeed: 2.4
    };
  } else if (text.includes('memory') || text.includes('grave')) {
    style = {
      ...base,
      color: 0xb19dff,
      emissive: 0x4f3c8f,
      emissiveIntensity: 0.24,
      scale: 0.95,
      speed: 0.12,
      radiusBase: 4.2,
      heightBase: 0.7,
      heightBob: 0.08,
      bobSpeed: 1.1,
      wobbleSpeed: 0.9
    };
  } else if (text.includes('social') || text.includes('swarm') || text.includes('choir')) {
    style = {
      ...base,
      color: 0x8cffc0,
      emissive: 0x2d7f58,
      emissiveIntensity: 0.2,
      scale: 0.72,
      speed: 0.28,
      phaseStep: 0.45,
      radiusBase: 3.6,
      radiusStep: 1.5,
      heightBase: 0.55,
      heightBob: 0.1,
      wobbleSpeed: 1.8
    };
  } else if (text.includes('macro') || text.includes('threat') || text.includes('predator')) {
    style = {
      ...base,
      color: 0xffc46a,
      emissive: 0x875417,
      emissiveIntensity: 0.26,
      scale: 1.35,
      speed: 0.16,
      radiusBase: 6.8,
      radiusStep: 2.8,
      heightBase: 0.9,
      heightBob: 0.16,
      wobbleSpeed: 0.8
    };
  }

  if (bossCount > 0) {
    style = {
      ...style,
      radiusBase: style.radiusBase + bossCount * 0.35,
      emissiveIntensity: style.emissiveIntensity + bossCount * 0.02
    };
  }

  if (rivalCount > 0) {
    style = {
      ...style,
      bobSpeed: style.bobSpeed + rivalCount * 0.18,
      wobbleSpeed: style.wobbleSpeed + rivalCount * 0.35
    };
  }

  return style;
}


function seededValue(text) {
  let hash = 2166136261;
  for (let i = 0; i < String(text).length; i++) {
    hash ^= String(text).charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 10000) / 10000;
}

function getEntityHomePosition(rowIndex, localIndex, style, seed) {
  const band = rowIndex % 3;
  const column = Math.floor(localIndex / 3);
  const side = localIndex % 2 === 0 ? -1 : 1;
  const lateral = side * (style.radiusBase + band * style.bandOffset + (localIndex % 3) * style.radiusStep * 0.55);
  const depth = -4.5 + column * 2.3 + rowIndex * 1.1 + (seed - 0.5) * 1.8;
  const spread = (seed - 0.5) * 1.2;

  return new THREE.Vector3(
    lateral + spread,
    style.heightBase,
    depth
  );
}
