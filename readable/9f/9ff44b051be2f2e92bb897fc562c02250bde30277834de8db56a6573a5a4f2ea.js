import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class LightingBlendSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;

    this.ambient = null;
    this.key = null;
    this.rim = null;
  }

  applyProfiles() {
    if (!this.ambient) {
      this.ambient = new THREE.AmbientLight(0x8aa0c0, 1.15);
      this.scene.add(this.ambient);
    }

    if (!this.key) {
      this.key = new THREE.DirectionalLight(0xc7d7ff, 1.1);
      this.key.position.set(18, 34, 12);
      this.scene.add(this.key);
    }

    if (!this.rim) {
      this.rim = new THREE.DirectionalLight(0x59d3ff, 0.35);
      this.rim.position.set(-14, 10, -18);
      this.scene.add(this.rim);
    }

    const profile = this.getProfile();
    this.scene.background = new THREE.Color(profile.background);
    this.scene.fog = new THREE.Fog(profile.fogColor, profile.fogNear, profile.fogFar);

    this.ambient.color.setHex(profile.ambientColor);
    this.ambient.intensity = profile.ambientIntensity;

    this.key.color.setHex(profile.keyColor);
    this.key.intensity = profile.keyIntensity;
    this.key.position.set(profile.keyPos.x, profile.keyPos.y, profile.keyPos.z);

    this.rim.color.setHex(profile.rimColor);
    this.rim.intensity = profile.rimIntensity;
    this.rim.position.set(profile.rimPos.x, profile.rimPos.y, profile.rimPos.z);
  }

  update(dt, elapsed, context = {}) {
    if (!this.ambient || !this.key || !this.rim) return;

    const pulseState = context.pulseState || {};
    const profile = this.getProfile();
    const pulseBoost = pulseState.active ? (pulseState.progress || 0) : 0;

    this.ambient.intensity = THREE.MathUtils.lerp(
      this.ambient.intensity,
      profile.ambientIntensity + pulseBoost * 0.22,
      0.08
    );

    this.key.intensity = THREE.MathUtils.lerp(
      this.key.intensity,
      profile.keyIntensity + pulseBoost * 0.35,
      0.08
    );

    this.rim.intensity = THREE.MathUtils.lerp(
      this.rim.intensity,
      profile.rimIntensity + Math.sin(elapsed * 1.8) * 0.03 + pulseBoost * 0.2,
      0.08
    );

    this.key.position.x = profile.keyPos.x + Math.sin(elapsed * 0.35) * 1.2;
    this.key.position.z = profile.keyPos.z + Math.cos(elapsed * 0.3) * 1.2;

    this.rim.position.x = profile.rimPos.x + Math.cos(elapsed * 0.45) * 0.8;
    this.rim.position.z = profile.rimPos.z + Math.sin(elapsed * 0.5) * 0.8;
  }

  getProfile() {
    const region = this.state.getActiveRegion?.();
    const chamber = this.state.getActiveChamber?.();
    const runtime = this.state.get().runtime || {};
    const field = runtime.activeChemistryFields?.[0] || 'neutral';
    const bossCount = this.state.getActiveRegionBosses?.().length || 0;
    const rivalCount = this.state.getActiveRivalEncounters?.().length || 0;

    const derivedMood = runtime.derivedCoreMood || 'neutral';
    const traversalBias = runtime.derivedTraversalBias || 'balanced';
    const pressureBias = runtime.derivedPressureBias || 'stable';

    const regionText = String(region?.name || '').toLowerCase();
    const chamberText = String(chamber?.name || '').toLowerCase();
    const fieldText = String(field || '').toLowerCase();
    const moodText = String(derivedMood || '').toLowerCase();
    const traversalText = String(traversalBias || '').toLowerCase();
    const pressureText = String(pressureBias || '').toLowerCase();

    const profile = {
      background: 0x07111f,
      fogColor: 0x091523,
      fogNear: 36,
      fogFar: 120,

      ambientColor: 0x8aa0c0,
      ambientIntensity: 1.12,

      keyColor: 0xc7d7ff,
      keyIntensity: 1.08,
      keyPos: { x: 18, y: 34, z: 12 },

      rimColor: 0x59d3ff,
      rimIntensity: 0.35,
      rimPos: { x: -14, y: 10, z: -18 }
    };

    if (regionText.includes('grave')) {
      profile.background = 0x0a1024;
      profile.fogColor = 0x181437;
      profile.ambientColor = 0x9e9be8;
      profile.ambientIntensity = 0.9;
      profile.keyColor = 0xa18cff;
      profile.keyIntensity = 0.88;
      profile.rimColor = 0xcab8ff;
      profile.rimIntensity = 0.24;
      profile.fogNear = 28;
      profile.fogFar = 92;
    } else if (regionText.includes('signal') || regionText.includes('octave')) {
      profile.background = 0x071a24;
      profile.fogColor = 0x0b2f39;
      profile.ambientColor = 0x9ff6ef;
      profile.ambientIntensity = 1.18;
      profile.keyColor = 0x87fff3;
      profile.keyIntensity = 1.15;
      profile.rimColor = 0x62dfff;
      profile.rimIntensity = 0.42;
    } else if (regionText.includes('host') || regionText.includes('bloom')) {
      profile.background = 0x0b1a14;
      profile.fogColor = 0x173322;
      profile.ambientColor = 0x9fe6bb;
      profile.ambientIntensity = 1.06;
      profile.keyColor = 0x91f0b1;
      profile.keyIntensity = 0.96;
      profile.rimColor = 0x71d6a0;
      profile.rimIntensity = 0.28;
    } else if (
      regionText.includes('helix') ||
      regionText.includes('choir') ||
      regionText.includes('confluence')
    ) {
      profile.background = 0x071523;
      profile.fogColor = 0x11314e;
      profile.ambientColor = 0xb0dfff;
      profile.ambientIntensity = 1.16;
      profile.keyColor = 0xd2ebff;
      profile.keyIntensity = 1.12;
      profile.rimColor = 0x87d9ff;
      profile.rimIntensity = 0.4;
    }

    if (moodText.includes('grave')) {
      profile.ambientIntensity -= 0.07;
      profile.rimIntensity -= 0.03;
      profile.fogNear -= 2;
      profile.fogFar -= 5;
    }

    if (moodText.includes('signal')) {
      profile.keyIntensity += 0.08;
      profile.rimIntensity += 0.06;
    }

    if (moodText.includes('bloom')) {
      profile.ambientIntensity += 0.07;
      profile.keyColor = 0xa6ffc1;
    }

    if (moodText.includes('pressure')) {
      profile.keyIntensity += 0.06;
      profile.fogNear -= 2;
    }

    if (chamberText.includes('grave')) {
      profile.fogNear -= 4;
      profile.fogFar -= 8;
      profile.rimIntensity -= 0.04;
    }

    if (chamberText.includes('signal') || chamberText.includes('octave')) {
      profile.keyIntensity += 0.08;
      profile.rimIntensity += 0.05;
    }

    if (
      fieldText.includes('collapse') ||
      fieldText.includes('grave') ||
      fieldText.includes('memory')
    ) {
      profile.ambientIntensity -= 0.08;
      profile.fogNear -= 2;
      profile.fogFar -= 6;
    }

    if (
      fieldText.includes('signal') ||
      fieldText.includes('reson') ||
      fieldText.includes('octave')
    ) {
      profile.keyIntensity += 0.06;
      profile.rimIntensity += 0.08;
    }

    if (
      fieldText.includes('nursery') ||
      fieldText.includes('host') ||
      fieldText.includes('bloom')
    ) {
      profile.ambientIntensity += 0.05;
    }

    if (traversalText.includes('precision')) {
      profile.keyIntensity += 0.05;
      profile.rimIntensity += 0.04;
    }

    if (traversalText.includes('growth')) {
      profile.ambientIntensity += 0.05;
    }

    if (traversalText.includes('aggressive')) {
      profile.keyIntensity += 0.08;
    }

    if (pressureText.includes('heavy')) {
      profile.fogNear -= 3;
      profile.fogFar -= 7;
    }

    if (pressureText.includes('responsive')) {
      profile.rimIntensity += 0.05;
    }

    if (pressureText.includes('volatile')) {
      profile.keyIntensity += 0.08;
      profile.rimIntensity += 0.07;
    }

    if (bossCount > 0) {
      profile.keyIntensity += bossCount * 0.09;
      profile.fogNear -= bossCount * 1.5;
      profile.fogFar -= bossCount * 2.5;
      profile.rimIntensity += bossCount * 0.03;
    }

    if (rivalCount > 0) {
      profile.rimIntensity += rivalCount * 0.05;
      profile.keyPos.x += rivalCount * 0.8;
      profile.rimPos.z -= rivalCount * 0.7;
    }

    return profile;
  }
}