import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class RegionStageSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;

    this.stageRoot = new THREE.Group();
    this.stageRoot.name = "sandbox-stage-root";
    this.scene.add(this.stageRoot);

    this.activeStageConfig = null;
    this.lastSignature = "";

    this.floorMesh = null;
    this.perimeterMeshes = [];
    this.layoutMeshes = [];
    this.markerMeshes = [];
    this.accentLight = null;
    this.activeRecipeEffect = "";
    this.recipeMood = "neutral";
  }

  rebuildIfNeeded() {
    const s = this.state.get();

    const signature = JSON.stringify({
      actId: s.scene?.selectedActId || "",
      regionId: s.scene?.selectedRegionId || "",
      chamberId: s.scene?.selectedChamberId || "",
      runtimeRadius: s.region?.runtimeRadius ?? 72,
      runtimeWidth: s.region?.runtimeWidth ?? 144,
      runtimeDepth: s.region?.runtimeDepth ?? 144,
      perimeterStyle: s.region?.perimeterStyle || "ring",
      runtimeLayoutStyle: s.chamber?.runtimeLayoutStyle || "open"
    });

    if (signature === this.lastSignature) return;

    this.lastSignature = signature;
    this.rebuildStage();
  }

  rebuildStage() {
    this.clearStage();

    const s = this.state.get();
    const region = this.state.getActiveRegion?.() || {};
    const chamber = this.state.getActiveChamber?.() || {};

    const runtimeRadius = Number(s.region?.runtimeRadius ?? region.runtimeRadius ?? 72);
    const runtimeWidth = Number(s.region?.runtimeWidth ?? region.runtimeWidth ?? runtimeRadius * 2);
    const runtimeDepth = Number(s.region?.runtimeDepth ?? region.runtimeDepth ?? runtimeRadius * 2);
    const perimeterStyle = s.region?.perimeterStyle || region.perimeterStyle || "ring";
    const layoutStyle = s.chamber?.runtimeLayoutStyle || chamber.runtimeLayoutStyle || "open";

    this.activeStageConfig = {
      radius: runtimeRadius,
      width: runtimeWidth,
      depth: runtimeDepth,
      perimeterStyle,
      layoutStyle,
      boundaryPadding: 8
    };

    this.buildFloor(runtimeWidth, runtimeDepth);
    this.buildPerimeter(perimeterStyle, runtimeWidth, runtimeDepth);
    this.buildLayout(layoutStyle, runtimeWidth, runtimeDepth);
    this.buildMarkers(runtimeWidth, runtimeDepth);
    this.ensureAccentLight();
  }

  clearStage() {
    if (this.floorMesh) {
      this.stageRoot.remove(this.floorMesh);
      this.floorMesh.geometry.dispose?.();
      this.floorMesh.material.dispose?.();
      this.floorMesh = null;
    }

    this.perimeterMeshes.forEach((mesh) => {
      this.stageRoot.remove(mesh);
      mesh.geometry.dispose?.();
      mesh.material.dispose?.();
    });
    this.perimeterMeshes = [];

    this.layoutMeshes.forEach((mesh) => {
      this.stageRoot.remove(mesh);
      mesh.geometry.dispose?.();
      mesh.material.dispose?.();
    });
    this.layoutMeshes = [];

    this.markerMeshes.forEach((mesh) => {
      this.stageRoot.remove(mesh);
      mesh.geometry.dispose?.();
      mesh.material.dispose?.();
    });
    this.markerMeshes = [];

    if (this.accentLight) {
      this.stageRoot.remove(this.accentLight);
      this.accentLight = null;
    }
  }

  buildFloor(width, depth) {
    const geometry = new THREE.CylinderGeometry(width * 0.5, width * 0.5, 2, 96);
    geometry.scale(1, 1, depth / width);

    const material = new THREE.MeshStandardMaterial({
      color: 0x80d8ff,
      emissive: 0x2f7ea6,
      emissiveIntensity: 0.16,
      roughness: 0.6,
      metalness: 0.08,
      transparent: true,
      opacity: 0.92
    });

    const floor = new THREE.Mesh(geometry, material);
    floor.position.set(0, -1, 0);
    floor.receiveShadow = false;

    this.floorMesh = floor;
    this.stageRoot.add(floor);
  }

  buildPerimeter(style, width, depth) {
    if (style === "open") return;

    if (style === "ring") {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(Math.min(width, depth) * 0.48, 1.8, 18, 100),
        new THREE.MeshStandardMaterial({
          color: 0xb7dfff,
          emissive: 0x77bfff,
          emissiveIntensity: 0.12,
          roughness: 0.42,
          metalness: 0.1,
          transparent: true,
          opacity: 0.24
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.15;
      ring.scale.z = depth / width;
      this.stageRoot.add(ring);
      this.perimeterMeshes.push(ring);
      return;
    }

    if (style === "wall") {
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xd7ecff,
        emissive: 0x69bfff,
        emissiveIntensity: 0.06,
        roughness: 0.5,
        metalness: 0.08,
        transparent: true,
        opacity: 0.22
      });

      const halfW = width * 0.5;
      const halfD = depth * 0.5;
      const wallH = 10;
      const thick = 2.4;

      const north = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, thick), wallMat.clone());
      north.position.set(0, wallH * 0.5 - 1, -halfD);
      const south = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, thick), wallMat.clone());
      south.position.set(0, wallH * 0.5 - 1, halfD);
      const west = new THREE.Mesh(new THREE.BoxGeometry(thick, wallH, depth), wallMat.clone());
      west.position.set(-halfW, wallH * 0.5 - 1, 0);
      const east = new THREE.Mesh(new THREE.BoxGeometry(thick, wallH, depth), wallMat.clone());
      east.position.set(halfW, wallH * 0.5 - 1, 0);

      [north, south, west, east].forEach((mesh) => {
        this.stageRoot.add(mesh);
        this.perimeterMeshes.push(mesh);
      });
      return;
    }

    if (style === "pillars") {
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0xe5f2ff,
        emissive: 0x83ccff,
        emissiveIntensity: 0.08,
        roughness: 0.38,
        metalness: 0.12,
        transparent: true,
        opacity: 0.3
      });

      const halfW = width * 0.42;
      const halfD = depth * 0.42;
      const positions = [
        [-halfW, 4, -halfD],
        [halfW, 4, -halfD],
        [-halfW, 4, halfD],
        [halfW, 4, halfD]
      ];

      positions.forEach(([x, y, z]) => {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(2.2, 2.8, 10, 18),
          pillarMat.clone()
        );
        pillar.position.set(x, y, z);
        this.stageRoot.add(pillar);
        this.perimeterMeshes.push(pillar);
      });
    }
  }

  buildLayout(style, width, depth) {
    if (style === "open") return;

    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xc8f3ff,
      emissive: 0x8dd6ff,
      emissiveIntensity: 0.1,
      roughness: 0.46,
      metalness: 0.08,
      transparent: true,
      opacity: 0.24
    });

    const addMesh = (mesh) => {
      this.stageRoot.add(mesh);
      this.layoutMeshes.push(mesh);
    };

    if (style === "lanes") {
      const laneW = width * 0.16;
      const laneD = depth * 0.72;
      const xs = [-width * 0.22, 0, width * 0.22];

      xs.forEach((x) => {
        const lane = new THREE.Mesh(
          new THREE.BoxGeometry(laneW, 0.3, laneD),
          baseMat.clone()
        );
        lane.position.set(x, 0.16, 0);
        addMesh(lane);
      });
      return;
    }

    if (style === "islands") {
      const points = [
        [-width * 0.22, 0, -depth * 0.1],
        [width * 0.18, 0, -depth * 0.22],
        [-width * 0.05, 0, depth * 0.24],
        [width * 0.26, 0, depth * 0.16]
      ];

      points.forEach(([x, y, z], i) => {
        const island = new THREE.Mesh(
          new THREE.CylinderGeometry(8 + i * 1.5, 10 + i * 1.5, 0.8, 24),
          baseMat.clone()
        );
        island.position.set(x, y + 0.4, z);
        addMesh(island);
      });
      return;
    }

    if (style === "cross") {
      const stripA = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.14, 0.32, depth * 0.74),
        baseMat.clone()
      );
      stripA.position.set(0, 0.16, 0);

      const stripB = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.74, 0.32, depth * 0.14),
        baseMat.clone()
      );
      stripB.position.set(0, 0.16, 0);

      addMesh(stripA);
      addMesh(stripB);
      return;
    }

    if (style === "pocket") {
      const center = new THREE.Mesh(
        new THREE.CylinderGeometry(12, 14, 0.5, 28),
        baseMat.clone()
      );
      center.position.set(0, 0.2, 0);

      const pocketA = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.18, 0.25, depth * 0.24),
        baseMat.clone()
      );
      pocketA.position.set(-width * 0.26, 0.13, depth * 0.18);

      const pocketB = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.22, 0.25, depth * 0.16),
        baseMat.clone()
      );
      pocketB.position.set(width * 0.24, 0.13, -depth * 0.2);

      addMesh(center);
      addMesh(pocketA);
      addMesh(pocketB);
    }
  }

  buildMarkers(width, depth) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf2fbff,
      emissive: 0xc7efff,
      emissiveIntensity: 0.16,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.32
    });

    const top = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.1, 10, 14), mat.clone());
    top.position.set(0, 4, -depth * 0.34);

    const left = new THREE.Mesh(new THREE.SphereGeometry(3.6, 18, 18), mat.clone());
    left.position.set(-width * 0.28, 2.4, 0);

    const right = new THREE.Mesh(new THREE.SphereGeometry(3.2, 18, 18), mat.clone());
    right.position.set(width * 0.28, 2.2, 0);

    [top, left, right].forEach((mesh) => {
      this.stageRoot.add(mesh);
      this.markerMeshes.push(mesh);
    });
  }

  ensureAccentLight() {
    const light = new THREE.PointLight(0x8fd8ff, 2.2, 180, 2);
    light.position.set(0, 18, 0);
    this.stageRoot.add(light);
    this.accentLight = light;
  }

  getRecommendedSpawn() {
    const s = this.state.get();
    return {
      x: Number(s.chamber?.spawnOffsetX ?? 0),
      y: 1.5,
      z: Number(s.chamber?.spawnOffsetZ ?? 0)
    };
  }

  getWorldExtents() {
    const s = this.state.get();
    const width = Number(s.region?.runtimeWidth ?? 144);
    const depth = Number(s.region?.runtimeDepth ?? 144);
    const padding = 8;

    return {
      minX: -width * 0.5 + padding,
      maxX: width * 0.5 - padding,
      minZ: -depth * 0.5 + padding,
      maxZ: depth * 0.5 - padding
    };
  }


  applyRecipeInfluence() {
    const s = this.state.get();
    const effectId = s.runtime?.activeRecipeEffects?.[0] || "";
    this.activeRecipeEffect = effectId;

    if (effectId.includes("energized")) {
      this.recipeMood = "energized";
    } else if (effectId.includes("heavy")) {
      this.recipeMood = "heavy";
    } else if (effectId.includes("volatile")) {
      this.recipeMood = "volatile";
    } else {
      this.recipeMood = "neutral";
    }

    const floorMat = this.floorMesh?.material;
    if (floorMat) {
      if (this.recipeMood === "energized") {
        floorMat.emissive.setHex(0x4bbcff);
        floorMat.emissiveIntensity = 0.24;
      } else if (this.recipeMood === "heavy") {
        floorMat.emissive.setHex(0x7288ff);
        floorMat.emissiveIntensity = 0.18;
      } else if (this.recipeMood === "volatile") {
        floorMat.emissive.setHex(0x5cffb2);
        floorMat.emissiveIntensity = 0.22;
      } else {
        floorMat.emissive.setHex(0x2f7ea6);
        floorMat.emissiveIntensity = 0.16;
      }
    }

    this.perimeterMeshes.forEach((mesh) => {
      const mat = mesh.material;
      if (!mat) return;

      if (this.recipeMood === "energized") {
        mat.emissive?.setHex?.(0x6fd6ff);
        mat.emissiveIntensity = 0.18;
        mat.opacity = Math.max(mat.opacity ?? 0.2, 0.28);
      } else if (this.recipeMood === "heavy") {
        mat.emissive?.setHex?.(0x98a7ff);
        mat.emissiveIntensity = 0.1;
        mat.opacity = Math.max(mat.opacity ?? 0.2, 0.26);
      } else if (this.recipeMood === "volatile") {
        mat.emissive?.setHex?.(0x8dffbd);
        mat.emissiveIntensity = 0.16;
        mat.opacity = Math.max(mat.opacity ?? 0.2, 0.3);
      }
    });

    if (this.accentLight) {
      if (this.recipeMood === "energized") {
        this.accentLight.color.setHex(0x88dcff);
        this.accentLight.intensity = 2.8;
      } else if (this.recipeMood === "heavy") {
        this.accentLight.color.setHex(0x9caeff);
        this.accentLight.intensity = 2.1;
      } else if (this.recipeMood === "volatile") {
        this.accentLight.color.setHex(0x96ffc6);
        this.accentLight.intensity = 2.6;
      } else {
        this.accentLight.color.setHex(0x8fd8ff);
        this.accentLight.intensity = 2.2;
      }
    }
  }


   update(dt, elapsed) {
    this.applyRecipeInfluence();

    const layoutAmp =
      this.recipeMood === "energized"
        ? 0.004
        : this.recipeMood === "volatile"
        ? 0.005
        : this.recipeMood === "heavy"
        ? 0.001
        : 0.0015;

    this.layoutMeshes.forEach((mesh, i) => {
      mesh.position.y += Math.sin(elapsed * 0.8 + i * 0.6) * layoutAmp;

      if (this.recipeMood === "energized") {
        mesh.rotation.y += dt * (0.12 + i * 0.02);
      } else if (this.recipeMood === "volatile") {
        mesh.rotation.z = Math.sin(elapsed * 1.8 + i) * 0.04;
      } else if (this.recipeMood === "heavy") {
        mesh.scale.y = 1.02;
      } else {
        mesh.rotation.z = 0;
        mesh.scale.y = 1;
      }
    });

    this.markerMeshes.forEach((mesh, i) => {
      mesh.rotation.y += dt * (0.18 + i * 0.04);
      mesh.position.y += Math.sin(elapsed * 1.2 + i) * 0.003;
    });

    if (this.floorMesh) {
      const base =
        this.recipeMood === "energized"
          ? 0.22
          : this.recipeMood === "volatile"
          ? 0.2
          : this.recipeMood === "heavy"
          ? 0.17
          : 0.14;

      this.floorMesh.material.emissiveIntensity =
        base + Math.sin(elapsed * 0.45) * 0.015;
    }
  }

}