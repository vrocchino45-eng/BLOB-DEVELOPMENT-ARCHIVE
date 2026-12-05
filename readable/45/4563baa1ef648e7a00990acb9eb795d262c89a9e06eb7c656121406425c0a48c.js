import { HubReturnFlowRegistry } from "../../../authored/flow/HubReturnFlowRegistry.js";
import { HubReturnTextRegistry } from "../../../authored/text/HubReturnTextRegistry.js";
import { HubReturnRegistry } from "../../../authored/world/HubReturnRegistry.js";

export class HubReturnStateSystem {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.completedRememberedRead = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.completedRememberedRead = false;

    const rememberedCount = this.game.routeMemorySystem.getRememberedCount();
    if (rememberedCount < HubReturnFlowRegistry.rememberedRoutesRequired) {
      return;
    }

    this.applyRememberedVisuals();

    const stateKey = rememberedCount === 1 ? "first_return" : "deeper_return";
    const stateText = HubReturnFlowRegistry.states[stateKey];
    const objectiveText =
      rememberedCount === 1
        ? HubReturnTextRegistry.firstReturn
        : HubReturnTextRegistry.deeperReturn;

    this.game.hud.setStage(stateText.title, stateText.hint);
    this.game.hud.setObjective(objectiveText.objectiveTitle, objectiveText.objectiveStep);
  }

  applyRememberedVisuals() {
    for (const routeGroup of this.world.routeGroups) {
      const routeId = routeGroup.userData.routeId;
      if (!this.game.routeMemorySystem.isRemembered(routeId)) continue;

      const style = HubReturnRegistry.rememberedVisuals[routeId];
      if (!style) continue;

      const ring = routeGroup.children[0];
      const crown = routeGroup.children[1];

      if (ring) {
        ring.scale.setScalar(style.ringBoost);
        if (ring.material) {
          ring.material.emissiveIntensity = 1.25;
          ring.material.opacity = 1;
        }
      }

      if (crown) {
        crown.position.y = style.crownHeight;
      }
    }
  }

  update(activeRouteId) {
    if (!activeRouteId || this.completedRememberedRead) return;
    if (!this.game.routeMemorySystem.isRemembered(activeRouteId)) return;

    this.completedRememberedRead = true;

    const rememberedCount = this.game.routeMemorySystem.getRememberedCount();
    const text =
      rememberedCount === 1
        ? HubReturnTextRegistry.firstReturn
        : HubReturnTextRegistry.deeperReturn;

    this.game.hud.setObjective(text.objectiveTitle, "Complete");
    this.game.hud.setHint(text.completionHint);

    const specific = HubReturnTextRegistry.routeCompleted[activeRouteId];
    if (specific) {
      this.game.hud.setHint(specific);
    }
  }

  clear() {
    this.world = null;
    this.player = null;
    this.completedRememberedRead = false;
  }
}