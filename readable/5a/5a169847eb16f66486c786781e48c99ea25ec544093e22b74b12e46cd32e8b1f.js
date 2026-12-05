import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

const CURRENCY_KEYS = ['mass', 'structure', 'resonance', 'memory', 'pressure', 'bloom'];

export class CoreVisualGrowthSystem {
  constructor(scene, state, playerSystem) {
    this.scene = scene;
    this.state = state;
    this.playerSystem = playerSystem;

    this.group = new THREE.Group();
    this.group.name = 'CoreVisualGrowthSystem';

    this.massShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 32, 24),
      new THREE.MeshBasicMaterial({
        color: 0xc7fff0,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    this.group.add(this.massShell);

    this.structureRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.14, 0.035, 12, 72),
      new THREE.MeshBasicMaterial({
        color: 0x8fffff,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    this.structureRing.rotation.x = Math.PI / 2;
    this.group.add(this.structureRing);

    this.resonanceRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.022, 10, 96),
      new THREE.MeshBasicMaterial({
        color: 0x7dfcff,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    this.resonanceRing.rotation.x = Math.PI / 2;
    this.group.add(this.resonanceRing);

    this.memoryGhosts = Array.from({ length: 4 }, (_, index) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 10),
        new THREE.MeshBasicMaterial({
          color: 0xcdb8ff,
          transparent: true,
          opacity: 0,
          depthWrite: false
        })
      );
      mesh.userData.index = index;
      this.group.add(mesh);
      return mesh;
    });

    this.pressureNeedles = Array.from({ length: 8 }, (_, index) => {
      const mesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.045, 0.38, 7),
        new THREE.MeshBasicMaterial({
          color: 0xffb36d,
          transparent: true,
          opacity: 0,
          depthWrite: false
        })
      );
      mesh.userData.index = index;
      this.group.add(mesh);
      return mesh;
    });

    this.bloomPetals = Array.from({ length: 7 }, (_, index) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 10, 8),
        new THREE.MeshBasicMaterial({
          color: 0xa6ffbb,
          transparent: true,
          opacity: 0,
          depthWrite: false
        })
      );
      mesh.userData.index = index;
      this.group.add(mesh);
      return mesh;
    });

    this.eventFlash = 0;
    this.lastEventAt = 0;
    this.lastModelKey = '';

    this.attachToPlayer();
    this.applyProfiles();
  }

  attachToPlayer() {
    const targetGroup = this.playerSystem?.group || null;
    if (!targetGroup) {
      this.scene.add(this.group);
      return;
    }

    if (this.group.parent !== targetGroup) {
      targetGroup.add(this.group);
    }
  }

  applyProfiles() {
    this.attachToPlayer();
    this.updateRuntimeModel(0);
  }

  update(dt, elapsed) {
    this.attachToPlayer();
    this.updateRuntimeModel(dt);

    const model = this.state.getCoreVisualGrowthModel?.() || getFallbackModel();
    const channels = model.channels || {};
    const ratio = clamp01(Number(model.progressRatio || 0));
    const dominant = model.dominantCurrency || 'balanced';
    const flash = this.eventFlash;

    this.group.visible = true;
    this.group.rotation.y += dt * (0.18 + channels.resonance * 0.75 + flash * 0.9);

    this.massShell.scale.setScalar(1 + channels.mass * 0.42 + ratio * 0.16 + flash * 0.08);
    this.massShell.material.opacity = clamp(0.025 + channels.mass * 0.22 + flash * 0.08, 0, 0.38);

    this.structureRing.rotation.z += dt * (0.32 + channels.structure * 0.4);
    this.structureRing.scale.setScalar(1 + channels.structure * 0.42 + ratio * 0.14);
    this.structureRing.material.opacity = clamp(0.04 + channels.structure * 0.38 + flash * 0.06, 0, 0.58);

    this.resonanceRing.rotation.z -= dt * (0.55 + channels.resonance * 1.4 + flash * 1.2);
    const resonanceBreath = 1 + Math.sin(elapsed * (2.6 + channels.resonance * 2.2)) * (0.025 + channels.resonance * 0.05);
    this.resonanceRing.scale.setScalar((1 + channels.resonance * 0.5 + ratio * 0.08) * resonanceBreath);
    this.resonanceRing.material.opacity = clamp(0.04 + channels.resonance * 0.42 + flash * 0.08, 0, 0.62);

    this.memoryGhosts.forEach((mesh, index) => {
      const angle = elapsed * (0.35 + channels.memory * 0.22) + index * ((Math.PI * 2) / this.memoryGhosts.length);
      const radius = 0.86 + channels.memory * 0.72 + ratio * 0.14;
      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(elapsed * 0.9 + index) * (0.16 + channels.memory * 0.2),
        Math.sin(angle) * radius
      );
      mesh.scale.setScalar(0.75 + channels.memory * 1.3 + flash * 0.3);
      mesh.material.opacity = clamp(channels.memory * 0.32 + flash * 0.04, 0, 0.46);
    });

    this.pressureNeedles.forEach((mesh, index) => {
      const angle = index * ((Math.PI * 2) / this.pressureNeedles.length) + elapsed * (0.18 + channels.pressure * 0.42);
      const radius = 1.05 + channels.pressure * 0.58 + flash * 0.12;
      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(elapsed * 2.1 + index * 0.5) * (0.08 + channels.pressure * 0.12),
        Math.sin(angle) * radius
      );
      mesh.lookAt(0, 0, 0);
      mesh.rotateX(Math.PI / 2);
      mesh.scale.setScalar(0.55 + channels.pressure * 1.55 + flash * 0.4);
      mesh.material.opacity = clamp(channels.pressure * 0.55 + flash * 0.12, 0, 0.76);
    });

    this.bloomPetals.forEach((mesh, index) => {
      const angle = index * ((Math.PI * 2) / this.bloomPetals.length) - elapsed * (0.32 + channels.bloom * 0.35);
      const radius = 0.76 + channels.bloom * 0.7 + Math.sin(elapsed * 1.1 + index) * 0.06;
      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(elapsed * 1.5 + index * 0.7) * (0.22 + channels.bloom * 0.18),
        Math.sin(angle) * radius
      );
      mesh.scale.setScalar(0.7 + channels.bloom * 1.8 + flash * 0.18);
      mesh.material.opacity = clamp(channels.bloom * 0.5 + flash * 0.08, 0, 0.7);
    });

    this.applyDominantColor(dominant, flash);

    this.eventFlash = Math.max(0, this.eventFlash - dt * 2.4);
  }

  updateRuntimeModel() {
    const runtime = this.state.get()?.runtime || {};
    const recent = runtime.activeProgressionEvents?.[0] || null;
    const recentAt = Number(recent?.at || 0);

    if (recentAt && recentAt !== this.lastEventAt) {
      this.lastEventAt = recentAt;
      this.eventFlash = 1;
    }

    const model = this.state.getCoreVisualGrowthModel?.() || getFallbackModel();
    const key = JSON.stringify({
      dominantCurrency: model.dominantCurrency,
      progressPercent: model.progressPercent,
      channels: model.channels
    });

    if (key !== this.lastModelKey) {
      this.lastModelKey = key;
      runtime.coreVisualGrowth = model;
    }
  }

  applyDominantColor(dominant, flash = 0) {
    const colors = {
      mass: 0xc7fff0,
      structure: 0x8fffff,
      resonance: 0x7dfcff,
      memory: 0xcdb8ff,
      pressure: 0xffb36d,
      bloom: 0xa6ffbb,
      balanced: 0x9ff5d7
    };

    const color = colors[dominant] || colors.balanced;
    const flashColor = 0xffffff;

    [this.massShell, this.structureRing, this.resonanceRing].forEach((mesh) => {
      mesh.material.color.setHex(color);
      if (flash > 0) mesh.material.color.lerp(new THREE.Color(flashColor), flash * 0.25);
    });
  }

  dispose() {
    this.group.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) node.material.dispose();
    });
    this.group.parent?.remove(this.group);
  }
}

function getFallbackModel() {
  return {
    dominantCurrency: 'balanced',
    progressRatio: 0,
    progressPercent: 0,
    channels: CURRENCY_KEYS.reduce((out, key) => {
      out[key] = 0;
      return out;
    }, {})
  };
}

function clamp01(value) {
  return clamp(value, 0, 1);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}
