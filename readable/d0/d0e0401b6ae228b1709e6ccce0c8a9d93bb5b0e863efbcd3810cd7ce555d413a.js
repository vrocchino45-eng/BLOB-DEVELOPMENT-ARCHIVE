import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class PlayerCoreSystem {
  constructor(state, scene) {
    this.state = state;
    this.scene = scene;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0x9ff5d7,
        emissive: 0x39caa9,
        emissiveIntensity: 0.28,
        roughness: 0.4,
        metalness: 0.05,
        transparent: true,
        opacity: 0.95
      })
    );
    this.group.add(this.mesh);

    this.outerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.05, 12, 48),
      new THREE.MeshBasicMaterial({
        color: 0x8ffff0,
        transparent: true,
        opacity: 0.22
      })
    );
    this.outerHalo.rotation.x = Math.PI / 2;
    this.group.add(this.outerHalo);

    this.forwardMarker = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.52, 10),
      new THREE.MeshStandardMaterial({
        color: 0xe8fff8,
        emissive: 0x67f0cf,
        emissiveIntensity: 0.42,
        roughness: 0.28,
        metalness: 0.14,
        transparent: true,
        opacity: 0.96
      })
    );
    this.forwardMarker.rotation.x = Math.PI / 2;
    this.forwardMarker.position.set(0, 0, 0.98);
    this.group.add(this.forwardMarker);

    this.rearMarker = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.24, 8),
      new THREE.MeshStandardMaterial({
        color: 0xb7fff0,
        emissive: 0x31d4b0,
        emissiveIntensity: 0.2,
        roughness: 0.35,
        metalness: 0.08,
        transparent: true,
        opacity: 0.72
      })
    );
    this.rearMarker.rotation.x = -Math.PI / 2;
    this.rearMarker.position.set(0, 0, -0.92);
    this.group.add(this.rearMarker);

    this.spikes = [];
    this.ensureSpikes(4);

    this.group.position.set(0, 1.1, 0);

    this.moveIntent = new THREE.Vector2();
    this.moveScale = 1;

    this.lookYaw = 0;
    this.lookPitch = 0;
    this.verticalRise = 0;
    this.verticalFall = 0;
    this.burstActive = false;

    this.pulse = { active: false, timer: 0, mode: 'standard_pulse' };
    this.abilityEvent = null;

    this.corkState = {
      active: false,
      direction: 'forward',
      timer: 0,
      duration: 0.46,
      spinRate: 0,
      tiltX: 0,
      tiltZ: 0
    };

    this.flipState = {
      active: false,
      direction: 'forward',
      timer: 0,
      duration: 0.42,
      spinRate: 0,
      axis: 'x'
    };

    this.visualProfile = getDefaultVisualProfile();
  }

  setMoveIntent(x, z, scale = 1) {
    this.moveIntent.set(x, z);
    this.moveScale = scale;
  }

  setPosition(x, y, z) {
    this.group.position.set(x, y, z);
  }

  applyCoreProfile() {
    const growth = this.state.getResolvedGrowthState?.();
    const path = this.state.getResolvedArchetypePath?.();
    const abilities = this.state.getResolvedPlayerAbilities?.() || [];
    const region = this.state.getActiveRegion?.();
    const runtime = this.state.get()?.runtime || {};

    const profile = resolveCoreVisualProfile(growth, path, abilities, region, runtime);
    const progressionScaleMultiplier = getProgressionScaleMultiplier(this.state);
    const coreVisualGrowth = this.state.getCoreVisualGrowthModel?.() || null;
    const visualChannels = coreVisualGrowth?.channels || {};

    profile.coreScale *= progressionScaleMultiplier * (1 + Number(visualChannels.mass || 0) * 0.06);
    profile.haloScale *= Math.max(0.85, progressionScaleMultiplier * 0.96) * (1 + Number(visualChannels.resonance || 0) * 0.08);
    profile.spikeRadius *= Math.max(0.9, progressionScaleMultiplier * 0.94) * (1 + Number(visualChannels.pressure || 0) * 0.08);
    profile.spikeScale *= Math.max(0.9, progressionScaleMultiplier * 0.92) * (1 + Number(visualChannels.pressure || 0) * 0.08);
    profile.forwardMarkerDistance *= Math.max(0.9, progressionScaleMultiplier * 0.96);
    profile.rearMarkerDistance *= Math.max(0.9, progressionScaleMultiplier * 0.96);

    this.visualProfile = profile;
    this.group.position.y = Math.max(
      this.group.position.y,
      1.1 + Math.max(0, profile.coreScale - 1) * 0.18
    );

    this.mesh.material.color.setHex(profile.coreColor);
    this.mesh.material.emissive.setHex(profile.coreEmissive);
    this.mesh.material.emissiveIntensity = profile.coreEmissiveIntensity;
    this.mesh.material.roughness = profile.coreRoughness;
    this.mesh.material.metalness = profile.coreMetalness;
    this.mesh.material.opacity = profile.coreOpacity;
    this.mesh.scale.setScalar(profile.coreScale);

    this.outerHalo.material.color.setHex(profile.haloColor);
    this.outerHalo.material.opacity = profile.haloOpacity;
    this.outerHalo.scale.setScalar(profile.haloScale);

    this.forwardMarker.material.color.setHex(profile.forwardMarkerColor);
    this.forwardMarker.material.emissive.setHex(profile.forwardMarkerEmissive);
    this.forwardMarker.material.emissiveIntensity =
      profile.forwardMarkerEmissiveIntensity;
    this.forwardMarker.position.set(0, 0, profile.forwardMarkerDistance);
    this.forwardMarker.scale.setScalar(profile.forwardMarkerScale);

    this.rearMarker.material.color.setHex(profile.rearMarkerColor);
    this.rearMarker.material.emissive.setHex(profile.rearMarkerEmissive);
    this.rearMarker.material.emissiveIntensity =
      profile.rearMarkerEmissiveIntensity;
    this.rearMarker.position.set(0, 0, -profile.rearMarkerDistance);
    this.rearMarker.scale.setScalar(profile.rearMarkerScale);

    this.ensureSpikes(profile.spikeCount);
    this.spikes.forEach((mesh) => {
      mesh.material.color.setHex(profile.spikeColor);
      mesh.material.emissive.setHex(profile.spikeEmissive);
      mesh.material.emissiveIntensity = profile.spikeEmissiveIntensity;
      mesh.material.opacity = profile.spikeOpacity;
      mesh.visible = profile.spikeCount > 0;
      mesh.scale.setScalar(profile.spikeScale);
    });
  }

  triggerPulse() {
    const modifiers = this.state.get()?.runtime?.gameplayModifiers || {};
    const pulseMultiplier = Number(modifiers.pulseMultiplier || 1);

    this.pulse.active = true;
    this.pulse.timer = 0.32 * pulseMultiplier;
    this.pulse.mode = this.state.get().core.pulseProfile || 'standard_pulse';
  }

  triggerAbility(kind) {
    const text = String(kind || '').toLowerCase();

    if (text === 'pulse') {
      this.triggerPulse();
    }

    this.abilityEvent = {
      kind: text,
      position: this.group.position.clone(),
      timestamp: performance.now()
    };
  }

  consumeAbilityEvent() {
    const event = this.abilityEvent;
    this.abilityEvent = null;
    return event;
  }

  update(dt) {
    const runtime = this.state.get()?.runtime || {};
    const modifiers = runtime.gameplayModifiers || {};
    const profile = this.visualProfile || getDefaultVisualProfile();
    const inputFrame = runtime.inputFrame || {};

    this.consumeInputFrame(inputFrame);

    const moveMultiplier = Number(modifiers.moveMultiplier || 1);
    const drag = Number(modifiers.drag || 0);

    const bodySpeedWeight =
      profile.coreScale > 1
        ? Math.max(0.82, 1 - (profile.coreScale - 1) * 0.12)
        : Math.min(1.08, 1 + (1 - profile.coreScale) * 0.08);

    const burstMultiplier = this.burstActive ? 1.65 : 1;

    const speed =
      6 *
      (this.state.get().core.runtimeSpeed || 1) *
      profile.moveSpeedMultiplier *
      getTraversalSpeedMultiplier(runtime.derivedTraversalBias) *
      moveMultiplier *
      bodySpeedWeight *
      burstMultiplier;

    const dir = new THREE.Vector3(this.moveIntent.x, 0, this.moveIntent.y);

    if (dir.lengthSq() > 0) {
      dir.normalize().multiplyScalar(speed * dt * this.moveScale * (1 - drag));
      this.group.position.add(dir);
    }

    this.applyVerticalMovement(dt, runtime, profile);
    this.applyLookRotation(dt);
    this.updateStunts(dt);

    return this.group.position.clone();
  }

  applyVerticalMovement(dt, runtime, profile) {
    const modifiers = runtime.gameplayModifiers || {};
    const moveMultiplier = Number(modifiers.moveMultiplier || 1);
    const drag = Number(modifiers.drag || 0);
    const verticalIntent = Math.max(-1, Math.min(1, this.verticalRise - this.verticalFall));

    if (Math.abs(verticalIntent) < 0.001) return;

    const verticalSpeed =
      4.8 *
      (this.state.get().core.runtimeSpeed || 1) *
      profile.moveSpeedMultiplier *
      moveMultiplier *
      (this.burstActive ? 1.22 : 1);

    this.group.position.y += verticalIntent * verticalSpeed * dt * (1 - drag * 0.5);
    this.group.position.y = THREE.MathUtils.clamp(this.group.position.y, 0.45, 18);
  }

  applyLookRotation(dt) {
    if (Math.abs(this.lookYaw) > 0.001) {
      this.group.rotation.y -= this.lookYaw * dt * 2.2;
    }
  }

  updateStunts(dt) {
    if (this.corkState.active) {
      this.corkState.timer -= dt;
      const t = 1 - Math.max(this.corkState.timer, 0) / this.corkState.duration;
      const envelope = Math.sin(t * Math.PI);

      this.group.rotation.y += this.corkState.spinRate * dt;
      this.group.rotation.z = THREE.MathUtils.lerp(
        this.group.rotation.z,
        this.corkState.tiltZ * envelope,
        0.28
      );
      this.group.rotation.x = THREE.MathUtils.lerp(
        this.group.rotation.x,
        this.corkState.tiltX * envelope,
        0.24
      );

      if (this.corkState.timer <= 0) {
        this.corkState.active = false;
      }
    } else {
      this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 0, 0.12);
    }

    if (this.flipState.active) {
      this.flipState.timer -= dt;
      const amount = this.flipState.spinRate * dt;

      if (this.flipState.axis === 'x') {
        this.group.rotation.x += amount;
      } else {
        this.group.rotation.z += amount;
      }

      if (this.flipState.timer <= 0) {
        this.flipState.active = false;
      }
    } else if (!this.corkState.active) {
      this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, 0, 0.1);
    }
  }

  updatePulse(dt) {
    const runtime = this.state.get()?.runtime || {};
    const modifiers = runtime.gameplayModifiers || {};

    if (this.pulse.active) {
      this.pulse.timer -= dt;
      if (this.pulse.timer <= 0) this.pulse.active = false;
    }

    const elapsed = performance.now() * 0.001;
    this.animateVisuals(dt, elapsed);

    const pulseWindow = 0.32 * Number(modifiers.pulseMultiplier || 1);

    return {
      active: this.pulse.active,
      mode: this.pulse.mode,
      progress:
        this.pulse.active && pulseWindow > 0 ? this.pulse.timer / pulseWindow : 0
    };
  }

  animateVisuals(dt, elapsed) {
    const runtime = this.state.get()?.runtime || {};
    const modifiers = runtime.gameplayModifiers || {};
    const profile = this.visualProfile || getDefaultVisualProfile();

    const pulseBoost = this.pulse.active
      ? 1 + (this.pulse.timer / Math.max(0.001, 0.32)) * 0.22
      : 1;

    const burstBoost = this.burstActive ? 0.08 : 0;
    const bodyMassFactor = Math.max(0.75, Math.min(1.4, profile.coreScale));
    const moodText = String(runtime.derivedCoreMood || 'neutral').toLowerCase();
    const pressureText = String(runtime.derivedPressureBias || 'stable').toLowerCase();
    const stability = Number(modifiers.stability || 0);
    const volatility = Number(modifiers.volatility || 0);
    const visualGrowth = this.state.getCoreVisualGrowthModel?.() || null;
    const channels = visualGrowth?.channels || {};

    this.outerHalo.rotation.z += dt * (profile.haloSpin + volatility * 0.4 + burstBoost);

    const inputPitch = THREE.MathUtils.clamp(this.lookPitch, -1, 1) * 0.14;
    const lateralLean = THREE.MathUtils.clamp(this.moveIntent.x, -1, 1) * -0.18;
    const forwardLean = THREE.MathUtils.clamp(this.moveIntent.y, -1, 1) * -0.16;
    const riseLean = THREE.MathUtils.clamp(this.verticalRise - this.verticalFall, -1, 1) * 0.08;

    if (!this.flipState.active && !this.corkState.active) {
      this.group.rotation.x = THREE.MathUtils.lerp(
        this.group.rotation.x,
        forwardLean + riseLean,
        0.12
      );
      this.group.rotation.z = THREE.MathUtils.lerp(
        this.group.rotation.z,
        lateralLean,
        0.12
      );
    }

    this.outerHalo.scale.setScalar(
      profile.haloScale *
        pulseBoost *
        (1 + stability * 0.06) *
        (0.96 + bodyMassFactor * 0.04) *
        (this.burstActive ? 1.05 : 1)
    );

    this.mesh.scale.setScalar(
      profile.coreScale *
        (1 +
          Math.sin(elapsed * profile.coreBobSpeed) *
            ((profile.coreBobAmount + volatility * 0.01 + burstBoost * 0.2) /
              Math.max(0.9, bodyMassFactor * 0.9)))
    );

    this.forwardMarker.rotation.z += dt * (0.6 + burstBoost * 2.5);
    this.forwardMarker.rotation.y += dt * 0.25;

    this.spikes.forEach((mesh, index) => {
      const angle =
        (Math.PI * 2 * index) / Math.max(this.spikes.length, 1) +
        elapsed * (profile.spikeOrbitSpeed + volatility * 0.3 + burstBoost * 1.4);

      const radius =
        profile.spikeRadius *
        pulseBoost *
        (1 + stability * 0.04) *
        (this.burstActive ? 1.04 : 1);

      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(elapsed * profile.spikeBobSpeed + index * 0.6) *
          (profile.spikeBobAmount + volatility * 0.02 + burstBoost * 0.12),
        Math.sin(angle) * radius
      );
      mesh.rotation.x += dt * (profile.spikeRotX + volatility * 0.25);
      mesh.rotation.y += dt * (profile.spikeRotY + volatility * 0.2);
    });

    const pressureBoost =
      pressureText.includes('volatile')
        ? 0.08
        : pressureText.includes('heavy')
          ? 0.04
          : 0;

    const moodBoost =
      moodText.includes('signal')
        ? 0.06
        : moodText.includes('pressure')
          ? 0.05
          : moodText.includes('grave')
            ? 0.03
            : moodText.includes('bloom')
              ? 0.02
              : 0;

    this.mesh.material.emissiveIntensity =
      profile.coreEmissiveIntensity +
      (this.pulse.active ? 0.16 : 0) +
      moodBoost +
      pressureBoost +
      stability * 0.05 +
      Number(channels.resonance || 0) * 0.08 +
      Number(channels.bloom || 0) * 0.05 +
      (this.burstActive ? 0.08 : 0);

    this.outerHalo.material.opacity =
      profile.haloOpacity +
      (this.pulse.active ? 0.08 : 0) +
      (moodText.includes('signal') ? 0.03 : 0) +
      volatility * 0.03 +
      Number(channels.structure || 0) * 0.06 +
      Number(channels.memory || 0) * 0.03 +
      (this.burstActive ? 0.04 : 0);

    this.forwardMarker.material.emissiveIntensity =
      profile.forwardMarkerEmissiveIntensity +
      (this.burstActive ? 0.12 : 0) +
      (this.pulse.active ? 0.08 : 0);

    this.rearMarker.material.emissiveIntensity =
      profile.rearMarkerEmissiveIntensity +
      (this.burstActive ? 0.04 : 0);

    this.forwardMarker.position.z = profile.forwardMarkerDistance + inputPitch * 0.08;
    this.rearMarker.position.z = -profile.rearMarkerDistance + inputPitch * 0.03;
  }

  consumeInputFrame(inputFrame) {
    const move = inputFrame.move || {};
    const look = inputFrame.look || {};
    const vertical = inputFrame.vertical || {};

    this.setMoveIntent(Number(move.x || 0), Number(move.z || 0), 1);

    this.lookYaw = Number(look.yaw || 0);
    this.lookPitch = Number(look.pitch || 0);

    this.verticalRise = Number(vertical.rise || 0);
    this.verticalFall = Number(vertical.fall || 0);
    this.burstActive = !!inputFrame.burst;

    if (inputFrame.interactPulse) {
      this.triggerAbility('pulse');
    }
    if (inputFrame.vacuum) {
      this.triggerAbility('vacuum');
    }
    if (inputFrame.blade) {
      this.triggerAbility('blade');
    }
    if (inputFrame.shield) {
      this.triggerAbility('shield');
    }

    if (inputFrame.cork && !this.corkState.active && !this.flipState.active) {
      this.startCork(inputFrame.cork);
    }

    if (inputFrame.flip && !this.flipState.active && !this.corkState.active) {
      this.startFlip(inputFrame.flip);
    }
  }

  startCork(direction) {
    const dir = String(direction || 'forward').toLowerCase();

    this.corkState.active = true;
    this.corkState.direction = dir;
    this.corkState.timer = this.corkState.duration;
    this.corkState.spinRate = dir === 'left' ? 7.8 : dir === 'right' ? -7.8 : 6.8;
    this.corkState.tiltZ = dir === 'left' ? 0.85 : dir === 'right' ? -0.85 : 0;
    this.corkState.tiltX = dir === 'forward' ? -0.65 : dir === 'backward' ? 0.65 : 0;
  }

  startFlip(direction) {
    const dir = String(direction || 'forward').toLowerCase();
    const sideways = dir === 'left' || dir === 'right';

    this.flipState.active = true;
    this.flipState.direction = dir;
    this.flipState.timer = this.flipState.duration;
    this.flipState.axis = sideways ? 'z' : 'x';

    if (dir === 'forward') this.flipState.spinRate = -10.2;
    else if (dir === 'backward') this.flipState.spinRate = 10.2;
    else if (dir === 'left') this.flipState.spinRate = 9.2;
    else this.flipState.spinRate = -9.2;
  }

  ensureSpikes(count) {
    while (this.spikes.length > count) {
      const mesh = this.spikes.pop();
      this.group.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.spikes.length < count) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12, 0),
        new THREE.MeshStandardMaterial({
          color: 0xb6fff1,
          emissive: 0x3ac9ad,
          emissiveIntensity: 0.2,
          roughness: 0.4,
          metalness: 0.08,
          transparent: true,
          opacity: 0.68
        })
      );
      this.group.add(mesh);
      this.spikes.push(mesh);
    }
  }
}

function resolveCoreVisualProfile(growth, path, abilities, region, runtime) {
  const profile = getDefaultVisualProfile();

  const growthText = [
    growth?.stateName,
    growth?.stageBand,
    growth?.abilityBias,
    growth?.chemistryBias,
    growth?.shadowRisk,
    growth?.behavioralShift
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const pathText = [
    path?.pathName,
    path?.rpgEcho,
    path?.worldLogic,
    path?.chemistryBias,
    ...(path?.favoredVerbs || [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const abilityText = abilities
    .map((item) =>
      [
        item?.abilityName,
        item?.primaryPath,
        item?.chemistryBasis,
        ...(item?.verbs || []),
        item?.combatRole,
        item?.traversalRole,
        item?.effect,
        item?.input
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const regionText = String(region?.name || '').toLowerCase();
  const moodText = String(runtime?.derivedCoreMood || 'neutral').toLowerCase();
  const traversalText = String(runtime?.derivedTraversalBias || 'balanced').toLowerCase();
  const pressureText = String(runtime?.derivedPressureBias || 'stable').toLowerCase();

  if (growthText.includes('seed') || growthText.includes('dormant')) {
    profile.coreScale = 0.94;
    profile.haloScale = 0.92;
    profile.spikeCount = 3;
    profile.coreColor = 0xa8f6d7;
    profile.coreEmissive = 0x2bb58e;
    profile.coreBobAmount = 0.018;
  }

  if (
    growthText.includes('host') ||
    growthText.includes('expanded') ||
    growthText.includes('choir')
  ) {
    profile.coreScale = 1.16;
    profile.haloScale = 1.18;
    profile.spikeCount = 5;
    profile.spikeRadius = 1.44;
    profile.coreColor = 0xc7f4ff;
    profile.coreEmissive = 0x58b4ff;
    profile.coreBobAmount = 0.03;
  }

  if (
    pathText.includes('breaker') ||
    abilityText.includes('blade') ||
    abilityText.includes('cut')
  ) {
    profile.coreColor = 0xffc99f;
    profile.coreEmissive = 0xff8a42;
    profile.haloColor = 0xffb36d;
    profile.spikeColor = 0xffc27f;
    profile.spikeEmissive = 0xff7d32;
    profile.spikeCount = Math.max(profile.spikeCount, 5);
    profile.spikeRadius = 1.5;
    profile.haloSpin = 1.1;
    profile.coreYawSpin = 0.18;
    profile.moveSpeedMultiplier = 1.04;
    profile.forwardMarkerColor = 0xffefc8;
    profile.forwardMarkerEmissive = 0xff9b54;
  } else if (
    pathText.includes('weaver') ||
    pathText.includes('binder') ||
    abilityText.includes('vacuum') ||
    abilityText.includes('gather')
  ) {
    profile.coreColor = 0x9fe0ff;
    profile.coreEmissive = 0x3a9bff;
    profile.haloColor = 0x83d2ff;
    profile.spikeCount = Math.max(profile.spikeCount, 4);
    profile.forwardMarkerColor = 0xd9f4ff;
    profile.forwardMarkerEmissive = 0x5caeff;
  } else if (
    pathText.includes('choir') ||
    pathText.includes('signal') ||
    abilityText.includes('pulse') ||
    abilityText.includes('reson')
  ) {
    profile.coreColor = 0x98fff0;
    profile.coreEmissive = 0x28ddb8;
    profile.haloColor = 0x5effea;
    profile.spikeColor = 0x8affef;
    profile.spikeEmissive = 0x22cfa7;
    profile.haloSpin = 1.45;
    profile.spikeOrbitSpeed = 0.75;
    profile.coreYawSpin = 0.12;
    profile.moveSpeedMultiplier = 1.05;
    profile.forwardMarkerColor = 0xe8fffb;
    profile.forwardMarkerEmissive = 0x52f5df;
  } else if (
    pathText.includes('witness') ||
    pathText.includes('grave') ||
    growthText.includes('memory')
  ) {
    profile.coreColor = 0xcab8ff;
    profile.coreEmissive = 0x7956ff;
    profile.haloColor = 0xa78dff;
    profile.spikeColor = 0xc2b4ff;
    profile.spikeEmissive = 0x7c64df;
    profile.haloOpacity = 0.18;
    profile.spikeCount = Math.max(profile.spikeCount, 3);
    profile.coreBobSpeed = 1.4;
    profile.coreBobAmount = 0.015;
    profile.forwardMarkerColor = 0xf1eaff;
    profile.forwardMarkerEmissive = 0x9a80ff;
  }

  if (moodText.includes('grave')) {
    profile.coreColor = shiftToward(profile.coreColor, 0xd4c7ff);
    profile.coreEmissive = shiftToward(profile.coreEmissive, 0x7e67e5);
    profile.haloColor = shiftToward(profile.haloColor, 0xb59eff);
    profile.haloOpacity -= 0.02;
    profile.coreBobSpeed *= 0.8;
    profile.coreRoughness = 0.48;
  }

  if (moodText.includes('signal')) {
    profile.coreColor = shiftToward(profile.coreColor, 0x9bfff8);
    profile.coreEmissive = shiftToward(profile.coreEmissive, 0x21e9cf);
    profile.haloColor = shiftToward(profile.haloColor, 0x72fff4);
    profile.haloSpin += 0.18;
    profile.spikeOrbitSpeed += 0.12;
  }

  if (moodText.includes('bloom')) {
    profile.coreColor = shiftToward(profile.coreColor, 0xb7ffd1);
    profile.coreEmissive = shiftToward(profile.coreEmissive, 0x5bd88b);
    profile.haloColor = shiftToward(profile.haloColor, 0x8dffb2);
    profile.coreScale += 0.03;
    profile.haloScale += 0.04;
    profile.coreBobAmount += 0.008;
  }

  if (moodText.includes('pressure')) {
    profile.coreColor = shiftToward(profile.coreColor, 0xffd39d);
    profile.coreEmissive = shiftToward(profile.coreEmissive, 0xff9847);
    profile.haloColor = shiftToward(profile.haloColor, 0xffb770);
    profile.spikeCount = Math.max(profile.spikeCount, 5);
    profile.spikeScale += 0.06;
    profile.coreYawSpin += 0.08;
  }

  if (traversalText.includes('precision')) {
    profile.moveSpeedMultiplier += 0.02;
  }

  if (traversalText.includes('growth')) {
    profile.haloScale += 0.03;
    profile.spikeRadius += 0.05;
    profile.coreBobAmount += 0.005;
  }

  if (traversalText.includes('aggressive')) {
    profile.spikeRadius += 0.08;
    profile.spikeScale += 0.05;
    profile.moveSpeedMultiplier += 0.03;
  }

  if (pressureText.includes('heavy')) {
    profile.coreScale += 0.02;
    profile.coreRoughness += 0.06;
  }

  if (pressureText.includes('responsive')) {
    profile.haloSpin += 0.08;
  }

  if (pressureText.includes('volatile')) {
    profile.haloSpin += 0.14;
    profile.spikeOrbitSpeed += 0.12;
    profile.coreBobAmount += 0.006;
  }

  if (regionText.includes('grave')) {
    profile.haloOpacity -= 0.02;
  }

  if (regionText.includes('signal')) {
    profile.haloSpin += 0.22;
  }

  if (regionText.includes('helix') || regionText.includes('choir')) {
    profile.spikeOrbitSpeed += 0.1;
  }

  return profile;
}

function getTraversalSpeedMultiplier(traversalBias) {
  const text = String(traversalBias || '').toLowerCase();

  if (text.includes('precision')) return 1.03;
  if (text.includes('growth')) return 0.98;
  if (text.includes('aggressive')) return 1.06;
  return 1;
}

function getScaleRangeFromModel(scaleModel) {
  if (!scaleModel) {
    return { min: 1, max: 1 };
  }

  const min = Number(scaleModel.localMeshScaleMin);
  const max = Number(scaleModel.localMeshScaleMax);

  return {
    min: Number.isFinite(min) && min > 0 ? min : 1,
    max:
      Number.isFinite(max) && max > 0
        ? max
        : Number.isFinite(min) && min > 0
          ? min
          : 1
  };
}

function getProgressionScaleMultiplier(state) {
  const progression = state.getProgressionState?.() || {};
  const ratio = Number(progression.growthProgressRatio || 0);

  const currentScaleModel = state.getResolvedCoreScaleModel?.() || null;
  const nextScaleModel = state.getResolvedNextCoreScaleModel?.() || null;

  const currentRange = getScaleRangeFromModel(currentScaleModel);
  const nextRange = getScaleRangeFromModel(nextScaleModel);

  const currentBase =
    currentRange.min + (currentRange.max - currentRange.min) * Math.max(0, Math.min(1, ratio));

  const nextBase = nextScaleModel ? nextRange.min : currentRange.max;

  const blended = nextScaleModel
    ? THREE.MathUtils.lerp(currentBase, nextBase, Math.max(0, Math.min(1, ratio * 0.35)))
    : currentBase;

  return Math.max(0.1, blended);
}

function getDefaultVisualProfile() {
  return {
    coreColor: 0x9ff5d7,
    coreEmissive: 0x39caa9,
    coreEmissiveIntensity: 0.28,
    coreScale: 1,
    coreRoughness: 0.4,
    coreMetalness: 0.05,
    coreOpacity: 0.95,
    coreYawSpin: 0,
    coreBobSpeed: 2.0,
    coreBobAmount: 0.025,

    haloColor: 0x8ffff0,
    haloOpacity: 0.22,
    haloScale: 1,
    haloSpin: 0.8,

    forwardMarkerColor: 0xe8fff8,
    forwardMarkerEmissive: 0x67f0cf,
    forwardMarkerEmissiveIntensity: 0.42,
    forwardMarkerScale: 1,
    forwardMarkerDistance: 0.98,

    rearMarkerColor: 0xb7fff0,
    rearMarkerEmissive: 0x31d4b0,
    rearMarkerEmissiveIntensity: 0.2,
    rearMarkerScale: 1,
    rearMarkerDistance: 0.92,

    spikeCount: 4,
    spikeColor: 0xb6fff1,
    spikeEmissive: 0x3ac9ad,
    spikeEmissiveIntensity: 0.2,
    spikeOpacity: 0.68,
    spikeScale: 1,
    spikeRadius: 1.28,
    spikeOrbitSpeed: 0.55,
    spikeBobSpeed: 1.25,
    spikeBobAmount: 0.08,
    spikeRotX: 0.45,
    spikeRotY: 0.65,

    moveSpeedMultiplier: 1
  };
}

function shiftToward(fromHex, toHex) {
  const a = new THREE.Color(fromHex);
  const b = new THREE.Color(toHex);
  a.lerp(b, 0.35);
  return a.getHex();
}
