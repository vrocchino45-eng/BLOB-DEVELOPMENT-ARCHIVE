import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';

export class ThresholdSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.markers = [];
    this.interactLatch = 0;

    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyE') {
        this.interactLatch = 0.18;
      }
    });
  }

  applyProfiles() {
    const gates = this.state.getActiveRouteGates?.() || [];

    while (this.markers.length > gates.length) {
      const marker = this.markers.pop();
      this.scene.remove(marker.group);
      disposeGroup(marker.group);
    }

    while (this.markers.length < gates.length) {
      const group = new THREE.Group();

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.055, 12, 72),
        new THREE.MeshBasicMaterial({
          color: 0xbaffec,
          transparent: true,
          opacity: 0.38
        })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: 0x95ffe6,
          emissive: 0x2bd7af,
          emissiveIntensity: 0.42,
          roughness: 0.34,
          metalness: 0.08,
          transparent: true,
          opacity: 0.9
        })
      );
      core.position.y = 0.7;
      group.add(core);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 1.75, 72),
        new THREE.MeshBasicMaterial({
          color: 0x77f3ff,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.05;
      group.add(halo);

      this.scene.add(group);
      this.markers.push({ group, ring, core, halo, gate: null });
    }

    gates.forEach((gate, index) => {
      const marker = this.markers[index];
      marker.gate = gate;
      marker.group.visible = true;
      marker.group.position.copy(getGatePosition(index, gates.length));
    });
  }

  update(dt, elapsed, playerPos) {
    const gates = this.state.getActiveRouteGates?.() || [];
    const inputFrame = this.state.get()?.runtime?.inputFrame || {};
    this.interactLatch = Math.max(0, this.interactLatch - dt);
    const wantsInteract = !!inputFrame.interact || this.interactLatch > 0;
    const prompts = [];

    gates.forEach((gate, index) => {
      const marker = this.markers[index];
      if (!marker) return;

      const progress = this.state.getThresholdProgress?.(gate) || {};
      const activated = !!progress.activated;
      const ratio = Number(progress.nutrientRatio || 0);

      marker.ring.rotation.z += dt * (activated ? 0.35 : 0.12 + ratio * 0.35);
      marker.core.rotation.y += dt * (activated ? 1.2 : 0.4 + ratio * 0.6);
      marker.halo.rotation.z -= dt * 0.08;

      marker.ring.material.opacity = activated ? 0.72 : 0.22 + ratio * 0.28;
      marker.core.material.emissiveIntensity = activated ? 0.82 : 0.28 + ratio * 0.35;
      marker.halo.material.opacity = activated ? 0.28 : 0.1 + ratio * 0.1;
      marker.group.scale.setScalar(activated ? 1.12 : 0.92 + ratio * 0.15);

      const distance = Math.hypot(
        marker.group.position.x - playerPos.x,
        marker.group.position.z - playerPos.z
      );
      const activationRadius = Number(gate.activationRadius || 4.5);

      if (distance <= activationRadius) {
        prompts.push({ gate, progress, distance });
      }
    });

    const prompt = prompts.sort((a, b) => a.distance - b.distance)[0] || null;

    if (prompt) {
      const remaining = Math.max(
        0,
        Number(prompt.progress.requiredNutrients || 0) -
          Number(prompt.progress.absorbedNutrients || 0)
      );

      this.state.setRuntimeFlag?.(
        'activeThresholdPrompt',
        {
          routeGateId: prompt.gate.routeGateId,
          title: prompt.gate.gateRequirement || 'Threshold Gate',
          message: prompt.progress.activated
            ? 'Activated'
            : prompt.progress.canActivate
            ? 'Press E to activate threshold'
            : `Absorb ${remaining} more nutrient${remaining === 1 ? '' : 's'}`,
          canActivate: !!prompt.progress.canActivate,
          activated: !!prompt.progress.activated,
          progress: prompt.progress
        },
        { emit: false }
      );

      if (wantsInteract && prompt.progress.canActivate) {
        this.interactLatch = 0;
        this.state.activateThresholdGate?.(prompt.gate.routeGateId, {
          source: 'threshold_marker_interact'
        });
      }
    } else {
      this.state.setRuntimeFlag?.('activeThresholdPrompt', null, { emit: false });
    }
  }

  getCount() {
    return this.markers.length;
  }
}

function getGatePosition(index, total) {
  if (total <= 1) return new THREE.Vector3(0, 0.18, -12);

  const angle = -Math.PI * 0.42 + index * (Math.PI * 0.84) / Math.max(total - 1, 1);
  const radius = 13.5;
  return new THREE.Vector3(Math.cos(angle) * radius, 0.18, Math.sin(angle) * radius);
}

function disposeGroup(group) {
  group.traverse((child) => {
    if (child.geometry) child.geometry.dispose?.();
    if (child.material) child.material.dispose?.();
  });
}
