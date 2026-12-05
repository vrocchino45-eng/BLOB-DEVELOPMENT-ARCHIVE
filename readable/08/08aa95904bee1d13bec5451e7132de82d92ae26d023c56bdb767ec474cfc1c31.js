import { V2EntityRoleRegistry } from "../../../authored/variants/V2/roles/V2EntityRoleRegistry.js";
import { V2CraftSeedRegistry } from "../../../authored/variants/V2/crafting/V2CraftSeedRegistry.js";

export class V2ChamberIdentitySystem {
  constructor(app) {
    this.app = app;
  }

  onStageLoaded(stageId) {
    const a = this.app;
    a.v2CraftSeedShown = false;
    a.v2LocalIdentity = {
      stageId,
      craftSeed: V2CraftSeedRegistry[stageId] || null
    };
  }

  enrichNearestEntity() {
    const a = this.app;
    if (a.contentVersion !== "V2") return;
    if (!a.nearestEntity) return;

    const entityId = a.stageRuntimeEntityId || a.nearestEntity.entityId;
    const role = entityId ? V2EntityRoleRegistry[entityId] : null;
    if (!role) return;

    a.nearestEntity.caste = role.caste;
    a.nearestEntity.faction = role.faction;
    a.nearestEntity.temperament = role.temperament;
  }

  maybeShowCraftSeed() {
    const a = this.app;
    if (a.contentVersion !== "V2") return;
    if (a.v2CraftSeedShown) return;
    if (!a.v2LocalIdentity?.craftSeed) return;
    if (!a.stage) return;

    const nutrientCount = a.progressionSystem.getStageNutrients(a.stage.id);
    if (nutrientCount < 2) return;

    a.v2CraftSeedShown = true;
    a.memoryLogSystem.pushCraftSeed(
      a.v2LocalIdentity.craftSeed.title,
      a.v2LocalIdentity.craftSeed.text
    );
  }

  update() {
    this.enrichNearestEntity();
    this.maybeShowCraftSeed();
  }
}