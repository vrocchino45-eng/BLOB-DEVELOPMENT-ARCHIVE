import * as THREE from "three";
import { RebirthTransitionFlowRegistry } from "../../../authored/flow/RebirthTransitionFlowRegistry.js";
import { RebirthTextRegistry } from "../../../authored/text/RebirthTextRegistry.js";
import { RebirthTransitionState } from "../../../states/RebirthTransitionState.js";

export class RebirthTriggerSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.gateGroup = null;
    this.enabled = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.enabled =
      !!this.game.rebirthStateSystem?.isRebirthReady?.() &&
      !this.game.rebirthStateSystem?.isReborn?.();

    if (!this.enabled || !this.world?.group) return;

    const gate = RebirthTransitionFlowRegistry.apertureReturnGate;

    this.gateGroup = new THREE.Group();
    this.gateGroup.position.set(gate.x, gate.y, gate.z);
    this.gateGroup.userData = {
      kind: "rebirth_gate",
      radius: gate.r,
      label: gate.label
    };

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(gate.r, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.92
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    this.gateGroup.add(ring);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(7, 12, 12),
      new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 1
      })
    );
    crown.position.y = 28;
    this.gateGroup.add(crown);

    this.world.group.add(this.gateGroup);

    this.game.hud.setStage(
      RebirthTextRegistry.ready.stageName,
      RebirthTextRegistry.ready.hint
    );
    this.game.hud.setObjective(
      RebirthTextRegistry.ready.objectiveTitle,
      RebirthTextRegistry.ready.objectiveStep
    );
  }

  update(elapsed) {
    if (!this.enabled || !this.gateGroup || !this.player?.mesh) return;

    this.gateGroup.rotation.y += 0.01;
    if (this.gateGroup.children[1]) {
      this.gateGroup.children[1].position.y = 28 + Math.sin(elapsed * 2.2) * 4;
    }

    const dist = this.gateGroup.position.distanceTo(this.player.mesh.position);
    if (dist < this.gateGroup.userData.radius + 20) {
      this.game.hud.setHint("Press E to return through rebirth.");

      if (this.game.input.wasPressed("KeyE")) {
        this.game.stateManager.change(new RebirthTransitionState(this.game));
      }
    }
  }

  clear() {
    if (this.gateGroup && this.world?.group) {
      this.world.group.remove(this.gateGroup);
    }

    this.player = null;
    this.world = null;
    this.gateGroup = null;
    this.enabled = false;
  }
}
