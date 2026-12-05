import * as THREE from "three";
import { GuideThresholdRegistry } from "../authored/world/GuideThresholdRegistry.js";

export class GuideThresholdWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.exitGroup = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(
        GuideThresholdRegistry.corridorWidth,
        GuideThresholdRegistry.corridorLength
      ),
      new THREE.MeshStandardMaterial({
        color: 0x1a1624,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -30;
    this.group.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x2b2536,
      transparent: true,
      opacity: 0.4
    });

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(12, 70, GuideThresholdRegistry.corridorLength),
      wallMat
    );
    leftWall.position.set(-GuideThresholdRegistry.corridorWidth * 0.5, 35, -30);
    this.group.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.position.x = GuideThresholdRegistry.corridorWidth * 0.5;
    this.group.add(rightWall);

    for (const node of GuideThresholdRegistry.thresholdLineNodes) {
      const lineNode = new THREE.Mesh(
        new THREE.SphereGeometry(6, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0xcff1ff,
          emissive: 0x9de7ff,
          emissiveIntensity: 0.8
        })
      );
      lineNode.position.set(node.x, node.y, node.z);
      this.group.add(lineNode);
    }

    this.exitGroup = new THREE.Group();
    this.exitGroup.name = "guide_threshold_exit";
    this.exitGroup.position.set(
      GuideThresholdRegistry.exitMarker.x,
      GuideThresholdRegistry.exitMarker.y,
      GuideThresholdRegistry.exitMarker.z
    );

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(GuideThresholdRegistry.exitMarker.r, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: GuideThresholdRegistry.exitMarker.color,
        emissive: GuideThresholdRegistry.exitMarker.color,
        emissiveIntensity: 0.95,
        transparent: true,
        opacity: 0.9
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    this.exitGroup.add(ring);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(8, 12, 12),
      new THREE.MeshStandardMaterial({
        color: GuideThresholdRegistry.exitMarker.color,
        emissive: GuideThresholdRegistry.exitMarker.color,
        emissiveIntensity: 1
      })
    );
    crown.position.y = 28;
    this.exitGroup.add(crown);

    this.group.add(this.exitGroup);

    const hemi = new THREE.HemisphereLight(0xdceeff, 0x080910, 1.1);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  update(dt, elapsed) {
    if (!this.exitGroup) return;
    this.exitGroup.rotation.y += dt * 0.8;
    if (this.exitGroup.children[1]) {
      this.exitGroup.children[1].position.y = 28 + Math.sin(elapsed * 2.2) * 4;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}