import { StageNodeRegistry } from "../../authored/chambers/StageNodeRegistry.js";
import { ChamberLandmarkRegistry } from "../../authored/chambers/ChamberLandmarkRegistry.js";
import { NutrientRegistry } from "../../authored/nutrients/NutrientRegistry.js";
import { EntityRegistry } from "../../authored/entities/EntityRegistry.js";
import { SharedNutrientRegistry } from "../../../shared/authored/registries/SharedNutrientRegistry.js";
import { SharedEntityRegistry } from "../../../shared/authored/registries/SharedEntityRegistry.js";
import { SharedMaterialRegistry } from "../../../shared/authored/registries/SharedMaterialRegistry.js";

export class StoryStageManager {
  constructor() {
    this.stageRegistry = StageNodeRegistry;
    this.landmarkRegistry = ChamberLandmarkRegistry;
    this.nutrientRegistry = NutrientRegistry;
    this.entityRegistry = EntityRegistry;
    this.sharedNutrientRegistry = SharedNutrientRegistry;
    this.sharedEntityRegistry = SharedEntityRegistry;
    this.sharedMaterialRegistry = SharedMaterialRegistry;
    this.currentChamberId = "CH-A1-001";
  }

  loadChamber(chamberId) {
    this.currentChamberId = chamberId;
    return this.getChamber(chamberId);
  }

  getChamber(chamberId = this.currentChamberId) {
    return this.stageRegistry.find((chamber) => chamber.chamberId === chamberId) || null;
  }

  getCards() {
    return this.stageRegistry.map((chamber) => ({
      chamberId: chamber.chamberId,
      chamberName: chamber.chamberName,
      role: chamber.role,
      description: chamber.description,
      layoutType: chamber.layoutType,
      sizeClass: chamber.sizeClass,
    }));
  }

  getSharedNutrient(sharedNutrientId) {
    if (!sharedNutrientId) return null;
    return (
      this.sharedNutrientRegistry.find((nutrient) => nutrient.nutrientId === sharedNutrientId) ||
      null
    );
  }

  getSharedEntity(sharedEntityId) {
    if (!sharedEntityId) return null;
    return (
      this.sharedEntityRegistry.find((entity) => entity.entityId === sharedEntityId) || null
    );
  }

  getSharedMaterialsForChamber(chamberId = this.currentChamberId) {
    const chamber = this.getChamber(chamberId);
    const ids = chamber?.sharedMaterialIds || [];

    return ids
      .map(
        (materialId) =>
          this.sharedMaterialRegistry.find((material) => material.materialId === materialId) ||
          null
      )
      .filter(Boolean);
  }

  getNutrients(chamberId = this.currentChamberId) {
    return this.nutrientRegistry
      .filter((nutrient) => nutrient.chamberId === chamberId)
      .map((nutrient) => ({
        ...nutrient,
        sharedBinding: this.getSharedNutrient(nutrient.sharedNutrientId),
      }));
  }

  getEntities(chamberId = this.currentChamberId) {
    return this.entityRegistry
      .filter((entity) => entity.chamberId === chamberId)
      .map((entity) => ({
        ...entity,
        sharedBinding: this.getSharedEntity(entity.sharedEntityId),
      }));
  }

  getLandmarks(chamberId = this.currentChamberId) {
    const record =
      this.landmarkRegistry.find((entry) => entry.chamberId === chamberId) || null;
    return record?.landmarks || [];
  }

  getLayout(chamberId = this.currentChamberId) {
    const chamber = this.getChamber(chamberId);
    if (!chamber) return null;

    return {
      chamberId: chamber.chamberId,
      layoutType: chamber.layoutType || "unknown",
      sizeClass: chamber.sizeClass || "medium",
      entryAnchor: chamber.entryAnchor || { x: 50, y: 50 },
      exitAnchors: chamber.exitAnchors || [],
      nutrientZones: chamber.nutrientZones || [],
      entityZones: chamber.entityZones || [],
      cameraFocus: chamber.cameraFocus || { x: 50, y: 50, zoom: 1 },
    };
  }

  getPhysicalChamberState(chamberId = this.currentChamberId) {
    const chamber = this.getChamber(chamberId);
    const layout = this.getLayout(chamberId);
    const nutrients = this.getNutrients(chamberId);
    const entities = this.getEntities(chamberId);
    const landmarks = this.getLandmarks(chamberId);

    return {
      chamber,
      layout,
      nutrients,
      entities,
      landmarks,
    };
  }
}