import * as THREE from "three";
import { PostRebirthRouteRegistry } from "../../../authored/flow/PostRebirthRouteRegistry.js";
import { PostRebirthRouteTextRegistry } from "../../../authored/text/PostRebirthRouteTextRegistry.js";
import { RebornGraveyardRegistry } from "../../../authored/world/RebornGraveyardRegistry.js";

export class RebornGraveyardSystem {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.enabled = false;
    this.extraNodeGroup = null;
    this.alteredRelic = null;
    this.extraNodeTouched = false;
    this.alteredRelicCollected = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.extraNodeTouched = false;
    this.alteredRelicCollected = false;

    this.enabled =
      !!this.game.rebirthStateSystem?.isReborn?.() &&
      !!PostRebirthRouteRegistry.enabledAfterRebirth;

    if (!this.enabled || !this.world?.group) return;

    this.buildExtraNode();
    this.buildAlteredRelic();

    this.game.hud.setStage(
      PostRebirthRouteTextRegistry.rebornGraveyard.stageName,
      PostRebirthRouteTextRegistry.rebornGraveyard.hint
    );
    this.game.hud.setObjective(
      PostRebirthRouteTextRegistry.rebornGraveyard.objectiveTitle,
      PostRebirthRouteTextRegistry.rebornGraveyard.objectiveStep
    );
  }

  buildExtraNode() {
    const node = RebornGraveyardRegistry.extraMemoryNode;
    const group = new THREE.Group();
    group.position.set(node.x, node.y, node.z);
    group.userData = {
      kind: "reborn_memory_node",
      radius: node.r
    };

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(node.r, 3.5, 12, 48),
      new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.95
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    group.add(ring);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(6, 12, 12),
      new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 1
      })
    );
    crown.position.y = 18;
    group.add(crown);

    this.world.group.add(group);
    this.extraNodeGroup = group;
  }

  buildAlteredRelic() {
    const relic = RebornGraveyardRegistry.alteredRelicSeed;
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(relic.r, 0),
      new THREE.MeshStandardMaterial({
        color: relic.color,
        emissive: relic.color,
        emissiveIntensity: 0.95
      })
    );
    mesh.position.set(relic.x, relic.y, relic.z);
    mesh.userData = {
      kind: "altered_relic_seed",
      collected: false
    };

    this.world.group.add(mesh);
    this.alteredRelic = mesh;
  }

  update(dt, elapsed) {
    if (!this.enabled || !this.player?.mesh) return;

    if (this.extraNodeGroup) {
      this.extraNodeGroup.rotation.y += dt * 0.7;
      if (this.extraNodeGroup.children[1]) {
        this.extraNodeGroup.children[1].position.y = 18 + Math.sin(elapsed * 1.9) * 2.6;
      }

      if (!this.extraNodeTouched) {
        const dist = this.extraNodeGroup.position.distanceTo(this.player.mesh.position);
        if (dist < this.extraNodeGroup.userData.radius + 18) {
          this.extraNodeTouched = true;
          const ring = this.extraNodeGroup.children[0];
          if (ring?.material) {
            ring.material.emissiveIntensity = 1.3;
          }
          this.game.hud.setHint("A new memory path appears only after rebirth.");
        }
      }
    }

    if (this.alteredRelic && !this.alteredRelic.userData.collected) {
      this.alteredRelic.rotation.y += dt * 0.9;
      this.alteredRelic.position.y = 16 + Math.sin(elapsed * 1.7) * 2.0;

      const dist = this.alteredRelic.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.alteredRelic.userData.collected = true;
        this.alteredRelic.visible = false;
        this.alteredRelicCollected = true;
        this.game.hud.setHint(PostRebirthRouteTextRegistry.rebornGraveyard.alteredRelicHint);
      }
    }

    if (this.extraNodeTouched && this.alteredRelicCollected) {
      this.game.hud.setObjective(
        PostRebirthRouteTextRegistry.rebornGraveyard.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(PostRebirthRouteTextRegistry.rebornGraveyard.completionHint);
    }
  }

  clear() {
    if (this.extraNodeGroup && this.world?.group) {
      this.world.group.remove(this.extraNodeGroup);
    }

    if (this.alteredRelic && this.world?.group) {
      this.world.group.remove(this.alteredRelic);
    }

    this.world = null;
    this.player = null;
    this.enabled = false;
    this.extraNodeGroup = null;
    this.alteredRelic = null;
    this.extraNodeTouched = false;
    this.alteredRelicCollected = false;
  }
}