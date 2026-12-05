import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class PlayerCoreSystem {
  constructor(sandboxState, scene) {
    this.state = sandboxState;
    this.scene = scene;
    this.intent = { x: 0, z: 0, scale: 0 };
    this.pulseTime = 0;
    this.moveSpeedFactor = 1;
    this.moveDamping = 0.9;
    this.velocity = new THREE.Vector3();
    this.lastPulseRadius = 0;
    this.lastPulseState = {
      active: false,
      radius: 0,
      mode: "standard",
      colorFamily: "cyan"
    };

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 32, 32),
      new THREE.MeshStandardMaterial({
        color: 0xf3fbff,
        emissive: 0x19334d,
        emissiveIntensity: 0.3,
        roughness: 0.35,
        metalness: 0.15
      })
    );

    this.mesh.position.set(0, 1.5, 0);
    scene.add(this.mesh);
  }

  applyCoreProfile() {
    const core = this.state.getResolvedCoreProfile();
    if (!core) return;

    const size = Number(core.size ?? 1);
    const stability = Number(core.stability ?? 0.8);
    const resonance = Number(core.resonance ?? 0.2);

    const radius = 1.05 + size * 0.42;
    this.mesh.scale.setScalar(radius / 1.4);

    this.mesh.material.emissiveIntensity = 0.18 + resonance * 0.95;
    this.mesh.material.roughness = clamp(0.18 + (1.2 - stability) * 0.42, 0.08, 1);
    this.mesh.material.metalness = clamp(0.08 + resonance * 0.18, 0, 0.45);

    this.moveSpeedFactor = clamp(0.82 + resonance * 0.28 - size * 0.06, 0.55, 1.35);
    this.moveDamping = clamp(0.78 + stability * 0.16, 0.76, 0.97);
  }

  setPosition(x, y, z) {
    this.mesh.position.set(x, y, z);
  }

  setMoveIntent(x, z, scale) {
    this.intent = { x, z, scale };
  }

  update(dt) {
    const len = Math.hypot(this.intent.x, this.intent.z);
    let moveX = 0;
    let moveZ = 0;

    if (len > 0) {
      moveX = (this.intent.x / len) * this.intent.scale * this.moveSpeedFactor;
      moveZ = (this.intent.z / len) * this.intent.scale * this.moveSpeedFactor;
    }

    this.velocity.x += moveX;
    this.velocity.z += moveZ;
    this.velocity.x *= this.moveDamping;
    this.velocity.z *= this.moveDamping;

    this.mesh.position.x += this.velocity.x;
    this.mesh.position.z += this.velocity.z;

    this.mesh.rotation.y += dt * (0.35 + Math.abs(this.velocity.x + this.velocity.z) * 0.4);

    return this.mesh.position;
  }

  triggerPulse() {
    this.pulseTime = 0.0001;
    this.lastPulseRadius = 0;
  }

  updatePulse(dt, ring, playerPos) {
    const pulse = this.state.get().pulseConfig || {
      radius: 1,
      speed: 1,
      colorFamily: "cyan",
      interactionMode: "standard"
    };

    if (this.pulseTime <= 0) {
      ring.material.opacity = 0;
      this.lastPulseRadius = 0;
      this.lastPulseState = {
        active: false,
        radius: 0,
        mode: pulse.interactionMode,
        colorFamily: pulse.colorFamily
      };
      return this.lastPulseState;
    }

    const core = this.state.getResolvedCoreProfile();
    const resonance = Number(core?.resonance ?? 0.2);
    const size = Number(core?.size ?? 1);
    const pulseRadiusMult = Number(pulse.radius ?? 1);
    const pulseSpeedMult = Number(pulse.speed ?? 1);

    this.pulseTime += dt * pulseSpeedMult;
    const t = this.pulseTime;

    ring.position.set(playerPos.x, 0.04, playerPos.z);

    const radius =
      1 + t * (14 + resonance * 10 + size * 2.5) * pulseRadiusMult;

    ring.scale.set(radius, radius, radius);
    ring.material.opacity = Math.max(
      0,
      0.72 - t * (1.0 - Math.min(0.35, resonance * 0.15))
    );

    applyPulseColor(ring.material.color, pulse.colorFamily, resonance);

    this.lastPulseRadius = radius;

    if (t > 0.72) {
      this.pulseTime = 0;
      this.lastPulseRadius = 0;
      this.lastPulseState = {
        active: false,
        radius: 0,
        mode: pulse.interactionMode,
        colorFamily: pulse.colorFamily
      };
      return this.lastPulseState;
    }

    this.lastPulseState = {
      active: true,
      radius,
      mode: pulse.interactionMode,
      colorFamily: pulse.colorFamily
    };

    return this.lastPulseState;
  }
}

function applyPulseColor(color, family, resonance) {
  switch (family) {
    case "gold":
      color.setHSL(0.14, 0.82, 0.68 + resonance * 0.08);
      break;
    case "violet":
      color.setHSL(0.78, 0.72, 0.72 + resonance * 0.06);
      break;
    case "green":
      color.setHSL(0.35, 0.72, 0.68 + resonance * 0.06);
      break;
    case "white":
      color.setHSL(0, 0, 0.86 + resonance * 0.06);
      break;
    case "cyan":
    default:
      color.setHSL(0.56 + resonance * 0.1, 0.8, 0.78);
      break;
  }
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}