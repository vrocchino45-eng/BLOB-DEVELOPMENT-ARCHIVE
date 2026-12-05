import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class ChemistrySystem {
  constructor(scene, state, playerSystem, orbiterSystem) {
    this.scene = scene;
    this.state = state;
    this.playerSystem = playerSystem;
    this.orbiterSystem = orbiterSystem;

    this.distortionNodes = [];
    this.lastActiveField = null;
  }

  applyProfiles() {
    const chemistry = this.state.getRegionChemistryBreakdown?.() || {};
    const runtime = this.state.get().runtime || {};
    const active = this.resolveFieldName(chemistry, runtime);
    const fieldStyle = getFieldStyle(
      active,
      runtime.derivedCoreMood,
      runtime.derivedTraversalBias,
      runtime.derivedPressureBias
    );

    if (this.lastActiveField !== active) {
      this.state.setRuntimeFlag?.('activeChemistryFields', [active], {
        emit: false
      });
      this.lastActiveField = active;
    }

    const rivalCount = this.state.getActiveRivalEncounters?.().length || 0;
    this.applyDistortionNodes(rivalCount, fieldStyle);
  }

  applyDistortionNodes(rivalCount, fieldStyle) {
    while (this.distortionNodes.length > rivalCount) {
      const mesh = this.distortionNodes.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.distortionNodes.length < rivalCount) {
      const mesh = new THREE.Mesh(
        new THREE.TetrahedronGeometry(0.18, 0),
        new THREE.MeshBasicMaterial({
          color: fieldStyle.outerColor,
          transparent: true,
          opacity: 0.6
        })
      );
      this.scene.add(mesh);
      this.distortionNodes.push(mesh);
    }

    this.distortionNodes.forEach((mesh) => {
      mesh.material.color.setHex(fieldStyle.outerColor);
      mesh.material.opacity = fieldStyle.outerOpacity + 0.42;
    });
  }

  update(dt, elapsed, playerPos, pulseState) {
    const chemistry = this.state.getRegionChemistryBreakdown?.() || {};
    const runtime = this.state.get().runtime || {};
    const active = this.resolveFieldName(chemistry, runtime);
    const fieldStyle = getFieldStyle(
      active,
      runtime.derivedCoreMood,
      runtime.derivedTraversalBias,
      runtime.derivedPressureBias
    );

    if (this.lastActiveField !== active) {
      this.state.setRuntimeFlag?.('activeChemistryFields', [active], {
        emit: false
      });
      this.lastActiveField = active;
    }

    const rivalCount = this.state.getActiveRivalEncounters?.().length || 0;
    const pulseBoost = pulseState?.active
      ? 1 + (pulseState.progress || 0) * 0.3
      : 1;

    this.distortionNodes.forEach((mesh, index) => {
      const angle =
        elapsed * (fieldStyle.outerSpin * 8 + 0.45) +
        index * ((Math.PI * 2) / Math.max(this.distortionNodes.length, 1));

      const radius =
        2.1 +
        rivalCount * 0.3 +
        Math.sin(elapsed * 1.8 + index * 0.9) * 0.35 * pulseBoost;

      const height =
        0.7 +
        Math.sin(elapsed * 2.4 + index * 0.6) * 0.22 +
        (pulseState?.active ? 0.12 : 0);

      mesh.position.set(
        playerPos.x + Math.cos(angle) * radius,
        playerPos.y + height,
        playerPos.z + Math.sin(angle) * radius
      );

      mesh.rotation.x += dt * (1.1 + fieldStyle.spin * 2);
      mesh.rotation.y += dt * (0.9 + fieldStyle.outerSpin * 2.5);
      mesh.rotation.z += dt * 0.6;

      const scale = 0.8 + Math.sin(elapsed * 2 + index) * 0.14 + (pulseState?.active ? 0.12 : 0);
      mesh.scale.setScalar(scale);
      mesh.material.opacity =
        fieldStyle.outerOpacity + 0.34 + Math.sin(elapsed * 2.2 + index) * 0.08;
    });
  }

  resolveFieldName(chemistry, runtime) {
    const explicitRuntimeField = runtime?.activeChemistryFields?.[0];
    if (explicitRuntimeField) {
      return String(explicitRuntimeField).toLowerCase();
    }

    const regionRows = chemistry.regionChemistry || [];
    const nutrients = chemistry.nutrients || [];
    const effects = chemistry.effects || [];
    const recipes = chemistry.recipes || [];

    const fromRegion =
      regionRows[0]?.localEffect ||
      regionRows[0]?.playerEffect ||
      regionRows[0]?.recipeType ||
      regionRows[0]?.pathLean;

    if (fromRegion) return String(fromRegion).toLowerCase();

    const fromNutrient =
      nutrients[0]?.gameplayFunction ||
      nutrients[0]?.ecologyRelation ||
      nutrients[0]?.family;

    if (fromNutrient) return String(fromNutrient).toLowerCase();

    const fromEffect = effects[0]?.name || effects[0]?.outcome;
    if (fromEffect) return String(fromEffect).toLowerCase();

    const fromRecipe = recipes[0]?.outputsOrEffects || recipes[0]?.recipeType;
    if (fromRecipe) return String(fromRecipe).toLowerCase();

    if (runtime?.derivedCoreMood) {
      return String(runtime.derivedCoreMood).toLowerCase();
    }

    return 'neutral';
  }
}

function getFieldStyle(text, derivedMood, traversalBias, pressureBias) {
  const value = String(text || '').toLowerCase();
  const moodText = String(derivedMood || '').toLowerCase();
  const traversalText = String(traversalBias || '').toLowerCase();
  const pressureText = String(pressureBias || '').toLowerCase();

  const base = {
    color: 0x5de9ff,
    opacity: 0.26,
    scale: 1,
    spin: 0.12,
    outerColor: 0x8df5ff,
    outerOpacity: 0.12,
    outerScale: 1,
    outerSpin: 0.08
  };

  if (
    value.includes('grave') ||
    value.includes('memory') ||
    value.includes('collapse')
  ) {
    base.color = 0xa794ff;
    base.opacity = 0.22;
    base.spin = 0.07;
    base.outerColor = 0xc1b5ff;
    base.outerOpacity = 0.1;
    base.outerSpin = 0.05;
  }

  if (
    value.includes('signal') ||
    value.includes('reson') ||
    value.includes('octave')
  ) {
    base.color = 0x72fff0;
    base.opacity = 0.3;
    base.spin = 0.2;
    base.outerColor = 0xb8fffb;
    base.outerOpacity = 0.14;
    base.outerSpin = 0.13;
  }

  if (
    value.includes('host') ||
    value.includes('bloom') ||
    value.includes('nursery')
  ) {
    base.color = 0x7ff5a8;
    base.opacity = 0.24;
    base.spin = 0.11;
    base.outerColor = 0xbaffcb;
    base.outerOpacity = 0.11;
    base.outerSpin = 0.07;
  }

  if (
    value.includes('scar') ||
    value.includes('pressure') ||
    value.includes('rupture')
  ) {
    base.color = 0xffc06e;
    base.opacity = 0.28;
    base.spin = 0.16;
    base.outerColor = 0xffd8a3;
    base.outerOpacity = 0.12;
    base.outerSpin = 0.1;
  }

  if (value.includes('gather') || value.includes('vacuum')) {
    base.color = 0x8ac6ff;
    base.opacity = 0.27;
    base.spin = 0.14;
    base.outerColor = 0xb9dbff;
    base.outerOpacity = 0.13;
    base.outerSpin = 0.09;
  }

  if (value.includes('structure') || value.includes('shield')) {
    base.color = 0x7fffe0;
    base.opacity = 0.22;
    base.spin = 0.08;
    base.outerColor = 0xb8fff1;
    base.outerOpacity = 0.1;
    base.outerSpin = 0.05;
  }

  if (moodText.includes('grave')) {
    base.opacity -= 0.02;
    base.outerOpacity -= 0.01;
  }

  if (moodText.includes('signal')) {
    base.spin += 0.03;
    base.outerSpin += 0.02;
  }

  if (moodText.includes('bloom')) {
    base.scale += 0.04;
    base.outerScale += 0.05;
  }

  if (moodText.includes('pressure')) {
    base.opacity += 0.02;
  }

  if (traversalText.includes('precision')) {
    base.spin += 0.02;
  }

  if (traversalText.includes('growth')) {
    base.scale += 0.03;
    base.outerScale += 0.04;
  }

  if (traversalText.includes('aggressive')) {
    base.spin += 0.03;
    base.opacity += 0.02;
  }

  if (pressureText.includes('heavy')) {
    base.opacity += 0.01;
  }

  if (pressureText.includes('responsive')) {
    base.outerSpin += 0.02;
  }

  if (pressureText.includes('volatile')) {
    base.spin += 0.04;
    base.outerSpin += 0.03;
  }

  return base;
}
