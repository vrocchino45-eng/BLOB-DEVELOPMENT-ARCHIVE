import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class RegionStageSystem {
  constructor(scene, sandboxState) {
    this.scene = scene;
    this.state = sandboxState;
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.lastRegionId = "";
  }

  rebuildIfNeeded() {
    const region = this.state.getActiveRegion();
    if (!region) return;
    if (region.regionId === this.lastRegionId) return;

    this.lastRegionId = region.regionId;
    clearGroup(this.root);

    const footprint = region.footprint || {};
    const width = Number(footprint.width ?? 180);
    const depth = Number(footprint.depth ?? 140);
    const [hMin, hMax] = footprint.heightRange || [0, 14];

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth, 16, 16),
      new THREE.MeshStandardMaterial({
        color: getStageColor(region.stageType),
        emissive: getStageColor(region.stageType),
        emissiveIntensity: 0.08,
        roughness: 0.9,
        metalness: 0.05
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.root.add(floor);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(Math.min(width, depth) * 0.28, Math.min(width, depth) * 0.32, 72),
      new THREE.MeshBasicMaterial({
        color: 0xaad6ff,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    this.root.add(ring);

    const perimeter = buildPerimeter(width, depth, region.perimeter?.type || "soft_wall", hMax);
    this.root.add(perimeter);

    const chamberMarkers = new THREE.Group();
    (region.chamberIds || []).forEach((chamberId, index) => {
      const angle = (Math.PI * 2 * index) / Math.max(region.chamberIds.length, 1);
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 2.4, 4.4, 10),
        new THREE.MeshStandardMaterial({
          color: 0xffd76f,
          emissive: 0xffd76f,
          emissiveIntensity: 0.35,
          roughness: 0.35,
          metalness: 0.08
        })
      );
      marker.position.set(Math.cos(angle) * width * 0.22, 2.2, Math.sin(angle) * depth * 0.22);
      chamberMarkers.add(marker);
    });
    this.root.add(chamberMarkers);
  }

  getRecommendedSpawn() {
    return { x: 0, y: 1.4, z: 0 };
  }

  getWorldExtents() {
    const region = this.state.getActiveRegion();
    const footprint = region?.footprint || {};
    return {
      width: Number(footprint.width ?? 180),
      depth: Number(footprint.depth ?? 140)
    };
  }
}

function buildPerimeter(width, depth, type, height) {
  const group = new THREE.Group();
  const color = type.includes("gate") ? 0xa5ffb2 : type.includes("drop") ? 0x8cc8ff : 0x9ab2d4;
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.1,
    transparent: true,
    opacity: 0.35,
    roughness: 0.5,
    metalness: 0.08
  });

  const wallThickness = 3;
  const walls = [
    new THREE.Mesh(new THREE.BoxGeometry(width, height, wallThickness), material),
    new THREE.Mesh(new THREE.BoxGeometry(width, height, wallThickness), material),
    new THREE.Mesh(new THREE.BoxGeometry(wallThickness, height, depth), material),
    new THREE.Mesh(new THREE.BoxGeometry(wallThickness, height, depth), material)
  ];

  walls[0].position.set(0, height / 2, -depth / 2);
  walls[1].position.set(0, height / 2, depth / 2);
  walls[2].position.set(-width / 2, height / 2, 0);
  walls[3].position.set(width / 2, height / 2, 0);

  walls.forEach((wall) => group.add(wall));
  return group;
}

function getStageColor(stageType) {
  const map = {
    contained_basin: 0x1b2f2b,
    threshold_corridor: 0x20273d,
    open_node: 0x2d2737,
    burrow_field: 0x3a3024,
    flow_channel: 0x1f3141,
    ruin_field: 0x2f2b2d,
    threshold_plateau: 0x39353d,
    open_field: 0x203129,
    open_shelf: 0x243444,
    ridge_network: 0x2f3640,
    social_field: 0x2b3529,
    volatile_basin: 0x352830,
    bridge_field: 0x223039,
    overlook_plateau: 0x23303a,
    macro_vista: 0x1e2f3d,
    inversion_shelf: 0x281f36,
    string_field: 0x23283b,
    route_field: 0x252c31,
    host_basin: 0x2f2132,
    exchange_node: 0x2a2533,
    threshold_organ: 0x2a2f2a,
    spine_route: 0x2a2740,
    confluence_field: 0x26373a,
    lattice_field: 0x293445,
    choir_field: 0x2d3541,
    outer_threshold: 0x21283a,
    interior_field: 0x283228,
    integration_route: 0x2c3448
  };
  return map[stageType] ?? 0x2a3340;
}

function clearGroup(group) {
  for (const child of [...group.children]) {
    group.remove(child);
    child.traverse?.((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) {
        if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
        else node.material.dispose();
      }
    });
  }
}
