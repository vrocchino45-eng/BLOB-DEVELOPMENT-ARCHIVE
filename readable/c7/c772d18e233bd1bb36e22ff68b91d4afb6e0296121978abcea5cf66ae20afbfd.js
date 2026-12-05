import * as THREE from "three";
import { HubChamberRegistry } from "../authored/world/HubChamberRegistry.js";

function makeRouteLabelSprite(text, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(10, 18, 26, 0.82)";
  ctx.fillRect(0, 14, canvas.width, 68);
  ctx.strokeStyle = "#dff7ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 15, canvas.width - 2, 66);

  ctx.font = "26px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f2fbff";
  ctx.fillText(text, canvas.width * 0.5, canvas.height * 0.5);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      opacity: 0.88
    })
  );
  sprite.scale.set(70, 20, 1);
  sprite.position.y = 46;

  const glow = new THREE.PointLight(color, 1.2, 90);
  glow.position.y = 18;

  return { sprite, glow };
}

export class HubChamberWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.routeGroups = [];
    this.activeRouteId = null;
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

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius - 28, 6, 12, 96),
      new THREE.MeshStandardMaterial({
        color: 0x24364e,
        transparent: true,
        opacity: 0.22
      })
    );
    outerRing.rotation.x = Math.PI * 0.5;
    outerRing.position.y = 2;
    this.group.add(outerRing);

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
        radius: route.r,
        color: route.color
      };

      const spokeLength = Math.max(1, routeGroup.position.length() - 16);
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.4, spokeLength, 10),
        new THREE.MeshStandardMaterial({
          color: route.color,
          emissive: route.color,
          emissiveIntensity: 0.22,
          transparent: true,
          opacity: 0.22
        })
      );
      spoke.rotation.z = Math.PI * 0.5;
      spoke.position.set(route.x * 0.5, 4, route.z * 0.5);
      spoke.lookAt(route.x, 4, route.z);
      this.group.add(spoke);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(route.r * 0.55, route.r * 0.7, 10, 18),
        new THREE.MeshStandardMaterial({
          color: 0x233243,
          emissive: route.color,
          emissiveIntensity: 0.18
        })
      );
      pedestal.position.y = 6;
      routeGroup.add(pedestal);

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
      ring.position.y = 2;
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

      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(2.5, 6, 42, 12, 1, true),
        new THREE.MeshStandardMaterial({
          color: route.color,
          emissive: route.color,
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide
        })
      );
      beam.position.y = 22;
      routeGroup.add(beam);

      const { sprite, glow } = makeRouteLabelSprite(route.label, route.color);
      routeGroup.add(sprite);
      routeGroup.add(glow);

      this.group.add(routeGroup);
      this.routeGroups.push(routeGroup);
    }

    const hemi = new THREE.HemisphereLight(0xdceeff, 0x0a0f14, 1.15);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setActiveRoute(routeId) {
    this.activeRouteId = routeId;

    for (const routeGroup of this.routeGroups) {
      const isActive = routeGroup.userData.routeId === routeId;
      const pedestal = routeGroup.children[0];
      const ring = routeGroup.children[1];
      const crown = routeGroup.children[2];
      const beam = routeGroup.children[3];
      const label = routeGroup.children[4];
      const glow = routeGroup.children[5];

      if (pedestal?.material) {
        pedestal.material.emissiveIntensity = isActive ? 0.5 : 0.18;
      }

      if (ring?.material) {
        ring.material.emissiveIntensity = isActive ? 1.4 : 0.9;
        ring.material.opacity = isActive ? 1 : 0.88;
      }

      if (crown?.material) {
        crown.material.emissiveIntensity = isActive ? 1.35 : 1;
      }

      if (beam?.material) {
        beam.material.opacity = isActive ? 0.42 : 0.24;
        beam.material.emissiveIntensity = isActive ? 0.9 : 0.55;
      }

      if (label?.material) {
        label.material.opacity = isActive ? 1 : 0.88;
      }

      if (glow) {
        glow.intensity = isActive ? 2.2 : 1.2;
      }
    }
  }

  update(dt, elapsed) {
    for (const routeGroup of this.routeGroups) {
      const isActive = routeGroup.userData.routeId === this.activeRouteId;
      routeGroup.rotation.y += dt * (isActive ? 1.05 : 0.7);

      const crown = routeGroup.children[2];
      const beam = routeGroup.children[3];
      const label = routeGroup.children[4];

      if (crown) {
        crown.position.y = (isActive ? 30 : 26) + Math.sin(elapsed * 2.3 + routeGroup.position.x * 0.02) * (isActive ? 6 : 4);
      }

      if (beam) {
        beam.scale.y = isActive ? 1.18 : 1;
      }

      if (label) {
        label.position.y = (isActive ? 52 : 46) + Math.sin(elapsed * 1.7 + routeGroup.position.z * 0.01) * 2;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}