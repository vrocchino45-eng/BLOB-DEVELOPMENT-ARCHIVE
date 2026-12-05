import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class RecipeSystem {
  constructor(state, scene, playerSystem) {
    this.state = state;
    this.scene = scene;
    this.playerSystem = playerSystem;

    this.activeBursts = [];
    this.activeMode = 'standard_pulse';
    this.lastPulseActive = false;
  }

  applyProfiles() {
    this.activeMode = this.state.get().core?.pulseProfile || 'standard_pulse';
  }

  update(dt, elapsed, playerPos, pulseState, abilityEvent = null) {
    const mode =
      pulseState?.mode || this.state.get().core?.pulseProfile || 'standard_pulse';
    this.activeMode = mode;

    if (abilityEvent) {
      this.setReaction(abilityEvent.kind, abilityEvent.position);
      this.spawnAbilityEffect(abilityEvent);
    } else if (pulseState?.active && !this.lastPulseActive) {
      this.setReaction('pulse', playerPos);
      this.spawnPulseEffect(playerPos, mode);
    }

    this.lastPulseActive = !!pulseState?.active;
    this.decayAbilityReaction(dt);
    this.decayActiveAbilityStates(dt);

    for (let i = this.activeBursts.length - 1; i >= 0; i--) {
      const item = this.activeBursts[i];
      item.life -= dt;

      const t = 1 - Math.max(item.life, 0) / item.maxLife;
      item.update?.(t, elapsed);

      if (item.life <= 0) {
        item.dispose?.();
        this.activeBursts.splice(i, 1);
      }
    }
  }

  setReaction(kind, position) {
    const runtime = this.state.get().runtime || {};
    const existing = runtime.abilityReaction || null;
    const nextKind = String(kind || 'pulse').toLowerCase();

    const sameKind =
      existing &&
      existing.kind === nextKind &&
      Math.abs((existing.origin?.x || 0) - (position?.x || 0)) < 0.01 &&
      Math.abs((existing.origin?.z || 0) - (position?.z || 0)) < 0.01;

    if (sameKind && Number(existing.strength || 0) > 0.95) return;

    const now = performance.now();
    const duration = getAbilityHudDuration(nextKind);

    this.state.setRuntimeFlag?.(
      'abilityReaction',
      {
        kind: nextKind,
        strength: 1,
        decay: getReactionDecay(kind),
        origin: {
          x: position?.x ?? this.playerSystem.group?.position?.x ?? 0,
          y: position?.y ?? this.playerSystem.group?.position?.y ?? 0,
          z: position?.z ?? this.playerSystem.group?.position?.z ?? 0
        }
      },
      { emit: false }
    );

    this.state.setRuntimeFlag?.(
      'activeAbilityStates',
      {
        ...(runtime.activeAbilityStates || {}),
        [nextKind]: {
          active: true,
          label: getAbilityLabel(nextKind),
          startedAt: now,
          remaining: duration,
          duration
        }
      },
      { emit: false }
    );
  }

  decayAbilityReaction(dt) {
    const runtime = this.state.get().runtime || {};
    const reaction = runtime.abilityReaction || null;
    if (!reaction) return;

    const decay = Math.max(0.1, Number(reaction.decay || 2.4));
    const nextStrength = Math.max(0, Number(reaction.strength || 0) - dt * decay);

    if (nextStrength <= 0.001) {
      this.state.setRuntimeFlag?.('abilityReaction', null, { emit: false });
      return;
    }

    this.state.setRuntimeFlag?.(
      'abilityReaction',
      { ...reaction, strength: nextStrength },
      { emit: false }
    );
  }

  decayActiveAbilityStates(dt) {
    const runtime = this.state.get().runtime || {};
    const states = runtime.activeAbilityStates || {};
    const next = {};
    let changed = false;

    Object.entries(states).forEach(([key, value]) => {
      const remaining = Math.max(0, Number(value?.remaining || 0) - dt);
      if (remaining > 0.001) {
        next[key] = { ...value, remaining, active: true };
      } else {
        changed = true;
      }

      if (Math.abs(remaining - Number(value?.remaining || 0)) > 0.001) {
        changed = true;
      }
    });

    if (changed) {
      this.state.setRuntimeFlag?.('activeAbilityStates', next, { emit: false });
    }
  }

  spawnAbilityEffect(event) {
    const kind = String(event?.kind || '').toLowerCase();
    const pos = event?.position || this.playerSystem.group?.position;

    if (kind === 'blade') {
      this.spawnBladeBurst(pos);
      return;
    }

    if (kind === 'vacuum') {
      this.spawnVacuumBurst(pos);
      return;
    }

    if (kind === 'shield') {
      this.spawnShieldBurst(pos);
      return;
    }

    if (kind === 'pulse') {
      this.spawnPulseEffect(pos, 'standard_pulse');
      return;
    }

    this.spawnResonanceBurst(pos);
  }

  spawnPulseEffect(playerPos, mode) {
    const text = String(mode || '').toLowerCase();

    if (text.includes('blade')) {
      this.spawnBladeBurst(playerPos);
      return;
    }

    if (text.includes('vacuum')) {
      this.spawnVacuumBurst(playerPos);
      return;
    }

    if (text.includes('shield') || text.includes('shell')) {
      this.spawnShieldBurst(playerPos);
      return;
    }

    if (
      text.includes('reson') ||
      text.includes('conductor') ||
      text.includes('bridge')
    ) {
      this.spawnResonanceBurst(playerPos);
      return;
    }

    this.spawnStandardPulse(playerPos);
  }

  spawnStandardPulse(playerPos) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: 0x78efff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(playerPos.x, 0.06, playerPos.z);
    this.scene.add(mesh);

    this.activeBursts.push({
      life: 0.45,
      maxLife: 0.45,
      update: (t) => {
        const scale = 1 + t * 7.5;
        mesh.scale.set(scale, scale, 1);
        mesh.material.opacity = 0.55 * (1 - t);
      },
      dispose: () => {
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
  }

  spawnBladeBurst(playerPos) {
    const group = new THREE.Group();
    group.position.set(playerPos.x, 0.35, playerPos.z);
    this.scene.add(group);

    const blades = [];
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 1.8),
        new THREE.MeshStandardMaterial({
          color: 0xffc07a,
          emissive: 0xff7b2d,
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.15,
          transparent: true,
          opacity: 0.9
        })
      );
      mesh.rotation.y = Math.PI * 0.5 * i;
      group.add(mesh);
      blades.push(mesh);
    }

    this.activeBursts.push({
      life: 0.3,
      maxLife: 0.3,
      update: (t) => {
        group.rotation.y += 0.28;
        const s = 0.8 + t * 2.4;
        group.scale.setScalar(s);
        group.position.y = 0.35 + t * 0.25;
        blades.forEach((mesh) => {
          mesh.material.opacity = 0.9 * (1 - t);
        });
      },
      dispose: () => {
        this.scene.remove(group);
        blades.forEach((mesh) => {
          mesh.geometry.dispose();
          mesh.material.dispose();
        });
      }
    });
  }

  spawnVacuumBurst(playerPos) {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.08, 10, 64),
      new THREE.MeshBasicMaterial({
        color: 0x8ac6ff,
        transparent: true,
        opacity: 0.42
      })
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(playerPos.x, 0.15, playerPos.z);
    this.scene.add(mesh);

    this.activeBursts.push({
      life: 0.5,
      maxLife: 0.5,
      update: (t) => {
        const scale = 1.5 - t * 0.95;
        mesh.scale.set(scale, scale, 1);
        mesh.material.opacity = 0.42 * (1 - t);
      },
      dispose: () => {
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
  }

  spawnShieldBurst(playerPos) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x7fffe0,
        transparent: true,
        opacity: 0.16,
        wireframe: true
      })
    );
    mesh.position.set(playerPos.x, 1.05, playerPos.z);
    this.scene.add(mesh);

    this.activeBursts.push({
      life: 0.55,
      maxLife: 0.55,
      update: (t) => {
        const scale = 0.9 + t * 0.45;
        mesh.scale.setScalar(scale);
        mesh.material.opacity = 0.16 * (1 - t);
        mesh.rotation.y += 0.05;
      },
      dispose: () => {
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
  }

  spawnResonanceBurst(playerPos) {
    const group = new THREE.Group();
    group.position.set(playerPos.x, 0.2, playerPos.z);
    this.scene.add(group);

    const rings = [];
    for (let i = 0; i < 3; i++) {
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(0.7 + i * 0.45, 0.76 + i * 0.45, 48),
        new THREE.MeshBasicMaterial({
          color: 0x73fff2,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide
        })
      );
      mesh.rotation.x = -Math.PI / 2;
      group.add(mesh);
      rings.push(mesh);
    }

    this.activeBursts.push({
      life: 0.65,
      maxLife: 0.65,
      update: (t) => {
        group.position.y = 0.2 + t * 0.35;
        rings.forEach((mesh, i) => {
          mesh.scale.setScalar(1 + t * (0.8 + i * 0.25));
          mesh.material.opacity = 0.28 * (1 - t);
        });
      },
      dispose: () => {
        this.scene.remove(group);
        rings.forEach((mesh) => {
          mesh.geometry.dispose();
          mesh.material.dispose();
        });
      }
    });
  }
}

function getReactionDecay(kind) {
  const text = String(kind || '').toLowerCase();
  if (text === 'blade') return 3.8;
  if (text === 'vacuum') return 2.3;
  if (text === 'shield') return 1.7;
  if (text === 'pulse') return 2.8;
  return 2.4;
}

function getAbilityHudDuration(kind) {
  const text = String(kind || '').toLowerCase();
  if (text === 'shield') return 1.35;
  if (text === 'vacuum') return 1.1;
  if (text === 'blade') return 0.95;
  if (text === 'pulse') return 0.9;
  return 0.85;
}

function getAbilityLabel(kind) {
  const text = String(kind || '').toLowerCase();
  if (text === 'shield') return 'Shield Field';
  if (text === 'vacuum') return 'Vacuum Draw';
  if (text === 'blade') return 'Blade Shear';
  if (text === 'pulse') return 'Standard Pulse';
  return text || 'Ability';
}
