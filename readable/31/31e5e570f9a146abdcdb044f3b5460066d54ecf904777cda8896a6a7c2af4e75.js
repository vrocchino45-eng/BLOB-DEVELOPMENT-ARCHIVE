import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class CameraSystem {
  constructor(mountEl, state) {
    this.mountEl = mountEl;
    this.state = state;

    this.camera = new THREE.PerspectiveCamera(
      55,
      (mountEl.clientWidth || window.innerWidth) /
        (mountEl.clientHeight || window.innerHeight),
      0.1,
      1000
    );

    this.lookTarget = new THREE.Vector3(0, 1, 0);
    this.desiredPosition = new THREE.Vector3(0, 18, 22);

    this.currentYaw = 0;
    this.currentPitch = -0.18;

    this.cameraModes = ['True First', 'Third', 'Aerial', 'World'];

    this.camera.position.copy(this.desiredPosition);
    this.camera.lookAt(this.lookTarget);
  }

  onResize(w, h) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  cycleMode() {
    const current = this.state.get();
    const mode = current.camera?.mode || 'World';
    const idx = this.cameraModes.findIndex(
      (item) => item.toLowerCase() === String(mode).toLowerCase()
    );
    const nextMode =
      this.cameraModes[(idx + 1 + this.cameraModes.length) % this.cameraModes.length];

    this.state.patch({
      camera: {
        ...current.camera,
        mode: nextMode
      }
    });
  }

  setModeByName(modeName) {
    const current = this.state.get();
    this.state.patch({
      camera: {
        ...current.camera,
        mode: modeName
      }
    });
  }

  update(playerPos) {
    const s = this.state.get();
    const region = this.state.getActiveRegion?.();
    const field = s.runtime?.activeChemistryFields?.[0] || 'neutral';
    const pulseState = s.runtime?.pulseState || 'idle';
    const cameraMode = s.camera?.mode || 'World';

    const derivedMood = s.runtime?.derivedCoreMood || 'neutral';
    const traversalBias = s.runtime?.derivedTraversalBias || 'balanced';
    const pressureBias = s.runtime?.derivedPressureBias || 'stable';
    const inputFrame = s.runtime?.inputFrame || {};
    const look = inputFrame.look || {};
    const move = inputFrame.move || {};

    const profile = getCameraProfile(
      region,
      field,
      pulseState,
      cameraMode,
      derivedMood,
      traversalBias,
      pressureBias
    );

    const moveX = Number(move.x || 0);
    const moveZ = Number(move.z || 0);
    const moveMag = Math.hypot(moveX, moveZ);

    const lookYaw = Number(look.yaw || 0);
    const lookPitch = Number(look.pitch || 0);

    this.currentYaw -= lookYaw * profile.lookYawSpeed;
    this.currentPitch -= lookPitch * profile.lookPitchSpeed;
    this.currentPitch = THREE.MathUtils.clamp(
      this.currentPitch,
      profile.minPitch,
      profile.maxPitch
    );

    const moveAngle = moveMag > 0.08 ? Math.atan2(moveX, moveZ) : this.currentYaw;

    const dynamicYaw = profile.dynamicFollow
      ? THREE.MathUtils.lerp(this.currentYaw, moveAngle, profile.dynamicYawLerp)
      : this.currentYaw;

    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, profile.fov, 0.08);
    this.camera.updateProjectionMatrix();

    if (profile.mode === 'first') {
      this.updateFirstPerson(playerPos, profile, dynamicYaw);
      return;
    }

    if (profile.mode === 'third') {
      this.updateThirdPerson(playerPos, profile, dynamicYaw, moveX, moveZ);
      return;
    }

    if (profile.mode === 'aerial') {
      this.updateAerial(playerPos, profile, dynamicYaw, moveX, moveZ);
      return;
    }

    this.updateWorld(playerPos, profile);
  }

  updateFirstPerson(playerPos, profile, yaw) {
    const eyeHeight = profile.lookHeight;
    const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));

    this.desiredPosition.set(
      playerPos.x,
      playerPos.y + eyeHeight,
      playerPos.z
    );

    this.camera.position.lerp(this.desiredPosition, profile.followLerp);

    this.lookTarget.set(
      this.camera.position.x + forward.x * 8,
      this.camera.position.y + Math.sin(this.currentPitch) * 5,
      this.camera.position.z + forward.z * 8
    );

    this.camera.lookAt(this.lookTarget);
  }

  updateThirdPerson(playerPos, profile, yaw, moveX, moveZ) {
    const lookAheadX = moveX * profile.lookAhead;
    const lookAheadZ = moveZ * profile.lookAhead;

    const offset = new THREE.Vector3(
      Math.sin(yaw) * profile.distance,
      0,
      Math.cos(yaw) * profile.distance
    );

    const shoulder = new THREE.Vector3(
      Math.cos(yaw) * profile.offsetX,
      0,
      -Math.sin(yaw) * profile.offsetX
    );

    this.desiredPosition.set(
      playerPos.x - offset.x + shoulder.x,
      playerPos.y + profile.height,
      playerPos.z - offset.z + shoulder.z
    );

    this.camera.position.lerp(this.desiredPosition, profile.followLerp);

    this.lookTarget.set(
      playerPos.x + lookAheadX,
      playerPos.y + profile.lookHeight + Math.sin(this.currentPitch) * 1.8,
      playerPos.z + lookAheadZ
    );

    this.camera.lookAt(this.lookTarget);
  }

  updateAerial(playerPos, profile, yaw, moveX, moveZ) {
    const leadX = moveX * profile.lookAhead;
    const leadZ = moveZ * profile.lookAhead;

    const lateral = new THREE.Vector3(
      Math.sin(yaw) * profile.offsetX,
      0,
      Math.cos(yaw) * profile.offsetX
    );

    this.desiredPosition.set(
      playerPos.x - lateral.x,
      playerPos.y + profile.height,
      playerPos.z - profile.distance - lateral.z
    );

    this.camera.position.lerp(this.desiredPosition, profile.followLerp);

    this.lookTarget.set(
      playerPos.x + leadX,
      playerPos.y + profile.lookHeight,
      playerPos.z + leadZ
    );

    this.camera.lookAt(this.lookTarget);
  }

  updateWorld(playerPos, profile) {
    this.desiredPosition.set(
      playerPos.x + profile.offsetX,
      playerPos.y + profile.height,
      playerPos.z + profile.distance
    );

    this.camera.position.lerp(this.desiredPosition, profile.followLerp);

    this.lookTarget.set(
      playerPos.x,
      playerPos.y + profile.lookHeight,
      playerPos.z + profile.lookAhead
    );

    if (profile.orbitAmount !== 0) {
      const t = performance.now() * 0.001;
      this.lookTarget.x += Math.sin(t * profile.orbitSpeed) * profile.orbitAmount;
      this.lookTarget.z += Math.cos(t * profile.orbitSpeed) * profile.orbitAmount;
    }

    this.camera.lookAt(this.lookTarget);
  }
}

function getCameraProfile(
  region,
  field,
  pulseState,
  mode,
  derivedMood,
  traversalBias,
  pressureBias
) {
  const regionText = String(region?.name || '').toLowerCase();
  const fieldText = String(field || '').toLowerCase();
  const modeText = String(mode || '').toLowerCase();
  const pulseText = String(pulseState || '').toLowerCase();
  const moodText = String(derivedMood || '').toLowerCase();
  const traversalText = String(traversalBias || '').toLowerCase();
  const pressureText = String(pressureBias || '').toLowerCase();

  const profile = {
    mode: 'world',
    fov: 55,
    height: 18,
    distance: 22,
    offsetX: 0,
    lookHeight: 1.0,
    lookAhead: 0,
    followLerp: 0.08,
    orbitAmount: 0,
    orbitSpeed: 0.4,
    dynamicFollow: false,
    dynamicYawLerp: 0.06,
    lookYawSpeed: 0.035,
    lookPitchSpeed: 0.022,
    minPitch: -1.1,
    maxPitch: 0.9
  };

  if (modeText.includes('true first') || modeText.includes('first')) {
    profile.mode = 'first';
    profile.fov = 72;
    profile.height = 0;
    profile.distance = 0;
    profile.lookHeight = 0.95;
    profile.followLerp = 0.22;
    profile.dynamicFollow = false;
    profile.lookYawSpeed = 0.045;
    profile.lookPitchSpeed = 0.03;
    profile.minPitch = -1.25;
    profile.maxPitch = 1.05;
  } else if (modeText.includes('third')) {
    profile.mode = 'third';
    profile.fov = 62;
    profile.height = 4.2;
    profile.distance = 8.6;
    profile.lookHeight = 1.15;
    profile.lookAhead = 1.2;
    profile.followLerp = 0.14;
    profile.dynamicFollow = true;
    profile.dynamicYawLerp = 0.08;
    profile.lookYawSpeed = 0.038;
    profile.lookPitchSpeed = 0.024;
    profile.minPitch = -0.95;
    profile.maxPitch = 0.65;
    profile.offsetX = 1.35;
  } else if (modeText.includes('aerial')) {
    profile.mode = 'aerial';
    profile.fov = 50;
    profile.height = 24;
    profile.distance = 10;
    profile.lookHeight = 0.9;
    profile.lookAhead = 1.8;
    profile.followLerp = 0.08;
    profile.dynamicFollow = true;
    profile.dynamicYawLerp = 0.05;
    profile.offsetX = 2.2;
    profile.lookYawSpeed = 0.025;
    profile.lookPitchSpeed = 0.018;
    profile.minPitch = -1.2;
    profile.maxPitch = 0.45;
  } else {
    profile.mode = 'world';
    profile.fov = 55;
    profile.height = 18;
    profile.distance = 22;
    profile.lookHeight = 1.0;
    profile.followLerp = 0.08;
  }

  if (regionText.includes('grave')) {
    profile.fov -= 3;
    profile.height -= 1.5;
    profile.distance -= 1.8;
    profile.lookHeight += 0.1;
    profile.followLerp = Math.max(profile.followLerp, 0.09);
  }

  if (regionText.includes('signal')) {
    profile.fov += 2;
    profile.height += 1.2;
    profile.distance += 1.5;
    profile.lookAhead += 0.4;
    profile.followLerp = Math.max(profile.followLerp, 0.11);
  }

  if (
    regionText.includes('helix') ||
    regionText.includes('choir') ||
    regionText.includes('confluence')
  ) {
    profile.fov -= 1;
    profile.height += 2.2;
    profile.distance += 2.8;
    profile.orbitAmount = 0.35;
    profile.orbitSpeed = 0.28;
  }

  if (fieldText.includes('collapse') || fieldText.includes('grave')) {
    profile.fov -= 2;
    profile.distance -= 1.2;
  }

  if (fieldText.includes('signal') || fieldText.includes('reson')) {
    profile.fov += 1.5;
    profile.lookAhead += 0.25;
  }

  if (fieldText.includes('bloom') || fieldText.includes('host')) {
    profile.height += 1;
    profile.distance += 0.8;
  }

  if (fieldText.includes('gather')) {
    profile.lookAhead += 0.3;
  }

  if (fieldText.includes('structure')) {
    profile.fov -= 1;
  }

  if (moodText.includes('grave')) {
    profile.fov -= 1.5;
    profile.distance -= 0.8;
    profile.lookHeight += 0.08;
  }

  if (moodText.includes('signal')) {
    profile.fov += 1.25;
    profile.lookAhead += 0.35;
    profile.followLerp += 0.01;
  }

  if (moodText.includes('bloom')) {
    profile.height += 0.8;
    profile.distance += 0.5;
  }

  if (moodText.includes('pressure')) {
    profile.distance -= 0.9;
    profile.followLerp += 0.015;
  }

  if (traversalText.includes('precision')) {
    profile.lookAhead += 0.4;
    profile.followLerp += 0.01;
  }

  if (traversalText.includes('growth')) {
    profile.height += 0.6;
    profile.distance += 0.4;
  }

  if (traversalText.includes('aggressive')) {
    profile.distance -= 0.7;
    profile.fov += 1.2;
  }

  if (pressureText.includes('heavy')) {
    profile.fov -= 1.2;
    profile.distance -= 0.6;
  }

  if (pressureText.includes('responsive')) {
    profile.lookAhead += 0.2;
    profile.followLerp += 0.01;
  }

  if (pressureText.includes('volatile')) {
    profile.fov += 1.3;
    profile.orbitAmount += 0.08;
    profile.orbitSpeed += 0.06;
  }

  if (pulseText !== 'idle') {
    profile.fov += 2.5;
    profile.followLerp += 0.02;
  }

  return profile;
}
