import * as THREE from "three";

function resolveGuideStyle(spec = {}) {
  const label = String(spec.label || "").toLowerCase();

  if (spec.color) {
    return {
      color: spec.color,
      emissive: spec.emissive || spec.color,
      aura: spec.aura || spec.color
    };
  }

  if (label.includes("pulse") || label.includes("vascular")) {
    return { color: 0x8fe8ff, emissive: 0x59d6ff, aura: 0x59d6ff };
  }

  if (label.includes("silt") || label.includes("burrow")) {
    return { color: 0xd7b37a, emissive: 0xb88349, aura: 0xb88349 };
  }

  if (label.includes("grave") || label.includes("witness")) {
    return { color: 0xe8d8ff, emissive: 0xc19dff, aura: 0xc19dff };
  }

  return { color: 0xcff6ff, emissive: 0x9de7ff, aura: 0x9de7ff };
}

function makeLabelSprite(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(8, 14, 20, 0.78)";
  ctx.fillRect(0, 12, canvas.width, 72);

  ctx.strokeStyle = "rgba(210, 240, 255, 0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 13, canvas.width - 2, 70);

  ctx.font = "28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e8fbff";
  ctx.fillText(text || "Guide", canvas.width * 0.5, canvas.height * 0.5);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(70, 18, 1);
  sprite.position.y = 34;
  return sprite;
}

export class GuideEntity {
  constructor(game, spec = {}) {
    this.game = game;
    this.spec = spec;
    this.pos = spec.spawn || spec;
    this.mesh = null;
    this.ring = null;
    this.sprite = null;
    this.group = null;
    this.baseY = this.pos.y ?? 20;
    this.phase = Math.random() * Math.PI * 2;
    this.playerNear = false;
    this.pulseTimer = 0;
    this.shieldTimer = 0;
    this.vacuumTimer = 0;
  }

  spawn() {
    const style = resolveGuideStyle(this.spec);

    this.group = new THREE.Group();
    this.group.position.set(this.pos.x, this.baseY, this.pos.z);

    this.mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(12, 0),
      new THREE.MeshStandardMaterial({
        color: style.color,
        emissive: style.emissive,
        emissiveIntensity: 0.9,
        roughness: 0.28,
        metalness: 0.08
      })
    );
    this.group.add(this.mesh);

    this.ring = new THREE.Mesh(
      new THREE.TorusGeometry(18, 2.4, 12, 42),
      new THREE.MeshStandardMaterial({
        color: style.aura,
        emissive: style.aura,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.58
      })
    );
    this.ring.rotation.x = Math.PI * 0.5;
    this.ring.position.y = -10;
    this.group.add(this.ring);

    this.sprite = makeLabelSprite(this.spec.label || "Guide");
    this.group.add(this.sprite);

    this.game.scene.add(this.group);
  }

  getPosition() {
    return this.group?.position || null;
  }

  pulse() {
    this.pulseTimer = 0.4;
  }

  shield() {
    this.shieldTimer = 0.25;
  }

  vacuumToward(target, strength = 3) {
    if (!this.group) return;
    const dir = target.clone().sub(this.group.position);
    if (dir.lengthSq() === 0) return;
    dir.normalize();
    this.group.position.addScaledVector(dir, strength);
    this.vacuumTimer = 0.15;
  }

  update(dt, elapsed) {
    if (!this.group || !this.mesh || !this.ring) return;

    const bob = Math.sin(elapsed * 1.8 + this.phase) * 5;
    this.group.position.y = this.baseY + bob;

    this.mesh.rotation.y += dt * 0.9;
    this.mesh.rotation.x += dt * 0.25;

    this.ring.rotation.z += dt * 0.7;
    this.ring.scale.setScalar(1 + Math.sin(elapsed * 2.1 + this.phase) * 0.06);

    const player = this.game?.stateManager?.current?.player?.mesh;
    if (player) {
      const dist = player.position.distanceTo(this.group.position);
      const near = dist < 78;

      if (near !== this.playerNear) {
        this.playerNear = near;
        this.ring.material.opacity = near ? 0.95 : 0.58;
        this.ring.material.emissiveIntensity = near ? 1.25 : 0.85;
        this.sprite.material.opacity = near ? 1 : 0.82;
      }
    }

    this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    this.vacuumTimer = Math.max(0, this.vacuumTimer - dt);

    if (this.pulseTimer > 0) {
      this.ring.material.opacity = 1;
      this.ring.material.emissiveIntensity = 1.6;
    }

    if (this.shieldTimer > 0) {
      this.mesh.material.emissiveIntensity = 1.35;
    } else {
      this.mesh.material.emissiveIntensity = 0.9;
    }

    if (this.vacuumTimer > 0) {
      this.sprite.material.opacity = 1;
    }
  }

  dispose() {
    if (this.group) {
      this.game.scene.remove(this.group);
    }
  }
}