import * as THREE from "three";
import { HubChamberRegistry } from "../authored/world/HubChamberRegistry.js";

export class HubChamberWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.routeGroups = [];
  }

  build() {
    const radius = HubChamberRegistry.chamberRadius;

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x1a2230,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(110, 5, 12, 72),
      new THREE.MeshStandardMaterial({
        color: 0x324864,
        transparent: true,
        opacity: 0.28
      })
    );
    innerRing.rotation.x = Math.PI * 0.5;
    innerRing.position.y = 3;
    this.group.add(innerRing);

    for (const route of HubChamberRegistry.routeMarkers) {
      const routeGroup = new THREE.Group();
      routeGroup.name = route.id;
      routeGroup.position.set(route.x, route.y, route.z);
      routeGroup.userData = {
        kind: "route_marker",
        routeId: route.id,
        label: route.label,
        radius: route.r
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(route.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: route.color,
          emissive: route.color,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0.88
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      routeGroup.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(7, 12, 12),
        new THREE.MeshStandardMaterial({
          color: route.color,
          emissive: route.color,
          emissiveIntensity: 1
        })
      );
      crown.position.y = 26;
      routeGroup.add(crown);

      this.group.add(routeGroup);
      this.routeGroups.push(routeGroup);
    }

    const hemi = new THREE.HemisphereLight(0xdceeff, 0x0a0f14, 1.15);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  update(dt, elapsed) {
    for (const routeGroup of this.routeGroups) {
      routeGroup.rotation.y += dt * 0.7;
      if (routeGroup.children[1]) {
        routeGroup.children[1].position.y = 26 + Math.sin(elapsed * 2.3) * 4;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}