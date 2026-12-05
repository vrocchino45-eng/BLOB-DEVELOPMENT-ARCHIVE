import * as THREE from "three";
import { HubGatekeepingFlowRegistry } from "../../../authored/flow/HubGatekeepingFlowRegistry.js";
import { HubGatekeepingTextRegistry } from "../../../authored/text/HubGatekeepingTextRegistry.js";
import { HubGatekeepingRegistry } from "../../../authored/world/HubGatekeepingRegistry.js";

export class HubGatekeepingSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.markerGroups = [];
    this.completed = false;
    this.biasRoute = null;
    this.suggestedPocket = null;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.markerGroups = [];
    this.completed = false;

    const remembered = this.game.routeMemorySystem?.getRememberedCount?.() || 0;
    if (remembered < HubGatekeepingFlowRegistry.enabledAfterRememberedRoutes) return;

    this.biasRoute = this.game.routeConsequenceSystem?.getBiasRouteId?.() || null;
    if (!this.biasRoute) return;

    const followup = HubGatekeepingFlowRegistry.routeFollowups[this.biasRoute];
    if (!followup) return;

    this.suggestedPocket = followup.suggestedPocket;
    this.buildMarkers();
    this.game.hud.setObjective(
      HubGatekeepingTextRegistry.objective.title,
      HubGatekeepingTextRegistry.objective.step
    );
    this.game.hud.setHint(
      HubGatekeepingTextRegistry.suggestionHints[this.biasRoute]
    );
  }

  buildMarkers() {
    if (!this.world?.group) return;

    for (const spec of HubGatekeepingRegistry.followupMarkers) {
      const group = new THREE.Group();
      group.position.set(spec.x, spec.y, spec.z);
      group.userData = {
        kind: "hub_followup",
        pocketId: spec.id,
        radius: spec.r,
        favored: spec.id === this.suggestedPocket,
        label: spec.label
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, 3, 12, 48),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: spec.id === this.suggestedPocket ? 1.25 : 0.7,
          transparent: true,
          opacity: spec.id === this.suggestedPocket ? 0.98 : 0.45
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: spec.id === this.suggestedPocket ? 1 : 0.7
        })
      );
      crown.position.y = spec.id === this.suggestedPocket ? 30 : 22;
      group.add(crown);

      this.world.group.add(group);
      this.markerGroups.push(group);
    }
  }

  update() {
    if (!this.player?.mesh || !this.markerGroups.length) return;

    let nearest = null;
    let nearestDist = Infinity;

    for (const group of this.markerGroups) {
      const dist = group.position.distanceTo(this.player.mesh.position);
      if (dist < nearestDist) {
        nearest = group;
        nearestDist = dist;
      }
    }

    if (!nearest) return;

    if (nearestDist < nearest.userData.radius + 20) {
      const pocketId = nearest.userData.pocketId;
      const favored = nearest.userData.favored;

      this.game.hud.setHint(
        HubGatekeepingTextRegistry.approachHints[pocketId] ||
        `A continuation is becoming legible: ${nearest.userData.label}.`
      );

      if (favored && !this.completed) {
        this.completed = true;
        this.game.hud.setObjective(
          HubGatekeepingTextRegistry.objective.title,
          "Complete"
        );
        this.game.hud.setHint(HubGatekeepingTextRegistry.objective.complete);
      }
    }
  }

  clear() {
    for (const group of this.markerGroups) {
      this.world?.group?.remove(group);
    }

    this.player = null;
    this.world = null;
    this.markerGroups = [];
    this.completed = false;
    this.biasRoute = null;
    this.suggestedPocket = null;
  }
}