import * as THREE from "three";
import { V2StagePolishRegistry } from "../../../authored/variants/V2/polish/V2StagePolishRegistry.js";

export class V2PolishSystem {
  constructor(app) {
    this.app = app;
    this.activePolish = null;
  }

  onStageLoaded(stageId) {
    this.activePolish = this.app.contentVersion === "V2"
      ? (V2StagePolishRegistry[stageId] || null)
      : null;
  }

  updateAtmosphere(elapsed) {
    const a = this.app;
    if (!this.activePolish || !a.stageRuntime) return;

    const pulse = this.activePolish.ambientPulse || 1;
    const atmosphere = this.activePolish.atmosphere;

    a.stageRuntime.traverse((child) => {
      if (child.userData.kind === "nutrient") {
        const baseY = child.userData.baseY || 16;
        child.position.y = baseY + Math.sin(elapsed * (1.4 * pulse) + child.userData.phase) * 4;

        if (child.material?.emissiveIntensity !== undefined) {
          let extra = 0;

          if (atmosphere === "timed_flow") extra = 0.18;
          else if (atmosphere === "volatile_bloom") extra = 0.28;
          else if (atmosphere === "authority_pressure") extra = 0.08;
          else if (atmosphere === "dense_pressure") extra = 0.12;
          else extra = 0.14;

          child.material.emissiveIntensity = 0.66 + Math.sin(elapsed * (2.2 * pulse) + child.userData.phase) * extra;
        }
      }

      if (child.userData.kind === "exit") {
        const ring = child.children[0];
        const beacon = child.children[1];
        const crown = child.children[2];

        if (!ring || !beacon || !crown) return;

        let scaleBoost = 1;
        let crownDrift = 5;

        if (atmosphere === "timed_flow") {
          scaleBoost = 1 + Math.sin(elapsed * 3.2) * 0.04;
          crownDrift = 8;
        } else if (atmosphere === "volatile_bloom") {
          scaleBoost = 1 + Math.sin(elapsed * 4.8) * 0.06;
          crownDrift = 10;
        } else if (atmosphere === "authority_pressure") {
          scaleBoost = 1 + Math.sin(elapsed * 1.6) * 0.02;
          crownDrift = 3;
        } else if (atmosphere === "reciprocal_passage") {
          scaleBoost = 1 + Math.sin(elapsed * 2.6) * 0.05;
          crownDrift = 6;
        }

        ring.scale.setScalar(scaleBoost);
        crown.position.y = 128 + Math.sin(elapsed * (2 * pulse)) * crownDrift;

        if (beacon.material?.opacity !== undefined && !child.userData.locked) {
          beacon.material.opacity = 0.2 + Math.abs(Math.sin(elapsed * pulse)) * 0.18;
        }
      }
    });
  }

  updateEntityReadability(elapsed) {
    const a = this.app;
    if (!this.activePolish || !a.stageRuntime) return;

    a.stageRuntime.traverse((child) => {
      if (child.userData.kind !== "entity") return;

      const body = child.userData.body;
      const halo = child.userData.halo;
      const t = elapsed + child.userData.phase;

      if (halo) {
        halo.scale.setScalar(1 + Math.sin(t * 1.7) * 0.04);
      }

      if (body?.material?.emissiveIntensity !== undefined) {
        let base = 0.34;
        if (this.activePolish.atmosphere === "volatile_bloom") base = 0.5;
        if (this.activePolish.atmosphere === "authority_pressure") base = 0.28;
        if (this.activePolish.atmosphere === "timed_flow") base = 0.42;

        body.material.emissiveIntensity = base + Math.sin(t * 2.1) * 0.08;
      }
    });
  }

  update(dt, elapsed) {
    if (this.app.contentVersion !== "V2") return;
    this.updateAtmosphere(elapsed);
    this.updateEntityReadability(elapsed);
  }
}