import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class PlayerCoreSystem {
  constructor(state, scene) {
    this.state = state;
    this.scene = scene;

    this.mesh = this.createMesh();
    this.scene.add(this.mesh);

    this.velocity = new THREE.Vector3();
    this.moveIntent = new THREE.Vector2();
    this.moveScale = 1;

    this.pulse = {
      active: false,
      timer: 0,
      duration: 0.65,
      mode: "standard_pulse"
    };
  }

  createMesh() {
    const group = new THREE.Group();

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.9, 2),
      new THREE.MeshStandardMaterial({
        color: 0x8fd8ff,
        emissive: 0x5fc8ff,
        emissiveIntensity: 0.75,
        roughness: 0.22,
        metalness: 0.14
      })
    );

    const shell = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.28, 0),
      new THREE.MeshStandardMaterial({
        color: 0xcde8ff,
        emissive: 0x86d9ff,
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0.16,
        roughness: 0.36,
        metalness: 0.08
      })
    );

    group.add(core);
    group.add(shell);

    group.userData.coreMesh = core;
    group.userData.shellMesh = shell;
    group.position.set(0, 1.5, 8);

    return group;
  }

  applyCoreProfile() {
    const s = this.state.get();
    const coreState = s.core || {};
    const coreMesh = this.mesh.userData.coreMesh;
    const shellMesh = this.mesh.userData.shellMesh;

    const scale = Number(coreState.runtimeScale ?? 1);
    const glow = Number(coreState.runtimeGlow ?? 1);
    const recipeEffect = s.runtime?.activeRecipeEffects?.[0] || "";

    this.mesh.scale.setScalar(scale);

    if (coreMesh?.material) {
      coreMesh.material.emissiveIntensity = 0.5 * glow + 0.25;
    }

    if (shellMesh?.material) {
      shellMesh.material.emissiveIntensity = 0.15 * glow + 0.05;
      shellMesh.material.opacity = clamp(0.1 + glow * 0.06, 0.08, 0.34);

      if (recipeEffect.includes("energized")) {
        shellMesh.material.emissive.setHex(0x8fe8ff);
        shellMesh.material.opacity = clamp(
          shellMesh.material.opacity + 0.06,
          0.08,
          0.42
        );
      } else if (recipeEffect.includes("heavy")) {
        shellMesh.material.emissive.setHex(0x9aaaff);
        shellMesh.material.opacity = clamp(
          shellMesh.material.opacity + 0.03,
          0.08,
          0.4
        );
      } else if (recipeEffect.includes("volatile")) {
        shellMesh.material.emissive.setHex(0xa6ffd3);
        shellMesh.material.opacity = clamp(
          shellMesh.material.opacity + 0.05,
          0.08,
          0.42
        );
      } else {
        shellMesh.material.emissive.setHex(0x86d9ff);
      }
    }
  }

  setPosition(x, y, z) {
    this.mesh.position.set(x, y, z);
  }

  setMoveIntent(x, z, scale = 1) {
    this.moveIntent.set(x, z);
    this.moveScale = scale;
  }

  triggerPulse() {
    const s = this.state.get();
    const pulseProfile = s.core?.pulseProfile || "standard_pulse";

    this.pulse.active = true;
    this.pulse.timer = 0;
    this.pulse.mode = pulseProfile;
    this.pulse.duration = getPulseDuration(pulseProfile);
  }

  update(dt) {
    const s = this.state.get();
    const coreState = s.core || {};
    const movementProfile = coreState.movementProfile || "glide";
    const runtimeSpeed = Number(coreState.runtimeSpeed ?? 1);

    let baseSpeed = getMovementSpeed(movementProfile) * runtimeSpeed;
    let accel = getMovementAcceleration(movementProfile);
    let damping = getMovementDamping(movementProfile);

    const chemistryField =
      this.state.get().runtime?.activeChemistryFields?.[0] || "neutral";

    if (chemistryField === "energized") {
      baseSpeed *= 1.12;
      accel *= 1.08;
    } else if (chemistryField === "heavy") {
      baseSpeed *= 0.82;
      damping = Math.min(0.96, damping + 0.05);
    } else if (chemistryField === "volatile") {
      baseSpeed *= 1.04;
      accel *= 1.16;
    }

    const target = new THREE.Vector3(
      this.moveIntent.x * baseSpeed * this.moveScale,
      0,
      this.moveIntent.y * baseSpeed * this.moveScale
    );

    this.velocity.x = lerp(this.velocity.x, target.x, accel * dt * 6);
    this.velocity.z = lerp(this.velocity.z, target.z, accel * dt * 6);

    if (Math.abs(this.moveIntent.x) < 0.001) {
      this.velocity.x *= Math.pow(damping, dt * 60);
    }
    if (Math.abs(this.moveIntent.y) < 0.001) {
      this.velocity.z *= Math.pow(damping, dt * 60);
    }

    this.mesh.position.x += this.velocity.x * dt;
    this.mesh.position.z += this.velocity.z * dt;

    const moveAmount = Math.abs(this.velocity.x) + Math.abs(this.velocity.z);
    this.mesh.rotation.y += dt * (0.7 + moveAmount * 0.08);
    this.mesh.rotation.x += dt * (0.22 + moveAmount * 0.03);

    const bob = Math.sin(performance.now() * 0.0036) * 0.05;
    this.mesh.position.y = 1.5 + bob;

    return this.mesh.position;
  }

  updatePulse(dt, pulseRing, playerPos) {
    if (!this.pulse.active) {
      if (pulseRing) {
        pulseRing.material.opacity = 0;
        pulseRing.scale.setScalar(1);
        pulseRing.position.set(playerPos.x, 0.04, playerPos.z);
      }

      return {
        active: false,
        mode: this.pulse.mode
      };
    }

    this.pulse.timer += dt;

    const t = clamp(this.pulse.timer / this.pulse.duration, 0, 1);
    const radiusScale = getPulseRadiusScale(this.pulse.mode, t);
    const opacity = (1 - t) * getPulseOpacity(this.pulse.mode);

    if (pulseRing) {
      pulseRing.position.set(playerPos.x, 0.04, playerPos.z);
      pulseRing.scale.setScalar(radiusScale);
      pulseRing.material.opacity = opacity;
      pulseRing.material.color.setHex(getPulseColor(this.pulse.mode));
    }

    if (this.pulse.timer >= this.pulse.duration) {
      this.pulse.active = false;
    }

    return {
      active: this.pulse.active,
      mode: this.pulse.mode,
      progress: t
    };
  }
}

function getMovementSpeed(profile) {
  switch (profile) {
    case "heavy":
      return 5.4;
    case "nimble":
      return 9.1;
    case "drift":
      return 7.3;
    case "surge":
      return 8.3;
    case "glide":
    default:
      return 7.0;
  }
}

function getMovementAcceleration(profile) {
  switch (profile) {
    case "heavy":
      return 0.9;
    case "nimble":
      return 1.8;
    case "drift":
      return 0.75;
    case "surge":
      return 1.35;
    case "glide":
    default:
      return 1.15;
  }
}

function getMovementDamping(profile) {
  switch (profile) {
    case "heavy":
      return 0.83;
    case "nimble":
      return 0.74;
    case "drift":
      return 0.93;
    case "surge":
      return 0.8;
    case "glide":
    default:
      return 0.87;
  }
}

function getPulseDuration(profile) {
  switch (profile) {
    case "wide_pulse":
      return 0.9;
    case "focused_pulse":
      return 0.45;
    case "slow_heavy_pulse":
      return 1.05;
    case "fast_light_pulse":
      return 0.38;
    case "standard_pulse":
    default:
      return 0.65;
  }
}

function getPulseRadiusScale(profile, t) {
  const base =
    profile === "wide_pulse"
      ? 9.5
      : profile === "focused_pulse"
      ? 4.5
      : profile === "slow_heavy_pulse"
      ? 11.0
      : profile === "fast_light_pulse"
      ? 5.5
      : 7.0;

  return 1 + t * base;
}

function getPulseOpacity(profile) {
  switch (profile) {
    case "wide_pulse":
      return 0.42;
    case "focused_pulse":
      return 0.7;
    case "slow_heavy_pulse":
      return 0.55;
    case "fast_light_pulse":
      return 0.62;
    case "standard_pulse":
    default:
      return 0.5;
  }
}

function getPulseColor(profile) {
  switch (profile) {
    case "wide_pulse":
      return 0x89cfff;
    case "focused_pulse":
      return 0xb6f2ff;
    case "slow_heavy_pulse":
      return 0x7bbcff;
    case "fast_light_pulse":
      return 0xd8fbff;
    case "standard_pulse":
    default:
      return 0x8fd8ff;
  }
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}