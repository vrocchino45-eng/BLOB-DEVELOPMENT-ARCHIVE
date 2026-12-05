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
      entity = new GuideEntity(this.game, spec);
      entity.type = "guide";
      entity.registryKey = key;
    } else if (spec.type === "gatherer") {
      entity = new GathererEntity(this.game, spec.spawn || spec);
      entity.type = "gatherer";
      entity.registryKey = key;
    }

    if (!entity) return null;

    entity.spawn();
    this.entities.push(entity);
    return entity;
  }

  getEntityByType(type) {
    return this.entities.find((entity) => entity.type === type) || null;
  }

  getEntityByRegistryKey(key) {
    return this.entities.find((entity) => entity.registryKey === key) || null;
  }

  getNearby(center, radius) {
    return this.entities.filter((entity) => {
      const pos = entity.getPosition?.() || entity.mesh?.position;
      return pos && pos.distanceTo(center) <= radius;
    });
  }

  applyPulse(center, radius) {
    for (const entity of this.getNearby(center, radius)) {
      entity.pulse?.();
    }
  }

  applyBlade(center, radius) {
    for (const entity of this.getNearby(center, radius)) {
      entity.blade?.();
    }
  }

  applyShield(center, radius) {
    for (const entity of this.getNearby(center, radius)) {
      entity.shield?.();
      entity.shieldAway?.(center, 10);
    }
  }

  applyVacuum(center, radius, strength = 4) {
    for (const entity of this.getNearby(center, radius)) {
      entity.vacuumToward?.(center, strength);
    }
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