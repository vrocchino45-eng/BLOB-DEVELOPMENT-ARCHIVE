import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class RegionStageSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;

    this.floor = null;
    this.outerRing = null;
    this.innerRing = null;
    this.chamberOverlay = null;

    this.pillars = [];
    this.bossMarkers = [];
    this.rivalMarkers = [];
  }

  applyProfiles() {
    const region = this.state.getActiveRegion?.();
    const chamber = this.state.getActiveChamber?.();
    const runtime = this.state.get()?.runtime || {};

    const identityRows = this.state.getActiveRegionIdentityRows?.() || [];
    const riskRows = this.state.getActiveRegionRiskRows?.() || [];
    const microclimateRows = this.state.getActiveRegionMicroclimates?.() || [];
    const visualRows = this.state.getActiveVisualLanguageRows?.() || [];
    const bandPhaseRows = this.state.getActiveBandPhaseRows?.() || [];

    const regionProfile = getRegionProfile(
      region,
      identityRows,
      riskRows,
      microclimateRows,
      visualRows,
      bandPhaseRows,
      runtime
    );

    const chamberProfile = getChamberProfile(
      chamber,
      regionProfile,
      microclimateRows,
      runtime
    );

    if (!this.floor) {
      this.floor = new THREE.Mesh(
        new THREE.CircleGeometry(34, 96),
        new THREE.MeshStandardMaterial({
          color: regionProfile.floorColor,
          emissive: regionProfile.emissiveColor,
          emissiveIntensity: regionProfile.emissiveIntensity,
          transparent: true,
          opacity: regionProfile.floorOpacity,
          roughness: regionProfile.roughness,
          metalness: regionProfile.metalness
        })
      );
      this.floor.rotation.x = -Math.PI / 2;
      this.scene.add(this.floor);
    }

    if (!this.outerRing) {
      this.outerRing = new THREE.Mesh(
        new THREE.RingGeometry(24, 42, 96),
        new THREE.MeshBasicMaterial({
          color: regionProfile.outerRingColor,
          transparent: true,
          opacity: regionProfile.outerRingOpacity,
          side: THREE.DoubleSide
        })
      );
      this.outerRing.rotation.x = -Math.PI / 2;
      this.outerRing.position.y = 0.02;
      this.scene.add(this.outerRing);
    }

    if (!this.innerRing) {
      this.innerRing = new THREE.Mesh(
        new THREE.RingGeometry(10, 17, 64),
        new THREE.MeshBasicMaterial({
          color: regionProfile.innerRingColor,
          transparent: true,
          opacity: regionProfile.innerRingOpacity,
          side: THREE.DoubleSide
        })
      );
      this.innerRing.rotation.x = -Math.PI / 2;
      this.innerRing.position.y = 0.03;
      this.scene.add(this.innerRing);
    }

    if (!this.chamberOverlay) {
      this.chamberOverlay = new THREE.Mesh(
        new THREE.CircleGeometry(8, 64),
        new THREE.MeshBasicMaterial({
          color: chamberProfile.color,
          transparent: true,
          opacity: chamberProfile.opacity,
          side: THREE.DoubleSide
        })
      );
      this.chamberOverlay.rotation.x = -Math.PI / 2;
      this.chamberOverlay.position.y = 0.05;
      this.scene.add(this.chamberOverlay);
    }

    this.floor.material.color.setHex(regionProfile.floorColor);
    this.floor.material.emissive.setHex(regionProfile.emissiveColor);
    this.floor.material.emissiveIntensity = regionProfile.emissiveIntensity;
    this.floor.material.opacity = regionProfile.floorOpacity;
    this.floor.material.roughness = regionProfile.roughness;
    this.floor.material.metalness = regionProfile.metalness;
    this.floor.scale.setScalar(regionProfile.floorScale);

    this.outerRing.material.color.setHex(regionProfile.outerRingColor);
    this.outerRing.material.opacity = regionProfile.outerRingOpacity;
    this.outerRing.scale.setScalar(regionProfile.outerRingScale);

    this.innerRing.material.color.setHex(regionProfile.innerRingColor);
    this.innerRing.material.opacity = regionProfile.innerRingOpacity;
    this.innerRing.scale.setScalar(regionProfile.innerRingScale);

    this.chamberOverlay.material.color.setHex(chamberProfile.color);
    this.chamberOverlay.material.opacity = chamberProfile.opacity;
    this.chamberOverlay.scale.set(
      chamberProfile.scaleX,
      chamberProfile.scaleY,
      1
    );
    this.chamberOverlay.rotation.z = chamberProfile.rotationZ;

    this.floor.userData.profile = regionProfile;
    this.outerRing.userData.profile = regionProfile;
    this.innerRing.userData.profile = regionProfile;
    this.chamberOverlay.userData.profile = chamberProfile;

    this.applyPillars(regionProfile);
    this.applyBossMarkers(regionProfile);
    this.applyRivalMarkers(regionProfile);
  }

  applyPillars(profile) {
    while (this.pillars.length > profile.pillarCount) {
      const mesh = this.pillars.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.pillars.length < profile.pillarCount) {
      const geometry =
        profile.pillarShape === 'box'
          ? new THREE.BoxGeometry(0.85, 4, 0.85)
          : profile.pillarShape === 'cone'
          ? new THREE.ConeGeometry(0.5, 4, 8)
          : new THREE.CylinderGeometry(0.35, 0.6, 4, 10);

      const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
          color: profile.pillarColor,
          emissive: profile.pillarEmissive,
          emissiveIntensity: 0.18,
          roughness: 0.7,
          metalness: 0.08,
          transparent: true,
          opacity: 0.72
        })
      );
      this.scene.add(mesh);
      this.pillars.push(mesh);
    }

    this.pillars.forEach((mesh, index) => {
      const angle =
        (Math.PI * 2 * index) / Math.max(profile.pillarCount, 1) +
        profile.pillarAngleOffset;
      const radius =
        profile.pillarRadius + (index % 2) * profile.pillarRadiusOffset;

      mesh.position.set(
        Math.cos(angle) * radius,
        profile.pillarHeight * 0.5,
        Math.sin(angle) * radius
      );

      if (profile.pillarShape === 'box') {
        mesh.scale.set(1, profile.pillarHeight / 4, 1);
      } else {
        mesh.scale.y = profile.pillarHeight / 4;
      }

      mesh.rotation.y = angle * profile.pillarRotationBias;
      mesh.material.color.setHex(profile.pillarColor);
      mesh.material.emissive.setHex(profile.pillarEmissive);
      mesh.material.emissiveIntensity = profile.pillarEmissiveIntensity;
      mesh.material.opacity = profile.pillarOpacity;
    });
  }

  applyBossMarkers(profile) {
    const bosses = this.state.getActiveRegionBosses?.() || [];

    while (this.bossMarkers.length > bosses.length) {
      const mesh = this.bossMarkers.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.bossMarkers.length < bosses.length) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.56, 0),
        new THREE.MeshStandardMaterial({
          color: 0xff5a79,
          emissive: 0xd72550,
          emissiveIntensity: 0.48,
          roughness: 0.32,
          metalness: 0.12
        })
      );
      this.scene.add(mesh);
      this.bossMarkers.push(mesh);
    }

    this.bossMarkers.forEach((mesh, index) => {
      const angle = -0.8 + index * 0.34;
      const radius = profile.bossMarkerRadius + (index % 3) * 1.3;

      mesh.position.set(
        Math.cos(angle) * radius,
        profile.bossMarkerHeight + (index % 2) * 0.28,
        Math.sin(angle) * radius
      );

      mesh.rotation.z = Math.PI * 0.25;
      mesh.material.emissiveIntensity = profile.bossMarkerEmissiveIntensity;
    });
  }

  applyRivalMarkers(profile) {
    const rivals = this.state.getActiveRivalEncounters?.() || [];

    while (this.rivalMarkers.length > rivals.length) {
      const mesh = this.rivalMarkers.pop();
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }

    while (this.rivalMarkers.length < rivals.length) {
      const mesh = new THREE.Mesh(
        new THREE.TetrahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffd27b,
          emissive: 0xc8871e,
          emissiveIntensity: 0.34,
          roughness: 0.36,
          metalness: 0.08
        })
      );
      this.scene.add(mesh);
      this.rivalMarkers.push(mesh);
    }

    this.rivalMarkers.forEach((mesh, index) => {
      const angle = 1.2 + index * 0.52;
      const radius = profile.rivalMarkerRadius + (index % 4) * 1.1;

      mesh.position.set(
        Math.cos(angle) * radius,
        profile.rivalMarkerHeight + (index % 3) * 0.22,
        Math.sin(angle) * radius
      );

      mesh.rotation.x = Math.PI * 0.15;
      mesh.material.emissiveIntensity = profile.rivalMarkerEmissiveIntensity;
    });
  }

  update(dt, elapsed) {
    const regionProfile =
      this.floor?.userData?.profile || getBaseRegionProfile();
    const chamberProfile =
      this.chamberOverlay?.userData?.profile || getBaseChamberProfile();

    if (this.outerRing) {
      this.outerRing.rotation.z += dt * regionProfile.outerRingSpin;
    }

    if (this.innerRing) {
      this.innerRing.rotation.z -= dt * regionProfile.innerRingSpin;
    }

    if (this.chamberOverlay) {
      this.chamberOverlay.rotation.z += dt * chamberProfile.spinSpeed;
      this.chamberOverlay.position.y =
        0.05 +
        Math.sin(elapsed * chamberProfile.bobSpeed) * chamberProfile.bobAmount;
    }

    this.pillars.forEach((mesh, index) => {
      mesh.position.y =
        regionProfile.pillarHeight * 0.5 +
        Math.sin(elapsed * regionProfile.pillarBobSpeed + index * 0.7) *
          regionProfile.pillarBobAmount;
    });

    this.bossMarkers.forEach((mesh, index) => {
      mesh.position.y =
        regionProfile.bossMarkerHeight +
        Math.sin(elapsed * 1.8 + index * 0.5) * 0.18;
      mesh.rotation.y += dt * regionProfile.bossMarkerSpin;
    });

    this.rivalMarkers.forEach((mesh, index) => {
      mesh.position.y =
        regionProfile.rivalMarkerHeight +
        Math.sin(elapsed * 2.4 + index * 0.8) * 0.12;
      mesh.rotation.y -= dt * regionProfile.rivalMarkerSpin;
    });
  }
}

function getRegionProfile(
  region,
  identityRows,
  riskRows,
  microclimateRows,
  visualRows,
  bandPhaseRows,
  runtime
) {
  const name = String(region?.name || '').toLowerCase();

  const identityText = identityRows
    .map((item) =>
      [
        item.identity,
        item.purpose,
        item.dominantDomains,
        item.visualLanguage,
        item.matterStateIdentity,
        item.playerExperience,
        item.chemistryFocus,
        item.revealFunction
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const riskText = riskRows
    .map((item) =>
      [
        item.bandPhase,
        item.primaryRiskType,
        item.riskSignature,
        item.chemistryPressure,
        item.entityPressure,
        item.rivalCorePressure,
        item.orbiterPressure,
        item.playerTest,
        item.failureEscalation
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const microclimateText = microclimateRows
    .map((item) =>
      [
        item.microclimateName,
        item.conditions,
        item.dominantResources,
        item.playerEffect,
        item.visualCue,
        item.audioCue
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const visualText = visualRows
    .map((item) =>
      [
        item.pack,
        item.primaryShapes,
        item.surfaceLogic,
        item.motionLogic,
        item.lightColorBehavior,
        item.materialFeel,
        item.bestUsedFor
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const bandText = bandPhaseRows
    .map((item) =>
      [
        item.bandName,
        item.phaseRole,
        item.chemistryFocus,
        item.metaRevealed,
        item.playerState
      ]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const moodText = String(runtime?.derivedCoreMood || '').toLowerCase();
  const traversalText = String(runtime?.derivedTraversalBias || '').toLowerCase();
  const pressureText = String(runtime?.derivedPressureBias || '').toLowerCase();

  const text = [
    name,
    identityText,
    riskText,
    microclimateText,
    visualText,
    bandText,
    moodText,
    traversalText,
    pressureText
  ]
    .filter(Boolean)
    .join(' ');

  const profile = getBaseRegionProfile();

  if (text.includes('grave') || text.includes('memory') || text.includes('collapse')) {
    profile.floorColor = 0x4d68c8;
    profile.emissiveColor = 0x24153f;
    profile.emissiveIntensity = 0.14;
    profile.floorOpacity = 0.76;
    profile.outerRingColor = 0x8f74ff;
    profile.innerRingColor = 0xb195ff;
    profile.outerRingOpacity = 0.2;
    profile.innerRingOpacity = 0.26;
    profile.pillarCount = 6;
    profile.pillarRadius = 12;
    profile.pillarHeight = 5.2;
    profile.pillarColor = 0x9e8fff;
    profile.pillarEmissive = 0x2b1748;
    profile.pillarShape = 'box';
    profile.outerRingSpin = 0.012;
    profile.innerRingSpin = 0.032;
  }

  if (text.includes('signal') || text.includes('octave') || text.includes('reson')) {
    profile.floorColor = 0x36e1dc;
    profile.emissiveColor = 0x073d44;
    profile.emissiveIntensity = 0.22;
    profile.outerRingColor = 0x63fff0;
    profile.innerRingColor = 0xb2fffd;
    profile.outerRingOpacity = 0.18;
    profile.innerRingOpacity = 0.36;
    profile.pillarCount = 8;
    profile.pillarRadius = 18;
    profile.pillarHeight = 3.2;
    profile.pillarColor = 0x72fff4;
    profile.pillarEmissive = 0x0f5b5f;
    profile.pillarShape = 'cone';
    profile.outerRingSpin = 0.03;
    profile.innerRingSpin = 0.07;
    profile.pillarBobSpeed = 2.2;
    profile.pillarBobAmount = 0.14;
  }

  if (text.includes('bloom') || text.includes('host') || text.includes('growth')) {
    profile.floorColor = 0x54d98b;
    profile.emissiveColor = 0x143b27;
    profile.emissiveIntensity = 0.18;
    profile.outerRingColor = 0x7ef7a8;
    profile.innerRingColor = 0xc5ffd8;
    profile.floorOpacity = 0.78;
    profile.pillarCount = 5;
    profile.pillarRadius = 14;
    profile.pillarHeight = 2.8;
    profile.pillarColor = 0x8df6b5;
    profile.pillarEmissive = 0x1d5c32;
    profile.pillarShape = 'cylinder';
  }

  if (
    text.includes('helix') ||
    text.includes('choir') ||
    text.includes('confluence') ||
    text.includes('bridge')
  ) {
    profile.floorColor = 0x64b2ff;
    profile.emissiveColor = 0x103a5d;
    profile.emissiveIntensity = 0.2;
    profile.outerRingColor = 0x7fd1ff;
    profile.innerRingColor = 0xd0f0ff;
    profile.outerRingScale = 0.9;
    profile.innerRingScale = 1.15;
    profile.pillarCount = 10;
    profile.pillarRadius = 19;
    profile.pillarHeight = 4.8;
    profile.pillarColor = 0x9fdcff;
    profile.pillarEmissive = 0x204f6d;
    profile.pillarShape = 'box';
    profile.pillarAngleOffset = 0.16;
  }

  if (text.includes('pressure') || text.includes('predator') || text.includes('threat')) {
    profile.floorColor = 0xa86d32;
    profile.emissiveColor = 0x3f220d;
    profile.emissiveIntensity = 0.2;
    profile.outerRingColor = 0xffbf73;
    profile.innerRingColor = 0xffdfb2;
    profile.pillarCount = Math.max(profile.pillarCount, 7);
    profile.pillarRadius = Math.max(profile.pillarRadius, 16);
    profile.pillarHeight = Math.max(profile.pillarHeight, 5.4);
    profile.pillarColor = 0xffcb82;
    profile.pillarEmissive = 0x69401a;
    profile.bossMarkerEmissiveIntensity = 0.62;
    profile.rivalMarkerEmissiveIntensity = 0.42;
  }

  if (visualText.includes('cube') || visualText.includes('block') || visualText.includes('salt')) {
    profile.pillarShape = 'box';
    profile.roughness = 0.92;
    profile.metalness = 0.04;
  }

  if (visualText.includes('spire') || visualText.includes('needle') || visualText.includes('cone')) {
    profile.pillarShape = 'cone';
  }

  if (visualText.includes('glass') || visualText.includes('crystal')) {
    profile.floorOpacity += 0.04;
    profile.roughness = 0.48;
    profile.metalness = 0.18;
    profile.emissiveIntensity += 0.03;
  }

  if (microclimateText.includes('fog') || microclimateText.includes('mist')) {
    profile.floorOpacity -= 0.08;
    profile.outerRingOpacity -= 0.04;
    profile.innerRingOpacity -= 0.02;
  }

  if (microclimateText.includes('storm') || microclimateText.includes('charge')) {
    profile.outerRingSpin += 0.018;
    profile.innerRingSpin += 0.022;
    profile.emissiveIntensity += 0.03;
  }

  if (bandText.includes('late') || bandText.includes('final') || bandText.includes('reveal')) {
    profile.floorScale += 0.06;
    profile.outerRingScale += 0.04;
    profile.innerRingScale += 0.05;
  }

  if (moodText.includes('grave')) {
    profile.floorOpacity -= 0.03;
    profile.outerRingSpin *= 0.8;
    profile.innerRingSpin *= 0.8;
  }

  if (moodText.includes('signal')) {
    profile.outerRingSpin += 0.01;
    profile.innerRingSpin += 0.015;
    profile.emissiveIntensity += 0.02;
  }

  if (moodText.includes('bloom')) {
    profile.floorScale += 0.03;
    profile.outerRingScale += 0.03;
    profile.innerRingScale += 0.03;
  }

  if (moodText.includes('pressure')) {
    profile.pillarCount = Math.max(profile.pillarCount, 8);
    profile.pillarHeight += 0.5;
    profile.bossMarkerEmissiveIntensity += 0.06;
  }

  if (traversalText.includes('precision')) {
    profile.pillarAngleOffset += 0.08;
    profile.pillarRotationBias = 1.2;
    profile.outerRingSpin += 0.008;
  }

  if (traversalText.includes('growth')) {
    profile.pillarBobAmount += 0.03;
    profile.floorScale += 0.02;
  }

  if (traversalText.includes('aggressive')) {
    profile.bossMarkerRadius += 1.2;
    profile.rivalMarkerRadius += 0.7;
    profile.bossMarkerSpin += 0.18;
    profile.rivalMarkerSpin += 0.25;
  }

  if (pressureText.includes('heavy')) {
    profile.pillarHeight += 0.5;
    profile.outerRingOpacity -= 0.03;
    profile.innerRingOpacity -= 0.02;
  }

  if (pressureText.includes('responsive')) {
    profile.pillarBobSpeed += 0.25;
    profile.outerRingSpin += 0.01;
  }

  if (pressureText.includes('volatile')) {
    profile.outerRingSpin += 0.014;
    profile.innerRingSpin += 0.018;
    profile.bossMarkerEmissiveIntensity += 0.05;
    profile.rivalMarkerEmissiveIntensity += 0.05;
  }

  return profile;
}

function getChamberProfile(chamber, regionProfile, microclimateRows, runtime) {
  const name = String(chamber?.name || '').toLowerCase();
  const microclimateText = microclimateRows
    .map((item) =>
      [item.microclimateName, item.conditions, item.visualCue]
        .filter(Boolean)
        .join(' ')
    )
    .join(' ')
    .toLowerCase();

  const moodText = String(runtime?.derivedCoreMood || '').toLowerCase();
  const traversalText = String(runtime?.derivedTraversalBias || '').toLowerCase();
  const pressureText = String(runtime?.derivedPressureBias || '').toLowerCase();

  const profile = getBaseChamberProfile();

  profile.color = regionProfile.innerRingColor;
  profile.opacity = 0.14;

  if (name.includes('grave')) {
    profile.color = 0xb39bff;
    profile.opacity = 0.18;
    profile.scaleX = 0.9;
    profile.scaleY = 1.12;
    profile.rotationZ = 0.35;
    profile.spinSpeed = 0.022;
  }

  if (name.includes('signal') || name.includes('octave')) {
    profile.color = 0x8efff2;
    profile.opacity = 0.16;
    profile.scaleX = 1.18;
    profile.scaleY = 0.72;
    profile.rotationZ = 0.52;
    profile.spinSpeed = 0.05;
  }

  if (name.includes('choir') || name.includes('confluence')) {
    profile.color = 0xc8f7ff;
    profile.opacity = 0.16;
    profile.scaleX = 0.82;
    profile.scaleY = 1.22;
    profile.rotationZ = -0.38;
    profile.spinSpeed = 0.041;
  }

  if (name.includes('host') || name.includes('bloom')) {
    profile.color = 0x8cffb4;
    profile.opacity = 0.16;
    profile.scaleX = 1.25;
    profile.scaleY = 0.92;
    profile.rotationZ = 0.16;
    profile.spinSpeed = 0.03;
  }

  if (microclimateText.includes('storm') || microclimateText.includes('turbulent')) {
    profile.bobAmount = 0.018;
    profile.bobSpeed = 2.4;
  }

  if (microclimateText.includes('still') || microclimateText.includes('silent')) {
    profile.spinSpeed *= 0.6;
    profile.bobAmount *= 0.6;
  }

  if (moodText.includes('grave')) {
    profile.opacity += 0.01;
    profile.spinSpeed *= 0.8;
  }

  if (moodText.includes('signal')) {
    profile.spinSpeed += 0.01;
  }

  if (moodText.includes('bloom')) {
    profile.scaleX += 0.04;
    profile.scaleY += 0.04;
  }

  if (traversalText.includes('precision')) {
    profile.rotationZ += 0.1;
    profile.spinSpeed += 0.006;
  }

  if (traversalText.includes('growth')) {
    profile.bobAmount += 0.004;
  }

  if (traversalText.includes('aggressive')) {
    profile.scaleX += 0.06;
    profile.scaleY -= 0.04;
  }

  if (pressureText.includes('heavy')) {
    profile.opacity += 0.01;
  }

  if (pressureText.includes('volatile')) {
    profile.spinSpeed += 0.008;
    profile.bobAmount += 0.004;
  }

  return profile;
}

function getBaseRegionProfile() {
  return {
    floorColor: 0x48cfff,
    emissiveColor: 0x0b3048,
    emissiveIntensity: 0.18,
    floorOpacity: 0.82,
    floorScale: 1,
    outerRingColor: 0x3ed7ff,
    outerRingOpacity: 0.24,
    outerRingScale: 1,
    innerRingColor: 0x56efff,
    innerRingOpacity: 0.28,
    innerRingScale: 1,
    outerRingSpin: 0.02,
    innerRingSpin: 0.045,
    roughness: 0.96,
    metalness: 0.02,

    pillarCount: 0,
    pillarRadius: 16,
    pillarRadiusOffset: 0,
    pillarHeight: 4,
    pillarColor: 0x89e7ff,
    pillarEmissive: 0x123f52,
    pillarEmissiveIntensity: 0.18,
    pillarOpacity: 0.72,
    pillarShape: 'cylinder',
    pillarAngleOffset: 0,
    pillarRotationBias: 1,
    pillarBobSpeed: 1.5,
    pillarBobAmount: 0.08,

    bossMarkerRadius: 13,
    bossMarkerHeight: 5.8,
    bossMarkerEmissiveIntensity: 0.48,
    bossMarkerSpin: 0.7,

    rivalMarkerRadius: 8,
    rivalMarkerHeight: 1.6,
    rivalMarkerEmissiveIntensity: 0.34,
    rivalMarkerSpin: 1.1
  };
}

function getBaseChamberProfile() {
  return {
    color: 0x5fdcff,
    opacity: 0.14,
    scaleX: 1,
    scaleY: 1,
    rotationZ: 0,
    spinSpeed: 0.035,
    bobAmount: 0.01,
    bobSpeed: 1.6
  };
}
