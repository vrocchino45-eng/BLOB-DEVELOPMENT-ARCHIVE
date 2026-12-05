import * as THREE from "three";


export class StageSystem {
  constructor(app) { this.app = app; }

  worldToStagePosition(x, y) {
    const a = this.app;
    return new THREE.Vector3(x - a.stage.world.width * 0.5, 0, y - a.stage.world.height * 0.5);
  }

  loadStage(stageId) {
    const a = this.app;
    const stage = a.versionResolver?.getChamber(stageId);
    if (!stage) throw new Error(`Unknown stage: ${stageId}`);

    a.stage = stage;
    a.currentStageRules = a.versionResolver?.getChamberRules(stageId) || {};
    a.exitInRange = null;
    a.nearestEntity = null;
    a.finalChoiceInRange = null;

    if (a.stageRuntime) {
      a.scene.remove(a.stageRuntime);
      a.disposeGroup(a.stageRuntime);
    }

    a.stageRuntime = new THREE.Group();
    a.stageRuntime.name = `stage_${stageId}`;
    a.scene.add(a.stageRuntime);

    a.scene.background = new THREE.Color(stage.palette.backgroundOuter);
    a.scene.fog.color = new THREE.Color(stage.palette.backgroundOuter);

    this.buildEnvironment(stage);
    this.buildNutrients(stage);
    this.buildRelics(stage);
    this.buildEntities(stage);
    this.buildExits(stage);
    this.buildOverlayAnchorExits(stage);

    if (!a.player) {
      a.player = a.playerSystem.createPlayer();
      a.scene.add(a.player);
    }

    const spawn = this.worldToStagePosition(stage.playerSpawn.x, stage.playerSpawn.y);
    a.player.position.copy(spawn);
    a.player.position.y = 18;
    a.playerVelocity.set(0, 0, 0);
    a.playerFacing.set(0, 0, 1);

    a.progressionSystem.onStageLoaded(stageId);
    a.cinematicSystem?.resetForStage(stageId);
    a.chapterBeatSystem?.onStageLoaded(stageId);
    a.fieldMeaningSystem?.onStageLoaded(stageId);
    a.fieldSignalState = null;
    a.fieldSocialState = null;
    a.fieldHelixState = null;
    a.inversionSystem?.onStageLoaded(stageId);
    a.act3DeepeningSystem?.onStageLoaded(stageId);
    a.convergenceSystem?.onStageLoaded(stageId);
    a.endingResolutionSystem?.onStageLoaded(stageId);
    a.v2MeaningSystem?.onStageLoaded(stageId);
    a.v2MeaningSystemPassB?.onStageLoaded(stageId);
    a.v2ChamberIdentitySystem?.onStageLoaded(stageId);
    a.v2PolishSystem?.onStageLoaded(stageId);
  }

  buildEnvironment(stage) {
    const a = this.app;
    const group = a.stageRuntime;
    const radius = Math.max(stage.world.width, stage.world.height) * 0.58;

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 120),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(stage.palette.backgroundInner),
        roughness: 0.96,
        metalness: 0.03
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    group.add(floor);

    const innerFloor = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.72, 96),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(stage.palette.backgroundInner).multiplyScalar(1.12),
        transparent: true,
        opacity: 0.5,
        roughness: 1
      })
    );
    innerFloor.rotation.x = -Math.PI * 0.5;
    innerFloor.position.y = 0.5;
    group.add(innerFloor);

    const shell = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.55, 18, 18, 120),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(stage.palette.line),
        transparent: true,
        opacity: stage.geometry === "corridor" ? 0.08 : 0.13,
        roughness: 0.95
      })
    );
    shell.rotation.x = Math.PI * 0.5;
    shell.position.y = 22;
    group.add(shell);

    const grid = new THREE.GridHelper(
      Math.max(stage.world.width, stage.world.height),
      28,
      new THREE.Color(stage.palette.line),
      new THREE.Color(stage.palette.line)
    );
    grid.position.y = 1.1;
    grid.material.transparent = true;
    grid.material.opacity = stage.geometry === "corridor" ? 0.13 : 0.17;
    group.add(grid);

    const haze = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.92, radius * 1.06, 260, 48, 1, true),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(stage.palette.backgroundInner).multiplyScalar(1.08),
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide
      })
    );
    haze.position.y = 112;
    group.add(haze);

    const starGeo = new THREE.BufferGeometry();
    const count = 120;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * stage.world.width;
      positions[i * 3 + 1] = 120 + Math.random() * 260;
      positions[i * 3 + 2] = (Math.random() - 0.5) * stage.world.height;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    group.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 3, transparent: true, opacity: 0.24, color: new THREE.Color(stage.palette.exit) })));

    if (stage.geometry === "corridor") {
      const corridorLength = stage.world.width;
      const corridorDepth = stage.world.height;
      const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(stage.palette.line), transparent: true, opacity: 0.16, roughness: 0.98 });
      const wallA = new THREE.Mesh(new THREE.BoxGeometry(corridorLength, 110, 20), wallMat);
      wallA.position.set(0, 55, -corridorDepth * 0.5);
      group.add(wallA);
      const wallB = wallA.clone();
      wallB.position.set(0, 55, corridorDepth * 0.5);
      group.add(wallB);

      if (["comb_threshold","b_strand_threshold","octave_spine","beyond_shell","final_integration_route"].includes(stage.id)) {
        for (let i = -4; i <= 4; i += 1) {
          const rib = new THREE.Mesh(
            new THREE.BoxGeometry(10, 130, corridorDepth * 0.72),
            new THREE.MeshStandardMaterial({ color: new THREE.Color(stage.palette.line), transparent: true, opacity: 0.12 })
          );
          rib.position.set(i * 220, 65, 0);
          group.add(rib);
        }
      }
    }
  }

  buildNutrients(stage) {
    const a = this.app;
    for (const nutrient of stage.nutrients || []) {
      const pos = this.worldToStagePosition(nutrient.x, nutrient.y);
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(nutrient.r || 8, 18, 18),
        new THREE.MeshStandardMaterial({
          color: nutrient.color || "#9fe7ff",
          emissive: nutrient.color || "#9fe7ff",
          emissiveIntensity: 0.8,
          roughness: 0.35
        })
      );
      mesh.position.set(pos.x, 16, pos.z);
      Object.assign(mesh.userData, { kind: "nutrient", energy: nutrient.energy || 1, baseY: 16 + Math.random() * 8, phase: Math.random() * Math.PI * 2, vacuumScale: 1 });
      a.stageRuntime.add(mesh);
    }
  }

  buildRelics(stage) { this.app.relicSystem?.buildRelics(stage); }

  buildEntities(stage) {
    const a = this.app;
    for (const entity of stage.entities || []) {
      const pos = this.worldToStagePosition(entity.x, entity.y);
      const group = new THREE.Group();
      group.position.set(pos.x, entity.h || 36, pos.z);

      const body = new THREE.Mesh(
        new THREE.IcosahedronGeometry(entity.r || 18, 1),
        new THREE.MeshStandardMaterial({
          color: entity.color || "#c2ffe9",
          emissive: entity.color || "#c2ffe9",
          emissiveIntensity: 0.42,
          flatShading: true
        })
      );
      group.add(body);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry((entity.r || 18) * 1.35, 2.5, 10, 48),
        new THREE.MeshStandardMaterial({
          color: entity.color || "#c2ffe9",
          emissive: entity.color || "#c2ffe9",
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.28
        })
      );
      halo.rotation.x = Math.PI * 0.5;
      group.add(halo);

      Object.assign(group.userData, {
        kind: "entity", label: entity.label || "entity", entityId: entity.id || entity.label || "entity",
        behavior: entity.behavior || "watcher", home: pos.clone(), health: entity.health || 3,
        maxHealth: entity.maxHealth || entity.health || 3, mass: entity.mass || 1,
        drift: entity.drift || { x: 60, y: 40, h: 36, speed: 0.6 }, phase: Math.random() * Math.PI * 2,
        body, halo, state: "stable"
      });

      a.stageRuntime.add(group);
    }
  }

  buildExits(stage) {
    const a = this.app;
    for (const exit of stage.exits || []) {
      const locked = exit.lockedBy === "both_branches_complete" && !a.progressionSystem.areFirstBranchesComplete();
      const pos = this.worldToStagePosition(exit.x, exit.y);
      const group = new THREE.Group();
      group.position.set(pos.x, 8, pos.z);
      group.userData.kind = "exit";
      group.userData.targetStageId = exit.targetStageId;
      group.userData.radius = exit.r || 42;
      group.userData.locked = locked;
      const exitColor = locked ? "#6d7288" : (exit.color || stage.palette.exit);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(exit.r || 42, 5, 16, 72),
        new THREE.MeshStandardMaterial({ color: exitColor, emissive: exitColor, emissiveIntensity: locked ? 0.15 : 0.8, transparent: true, opacity: locked ? 0.45 : 0.96 })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 10, 120, 10),
        new THREE.MeshStandardMaterial({ color: exitColor, emissive: exitColor, emissiveIntensity: locked ? 0.12 : 0.55, transparent: true, opacity: locked ? 0.12 : 0.22 })
      );
      beacon.position.y = 60;
      group.add(beacon);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(10, 14, 14),
        new THREE.MeshStandardMaterial({ color: exitColor, emissive: exitColor, emissiveIntensity: locked ? 0.18 : 1.0, transparent: true, opacity: locked ? 0.22 : 0.9 })
      );
      crown.position.y = 128;
      group.add(crown);

      a.stageRuntime.add(group);
    }
  }

  buildOverlayAnchorExits(stage) {
    const a = this.app;
    if (a.contentVersion !== "V2") return;

    const overlayExits = a.versionResolver?.getAnchorOverlayExits(stage.id) || [];
    if (!overlayExits.length) return;

    for (const exit of overlayExits) {
      const pos = this.worldToStagePosition(exit.x, exit.y);
      const group = new THREE.Group();
      group.position.set(pos.x, 10, pos.z);

      group.userData.kind = "exit";
      group.userData.targetStageId = exit.targetStageId;
      group.userData.radius = exit.r || 34;
      group.userData.locked = false;
      group.userData.overlay = true;
      group.userData.overlayLabel = exit.label || "overlay route";

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(exit.r || 34, 4, 14, 56),
        new THREE.MeshStandardMaterial({
          color: exit.color || "#ffffff",
          emissive: exit.color || "#ffffff",
          emissiveIntensity: 0.95,
          transparent: true,
          opacity: 0.92
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(5, 8, 96, 10),
        new THREE.MeshStandardMaterial({
          color: exit.color || "#ffffff",
          emissive: exit.color || "#ffffff",
          emissiveIntensity: 0.6,
          transparent: true,
          opacity: 0.22
        })
      );
      beacon.position.y = 48;
      group.add(beacon);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(8, 12, 12),
        new THREE.MeshStandardMaterial({
          color: exit.color || "#ffffff",
          emissive: exit.color || "#ffffff",
          emissiveIntensity: 1,
          transparent: true,
          opacity: 0.9
        })
      );
      crown.position.y = 104;
      group.add(crown);

      a.stageRuntime.add(group);
    }
  }

  update(dt, elapsed) {
    const a = this.app;
    if (!a.stageRuntime || !a.player) return;
    a.exitInRange = null;
    let closest = Infinity;

    a.stageRuntime.traverse((child) => {
      if (child.userData.kind !== "exit") return;

      child.rotation.y += 0.01;
      const dx = child.position.x - a.player.position.x;
      const dz = child.position.z - a.player.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const inRange = dist < child.userData.radius + 36;

      const ring = child.children[0];
      const beacon = child.children[1];
      const crown = child.children[2];
      ring.scale.setScalar(inRange ? 1.08 + Math.sin(elapsed * 4) * 0.03 : 1);
      beacon.material.opacity = inRange ? (child.userData.locked ? 0.18 : 0.34) : (child.userData.locked ? 0.12 : 0.22);
      crown.position.y = 128 + Math.sin(elapsed * 2.4) * 5;

      if (inRange && dist < closest) {
        closest = dist;
        a.exitInRange = child;
      }
    });

    if (a.exitInRange && !a.exitInRange.userData.locked && (a.inputSystem.wasPressed("KeyE") || a.gamepadInteractPressed)) {
      this.loadStage(a.exitInRange.userData.targetStageId);
    }
  }
}
