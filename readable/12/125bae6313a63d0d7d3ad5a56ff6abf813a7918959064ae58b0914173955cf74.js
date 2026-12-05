import { GuideEntity } from "./GuideEntity.js";
import { GathererEntity } from "./GathererEntity.js";

export class EntityManager {
  constructor(game) {
    this.game = game;
    this.entities = [];
  }

  spawnFromRegistry(key, spec) {
    if (!spec) return null;

    let entity = null;

    if (spec.type === "guide") {
      entity = new GuideEntity(this.game, spec.spawn);
      entity.type = "guide";
    } else if (spec.type === "gatherer") {
      entity = new GathererEntity(this.game, spec.spawn);
      entity.type = "gatherer";
    }

    if (!entity) return null;

    entity.spawn();
    this.entities.push(entity);
    return entity;
  }

  getEntityByType(type) {
    return this.entities.find((entity) => entity.type === type) || null;
  }

  update(dt, elapsed) {
    for (const entity of this.entities) {
      entity.update(dt, elapsed);
    }
  }

  dispose() {
    for (const entity of this.entities) {
      entity.dispose();
    }
    this.entities = [];
  }
}