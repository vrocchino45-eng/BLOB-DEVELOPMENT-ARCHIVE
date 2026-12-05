import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class OrbiterSystem {
  constructor(scene, state, playerSystem) {
    this.scene = scene;
    this.state = state;
    this.playerSystem = playerSystem;
    this.meshes = [];
  }

  applyProfiles() {
    const ids = this.state.get().orbiters.activeOrbiterIds || [];
    const orbitersById = this.state.data.index.orbitersById || {};

    while (this.meshes.length > ids.length) {
      const mesh = this.meshes.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.meshes.length < ids.length) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0xcff6ff,
          emissive: 0x3a7ea0,
          emissiveIntensity: 0.35,
          roughness: 0.28,
          metalness: 0.08
        })
      );
      this.meshes.push(mesh);
      this.scene.add(mesh);
    }

    this.meshes.forEach((mesh, index) => {
      const orbiter = orbitersById[ids[index]] || null;
      const style = getOrbiterStyle(orbiter, this.state);

      mesh.userData.orbiterId = ids[index];
      mesh.userData.style = style;

      mesh.material.color.setHex(style.color);
      mesh.material.emissive.setHex(style.emissive);
      mesh.material.emissiveIntensity = style.emissiveIntensity;
      mesh.scale.setScalar(style.scale);
    });
  }

  update(dt, elapsed, playerPos) {
    const stateSnapshot = this.state.get();
    const runtime = stateSnapshot.runtime || {};
    const supportMode = String(
      stateSnapshot.orbiters?.supportMode || 'guide'
    ).toLowerCase();

    const bossCount = this.state.getActiveRegionBosses?.().length || 0;
    const rivalCount = this.state.getActiveRivalEncounters?.().length || 0;
    const fieldText = String(runtime.activeChemistryFields?.[0] || 'neutral').toLowerCase();
    const moodText = String(runtime.derivedCoreMood || 'neutral').toLowerCase();
    const traversalText = String(runtime.derivedTraversalBias || 'balanced').toLowerCase();
    const pressureText = String(runtime.derivedPressureBias || 'stable').toLowerCase();
    const reaction = runtime.abilityReaction || null;

    this.meshes.forEach((mesh, index) => {
      const style = mesh.userData.style || getFallbackStyle();
      const count = Math.max(this.meshes.length, 1);

      const pressureSpin = bossCount * 0.12;
      const interference = rivalCount * 0.18;
      const signalLift =
        fieldText.includes('signal') ||
        fieldText.includes('reson') ||
        fieldText.includes('octave')
          ? 0.12
          : 0;

      const moodRadiusShift =
        moodText.includes('grave')
          ? -0.16
          : moodText.includes('signal')
          ? 0.2
          : moodText.includes('bloom')
          ? 0.12
          : moodText.includes('pressure')
          ? -0.08
          : 0;

      const traversalRadiusShift =
        traversalText.includes('precision')
          ? 0.08
          : traversalText.includes('growth')
          ? 0.14
          : traversalText.includes('aggressive')
          ? -0.12
          : 0;

      const pressureHeightShift =
        pressureText.includes('heavy')
          ? 0.08
          : pressureText.includes('responsive')
          ? 0.04
          : pressureText.includes('volatile')
          ? 0.12
          : 0;

      const baseAngle =
        elapsed * (style.speed + pressureSpin) +
        index * ((Math.PI * 2) / count) +
        style.phaseOffset;

      let radius = style.radius;
      if (supportMode.includes('guide')) radius += 0.15;
      if (supportMode.includes('protect')) radius -= 0.12;
      if (supportMode.includes('charge')) {
        radius += Math.sin(elapsed * 1.8 + index) * 0.08;
      }

      radius += bossCount * 0.08;
      radius += moodRadiusShift + traversalRadiusShift;

      if (reaction?.strength > 0.001) {
        if (reaction.kind === 'pulse') radius += reaction.strength * 0.9;
        if (reaction.kind === 'vacuum') radius -= reaction.strength * 0.75;
        if (reaction.kind === 'shield') {
          radius = THREE.MathUtils.lerp(
            radius,
            1.25 + index * 0.12,
            0.45 * reaction.strength
          );
        }
      }

      let y =
        playerPos.y +
        style.height +
        signalLift +
        pressureHeightShift +
        Math.sin(elapsed * style.bobSpeed + index * 0.8) * style.bobAmount;

      let x = playerPos.x + Math.cos(baseAngle) * radius;
      let z = playerPos.z + Math.sin(baseAngle) * radius;

      let formation = style.formation;

      if (moodText.includes('grave')) formation = 'stacked';
      if (moodText.includes('signal')) formation = 'elliptic';
      if (moodText.includes('bloom')) formation = 'wide';
      if (pressureText.includes('volatile') && !moodText.includes('grave')) {
        formation = 'elliptic';
      }

      if (formation === 'stacked') {
        x =
          playerPos.x +
          Math.cos(elapsed * (0.8 + interference * 0.25) + index * 0.2) *
            (0.45 + index * 0.08 + rivalCount * 0.05);
        z =
          playerPos.z +
          Math.sin(elapsed * (0.8 + interference * 0.25) + index * 0.2) *
            (0.45 + index * 0.08 + rivalCount * 0.05);
        y =
          playerPos.y +
          0.45 +
          index * 0.22 +
          pressureHeightShift +
          Math.sin(elapsed * 2.2 + index) * 0.04;
      }

      if (formation === 'wide') {
        x =
          playerPos.x +
          Math.cos(baseAngle + Math.sin(elapsed * 1.7 + index) * interference * 0.3) *
            (radius + 0.8 + index * 0.2);
        z =
          playerPos.z +
          Math.sin(baseAngle - Math.cos(elapsed * 1.4 + index) * interference * 0.25) *
            (radius + 0.8 + index * 0.2);
      }

      if (formation === 'elliptic') {
        x =
          playerPos.x +
          Math.cos(baseAngle + interference * 0.3) *
            (radius + 0.4 + bossCount * 0.08);
        z =
          playerPos.z +
          Math.sin(baseAngle - interference * 0.22) *
            (radius * 0.55 + rivalCount * 0.05);
      }

      if (reaction?.strength > 0.001) {
        const influence = reaction.strength;
        if (reaction.kind === 'blade') {
          const shear = Math.sin(elapsed * 8 + index) * 0.4 * influence;
          x += shear;
          z -= shear * 0.55;
        } else if (reaction.kind === 'shield') {
          y += Math.sin(elapsed * 4 + index) * 0.03 * influence;
        }
      }

      mesh.position.set(x, y, z);
      mesh.rotation.y +=
        dt *
        (style.spinSpeed +
          pressureSpin +
          interference * 0.2 +
          (moodText.includes('signal') ? 0.18 : 0) +
          (pressureText.includes('volatile') ? 0.12 : 0));

      const emissiveBoost =
        bossCount * 0.04 +
        rivalCount * 0.03 +
        (reaction?.strength || 0) * 0.08 +
        (moodText.includes('grave') ? 0.05 : 0) +
        (moodText.includes('signal') ? 0.07 : 0) +
        (moodText.includes('bloom') ? 0.04 : 0) +
        (pressureText.includes('volatile') ? 0.08 : 0);

      mesh.material.emissiveIntensity = style.emissiveIntensity + emissiveBoost;
    });
  }

  getCount() {
    return this.meshes.length;
  }
}

function getOrbiterStyle(orbiter, state) {
  const region = state.getActiveRegion?.();
  const runtime = state.get()?.runtime || {};

  const line = String(orbiter?.lineName || orbiter?.name || '').toLowerCase();
  const temperament = String(
    orbiter?.temperament || orbiter?.knowledgeDomain || ''
  ).toLowerCase();
  const regionName = String(region?.name || '').toLowerCase();
  const moodText = String(runtime.derivedCoreMood || 'neutral').toLowerCase();
  const traversalText = String(runtime.derivedTraversalBias || 'balanced').toLowerCase();
  const pressureText = String(runtime.derivedPressureBias || 'stable').toLowerCase();

  const style = getFallbackStyle();

  if (line.includes('guide')) {
    style.color = 0xe7fdff;
    style.emissive = 0x56d8ff;
    style.radius = 1.9;
    style.scale = 1.05;
    style.speed = 0.82;
    style.formation = 'wide';
  } else if (
    line.includes('witness') ||
    line.includes('grave') ||
    temperament.includes('memory')
  ) {
    style.color = 0xd7c6ff;
    style.emissive = 0x7c5eff;
    style.radius = 1.45;
    style.scale = 0.92;
    style.speed = 0.48;
    style.bobAmount = 0.08;
    style.formation = 'stacked';
  } else if (
    line.includes('pulse') ||
    line.includes('signal') ||
    temperament.includes('rhythm')
  ) {
    style.color = 0x8ffff2;
    style.emissive = 0x2fe6d0;
    style.radius = 2.2;
    style.scale = 0.88;
    style.speed = 1.35;
    style.spinSpeed = 1.6;
    style.bobAmount = 0.2;
    style.formation = 'elliptic';
  } else if (
    line.includes('burrow') ||
    line.includes('silt') ||
    temperament.includes('pressure')
  ) {
    style.color = 0xffd8a3;
    style.emissive = 0xff9d48;
    style.radius = 1.3;
    style.scale = 1.02;
    style.speed = 0.6;
    style.height = 0.22;
    style.formation = 'stacked';
  } else if (
    line.includes('ferrier') ||
    line.includes('threshold') ||
    line.includes('keeper')
  ) {
    style.color = 0xffefb2;
    style.emissive = 0xf0c24a;
    style.radius = 2.0;
    style.scale = 1.1;
    style.speed = 0.74;
    style.formation = 'wide';
  } else if (line.includes('bridge') || line.includes('confluence')) {
    style.color = 0xbad8ff;
    style.emissive = 0x6fb3ff;
    style.radius = 2.35;
    style.scale = 1.0;
    style.speed = 0.95;
    style.formation = 'elliptic';
  } else if (line.includes('choir') || line.includes('collective')) {
    style.color = 0xc9ffdc;
    style.emissive = 0x66e08a;
    style.radius = 2.55;
    style.scale = 0.82;
    style.speed = 1.08;
    style.formation = 'wide';
  }

  if (regionName.includes('grave')) {
    style.emissiveIntensity += 0.08;
    style.height += 0.06;
  }

  if (regionName.includes('signal') || regionName.includes('octave')) {
    style.speed += 0.18;
    style.spinSpeed += 0.45;
  }

  if (regionName.includes('helix') || regionName.includes('choir')) {
    style.radius += 0.25;
  }

  if (moodText.includes('grave')) {
    style.color = shiftToward(style.color, 0xd6c2ff);
    style.emissive = shiftToward(style.emissive, 0x8b69ff);
    style.height += 0.05;
    style.bobAmount *= 0.85;
  }

  if (moodText.includes('signal')) {
    style.color = shiftToward(style.color, 0x9afff5);
    style.emissive = shiftToward(style.emissive, 0x39f5de);
    style.speed += 0.12;
    style.spinSpeed += 0.22;
  }

  if (moodText.includes('bloom')) {
    style.color = shiftToward(style.color, 0xb8ffd2);
    style.emissive = shiftToward(style.emissive, 0x65dd96);
    style.scale += 0.04;
    style.bobAmount += 0.03;
  }

  if (moodText.includes('pressure')) {
    style.color = shiftToward(style.color, 0xffd29b);
    style.emissive = shiftToward(style.emissive, 0xffa14b);
    style.radius -= 0.06;
  }

  if (traversalText.includes('precision')) {
    style.spinSpeed += 0.12;
    style.phaseOffset += 0.08;
  }

  if (traversalText.includes('growth')) {
    style.radius += 0.08;
    style.bobAmount += 0.02;
  }

  if (traversalText.includes('aggressive')) {
    style.radius -= 0.08;
    style.speed += 0.08;
  }

  if (pressureText.includes('heavy')) {
    style.height += 0.04;
  }

  if (pressureText.includes('responsive')) {
    style.speed += 0.06;
  }

  if (pressureText.includes('volatile')) {
    style.spinSpeed += 0.16;
    style.bobAmount += 0.03;
  }

  return style;
}

function getFallbackStyle() {
  return {
    color: 0xcff6ff,
    emissive: 0x3a7ea0,
    emissiveIntensity: 0.35,
    scale: 1,
    radius: 1.8,
    speed: 0.8,
    height: 0.4,
    bobAmount: 0.15,
    bobSpeed: 1.2,
    spinSpeed: 0.9,
    phaseOffset: 0,
    formation: 'wide'
  };
}

function shiftToward(fromHex, toHex) {
  const a = new THREE.Color(fromHex);
  const b = new THREE.Color(toHex);
  a.lerp(b, 0.35);
  return a.getHex();
}
