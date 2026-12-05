import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class RegionShellSystem {
  constructor(scene, sandboxState) {
    this.scene = scene;
    this.state = sandboxState;
    this.groups = [];
    this.signature = "";
  }

  clear() {
    this.groups.forEach((entry) => {
      disposeGroup(entry.group);
      this.scene.remove(entry.group);
    });
    this.groups = [];
    this.signature = "";
  }

  rebuildIfNeeded() {
    const s = this.state.get();
    const signature = JSON.stringify(
      s.world.quadrants.map((q) => ({
        id: q.id,
        center: q.center,
        radius: q.radius,
        regionId: q.regionId,
        materialId: q.materialId,
        visualIntensity: q.visualIntensity,
        layerConfig: q.layerConfig
      }))
    );

    if (signature === this.signature) return;

    this.clear();
    this.signature = signature;

    s.world.quadrants.forEach((quad) => {
      const group = this.buildRegionGroup(quad);
      this.scene.add(group);
      this.groups.push({
        quadId: quad.id,
        group,
        refs: group.userData.refs
      });
    });
  }

  buildRegionGroup(quad) {
    const group = new THREE.Group();
    const baseRadius = getShellRadius(quad.radius);
    const shellCenterY = getShellCenterY(baseRadius);
    const intensity = Math.max(0.15, Number(quad.visualIntensity ?? 1));
    const layerConfig = getLayerConfig(quad);

    group.position.set(quad.center.x, shellCenterY, quad.center.z);

    const shellRefs = [];
    const shellCount = clampInt(layerConfig.shellCount, 3, 6);

    for (let i = 0; i < shellCount; i += 1) {
      const t = i / Math.max(shellCount - 1, 1);
      const shellScale = 1 - t * 0.22;
      const shellRadius = baseRadius * shellScale;

      const isOuter = i === 0;
      const isCore = i === shellCount - 1;
      const isMid = !isOuter && !isCore;

      const materialId = isOuter
        ? layerConfig.outerMaterialId
        : isCore
        ? layerConfig.coreMaterialId
        : layerConfig.midMaterialId;

      const color = getMaterialColor(this.state, quad, materialId);
      const glow = isOuter
        ? Number(layerConfig.outerGlow ?? 0.22)
        : isCore
        ? Number(layerConfig.coreGlow ?? 0.5)
        : Number(layerConfig.midGlow ?? 0.28);

      const thickness = isOuter
        ? Number(layerConfig.outerThickness ?? 0.12)
        : isCore
        ? Number(layerConfig.coreThickness ?? 0.08)
        : Number(layerConfig.midThickness ?? 0.1);

      const noise = isOuter
        ? Number(layerConfig.outerNoise ?? 0.12)
        : isCore
        ? Number(layerConfig.coreNoise ?? 0.04)
        : Number(layerConfig.midNoise ?? 0.08);

      const opacity = isOuter ? 0.28 : isCore ? 0.92 : 0.24;

      const shell = new THREE.Mesh(
        buildShellGeometry(shellRadius, layerConfig),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: glow + intensity * (isCore ? 0.2 : 0.08),
          roughness: clamp(0.2 + (1 - thickness) * 0.5, 0.12, 0.9),
          metalness: clamp(0.06 + thickness * 0.2, 0.04, 0.32),
          transparent: true,
          opacity,
          side: THREE.DoubleSide,
          flatShading: noise > 0.1
        })
      );

      applyNoiseToGeometry(shell.geometry, shellRadius, noise);
      group.add(shell);
      shellRefs.push(shell);
    }

    const guideBandA = new THREE.Mesh(
      new THREE.TorusGeometry(baseRadius * 1.02, Math.max(0.06, baseRadius * 0.015), 14, 72),
      new THREE.MeshBasicMaterial({
        color: getMaterialColor(this.state, quad, layerConfig.outerMaterialId),
        transparent: true,
        opacity: 0.22
      })
    );
    guideBandA.rotation.x = Math.PI / 2;

    const guideBandB = new THREE.Mesh(
      new THREE.TorusGeometry(baseRadius * 0.82, Math.max(0.05, baseRadius * 0.012), 14, 72),
      new THREE.MeshBasicMaterial({
        color: brighten(getMaterialColor(this.state, quad, layerConfig.midMaterialId), 0.25),
        transparent: true,
        opacity: 0.14
      })
    );
    guideBandB.rotation.z = Math.PI / 2;

    const beaconStem = new THREE.Mesh(
      new THREE.CylinderGeometry(baseRadius * 0.045, baseRadius * 0.045, baseRadius * 0.42, 12),
      new THREE.MeshStandardMaterial({
        color: brighten(getMaterialColor(this.state, quad, layerConfig.outerMaterialId), 0.15),
        emissive: getMaterialColor(this.state, quad, layerConfig.outerMaterialId),
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.1
      })
    );
    beaconStem.position.y = baseRadius + baseRadius * 0.24;

    const beaconCap = new THREE.Mesh(
      new THREE.SphereGeometry(baseRadius * 0.11, 16, 16),
      new THREE.MeshStandardMaterial({
        color: brighten(getMaterialColor(this.state, quad, layerConfig.coreMaterialId), 0.55),
        emissive: getMaterialColor(this.state, quad, layerConfig.coreMaterialId),
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.08
      })
    );
    beaconCap.position.y = baseRadius + baseRadius * 0.48;

    const ports = buildPorts(baseRadius, layerConfig, this.state, quad);

    group.add(guideBandA);
    group.add(guideBandB);
    group.add(beaconStem);
    group.add(beaconCap);
    ports.forEach((p) => group.add(p.group));

    group.userData.refs = {
      quadId: quad.id,
      shellRefs,
      guideBands: [guideBandA, guideBandB],
      beacon: [beaconStem, beaconCap],
      ports,
      baseRadius
    };

    return group;
  }

  update(dt, elapsed, visibleIds, preview) {
    this.groups.forEach((entry, index) => {
      const refs = entry.refs;
      const quad = this.state.get().world.quadrants.find((q) => q.id === entry.quadId);
      if (!quad) return;

      const visible = visibleIds.has(entry.quadId);
      entry.group.visible = visible;
      if (!visible) return;

      const intensity = Math.max(0.15, Number(quad.visualIntensity ?? 1));
      const layerConfig = getLayerConfig(quad);
      const explode = !!layerConfig.explodeEnabled;
      const explodeAmount = clamp(layerConfig.explodeAmount ?? 0.2, 0, 1.5) * refs.baseRadius * 0.2;

      refs.shellRefs.forEach((shell, shellIndex) => {
        const t = shellIndex / Math.max(refs.shellRefs.length - 1, 1);
        const direction = explode ? shellIndex - (refs.shellRefs.length - 1) / 2 : 0;

        shell.position.y = direction * explodeAmount;
        shell.rotation.y += dt * (0.05 + (1 - t) * 0.08 + intensity * 0.03);
        shell.rotation.x += dt * (0.01 + t * 0.01);

        if (shellIndex === refs.shellRefs.length - 1) {
          const pulse = Math.sin(elapsed * 1.25 + index * 0.8) * 0.04;
          shell.scale.setScalar(1 + pulse);
        }
      });

      refs.guideBands.forEach((band, bandIndex) => {
        band.visible = !!preview.showRegionContours;
        band.rotation.y += dt * (0.12 + bandIndex * 0.05);
      });

      refs.beacon.forEach((node, beaconIndex) => {
        node.visible = !!preview.showRegionCenters;
        if (beaconIndex === 1) {
          node.position.y =
            refs.baseRadius +
            refs.baseRadius * 0.48 +
            Math.sin(elapsed * 2 + index) * 0.12;
        }
      });

      refs.ports.forEach((port, portIndex) => {
        port.group.visible = !!preview.showRegionCenters;
        port.group.rotation.y += dt * (0.3 + portIndex * 0.04);

        const bob = Math.sin(elapsed * 1.3 + portIndex + index) * 0.02;
        port.group.position.copy(port.basePosition);
        port.group.position.y += bob;
      });
    });
  }
}

export function getShellRadius(regionRadius) {
  return clamp(regionRadius * 0.17, 6, 18);
}

export function getShellCenterY(shellRadius) {
  return -shellRadius + 0.85;
}

export function getPortAnchorsForQuadrant(quad) {
  const baseRadius = getShellRadius(quad.radius);
  const shellCenterY = getShellCenterY(baseRadius);
  const layerConfig = getLayerConfig(quad);
  const portCount = clampInt(layerConfig.portCount ?? 3, 0, 12);

  const anchors = [];

  for (let i = 0; i < portCount; i += 1) {
    const role = layerConfig.portAssignments?.[i] ?? "empty";
    const angle = (Math.PI * 2 * i) / Math.max(portCount, 1);
    const yBand = Math.sin(i * 1.7) * baseRadius * 0.18;

    anchors.push({
      index: i,
      role,
      x: quad.center.x + Math.cos(angle) * baseRadius * 0.82,
      y: shellCenterY + yBand,
      z: quad.center.z + Math.sin(angle) * baseRadius * 0.82
    });
  }

  return anchors;
}

function buildShellGeometry(radius, layerConfig) {
  const cutawayEnabled = !!layerConfig.cutawayEnabled;
  const cutawayRatio = clamp(layerConfig.cutawayRatio ?? 0.22, 0.05, 0.75);
  const directionDeg = Number(layerConfig.cutawayDirectionDeg ?? 35);
  const phiStart = (directionDeg / 180) * Math.PI;

  if (!cutawayEnabled) {
    return new THREE.SphereGeometry(radius, 48, 32);
  }

  const phiLength = Math.PI * 2 * (1 - cutawayRatio);
  return new THREE.SphereGeometry(radius, 48, 32, phiStart, phiLength);
}

function applyNoiseToGeometry(geometry, radius, amount) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const n = pseudoNoise3(x, y, z);
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    const offset = 1 + n * amount * 0.22;

    pos.setXYZ(
      i,
      (x / len) * radius * offset,
      (y / len) * radius * offset,
      (z / len) * radius * offset
    );
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

function buildPorts(baseRadius, layerConfig, state, quad) {
  const portCount = clampInt(layerConfig.portCount ?? 3, 0, 12);
  const portSize = clamp(Number(layerConfig.portSize ?? 0.12), 0.04, 0.32);
  const assignments = Array.isArray(layerConfig.portAssignments)
    ? layerConfig.portAssignments
    : Array.from({ length: 12 }, () => "empty");

  const ports = [];

  for (let i = 0; i < portCount; i += 1) {
    const role = assignments[i] ?? "empty";
    const angle = (Math.PI * 2 * i) / Math.max(portCount, 1);
    const yBand = Math.sin(i * 1.7) * baseRadius * 0.18;

    const socketColor = getSocketColor(role, state, quad, layerConfig);

    const group = new THREE.Group();

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(baseRadius * portSize, baseRadius * portSize * 0.18, 10, 28),
      new THREE.MeshBasicMaterial({
        color: socketColor,
        transparent: true,
        opacity: role === "empty" ? 0.2 : 0.7
      })
    );

    group.add(ring);

    const marker = buildSocketMarker(role, baseRadius, portSize, socketColor);
    if (marker) {
      marker.position.z = baseRadius * portSize * 0.55;
      group.add(marker);
    }

    const basePosition = new THREE.Vector3(
      Math.cos(angle) * baseRadius * 0.82,
      yBand,
      Math.sin(angle) * baseRadius * 0.82
    );

    group.position.copy(basePosition);
    group.lookAt(0, 0, 0);

    ports.push({
      role,
      group,
      ring,
      marker,
      basePosition
    });
  }

  return ports;
}

function buildSocketMarker(role, baseRadius, portSize, color) {
  if (role === "empty") return null;

  if (role === "entity") {
    return new THREE.Mesh(
      new THREE.SphereGeometry(baseRadius * portSize * 0.32, 12, 12),
      new THREE.MeshBasicMaterial({ color })
    );
  }

  if (role === "orbiter") {
    return new THREE.Mesh(
      new THREE.OctahedronGeometry(baseRadius * portSize * 0.28),
      new THREE.MeshBasicMaterial({ color })
    );
  }

  if (role === "relic") {
    return new THREE.Mesh(
      new THREE.BoxGeometry(
        baseRadius * portSize * 0.42,
        baseRadius * portSize * 0.42,
        baseRadius * portSize * 0.42
      ),
      new THREE.MeshBasicMaterial({ color })
    );
  }

  if (role === "entrance") {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(
        baseRadius * portSize * 0.18,
        baseRadius * portSize * 0.18,
        baseRadius * portSize * 0.6,
        10
      ),
      new THREE.MeshBasicMaterial({ color })
    );
  }

  return null;
}

function getSocketColor(role, state, quad, layerConfig) {
  if (role === "entity") {
    return brighten(getMaterialColor(state, quad, layerConfig.outerMaterialId), 0.3);
  }
  if (role === "orbiter") {
    return new THREE.Color("#9dd9ff");
  }
  if (role === "relic") {
    return new THREE.Color("#ffd76f");
  }
  if (role === "entrance") {
    return new THREE.Color("#a5ffb2");
  }
  return new THREE.Color("#6a7b92");
}

function getLayerConfig(quad) {
  return {
    shellCount: 3,
    outerMaterialId: quad.materialId,
    midMaterialId: quad.materialId,
    coreMaterialId: quad.materialId,
    cutawayEnabled: false,
    cutawayRatio: 0.22,
    cutawayDirectionDeg: 35,
    explodeEnabled: false,
    explodeAmount: 0.2,
    outerThickness: 0.12,
    midThickness: 0.1,
    coreThickness: 0.08,
    outerNoise: 0.12,
    midNoise: 0.08,
    coreNoise: 0.04,
    outerGlow: 0.22,
    midGlow: 0.28,
    coreGlow: 0.5,
    portCount: 3,
    portSize: 0.12,
    portAssignments: Array.from({ length: 12 }, () => "empty"),
    ...(quad.layerConfig || {})
  };
}

function getMaterialColor(state, quad, materialId) {
  const material = state.data.index.materialsById?.[materialId] || null;
  const region = state.data.index.regionsById?.[quad.regionId] || null;
  return new THREE.Color(material?.colorHex || region?.colorHex || "#6aa6ff");
}

function brighten(color, amount = 0.2) {
  const c = color.clone();
  c.lerp(new THREE.Color("#ffffff"), amount);
  return c;
}

function pseudoNoise3(x, y, z) {
  return (
    Math.sin(x * 1.37) * 0.4 +
    Math.cos(y * 1.91) * 0.35 +
    Math.sin(z * 1.63 + x * 0.47) * 0.25
  );
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function clampInt(v, min, max) {
  return Math.min(max, Math.max(min, Math.round(Number(v) || min)));
}

function disposeGroup(group) {
  group.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) node.material.dispose();
  });
}