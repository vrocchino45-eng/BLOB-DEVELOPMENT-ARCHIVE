import { ChamberRegistry } from "../../../authored/registries/ChamberRegistry.js";
import { ChamberRulesRegistry } from "../../../authored/registries/ChamberRulesRegistry.js";
import { ChapterBeatRegistry } from "../../../authored/registries/ChapterBeatRegistry.js";
import { CinematicTriggerRegistry } from "../../../authored/registries/CinematicTriggerRegistry.js";
import { RouteRegistry } from "../../../authored/registries/RouteRegistry.js";

import { V2ChamberRegistry } from "../../../authored/variants/V2/chambers/V2ChamberRegistry.js";
import { V2ChamberRulesRegistry } from "../../../authored/variants/V2/rules/V2ChamberRulesRegistry.js";
import { V2ChapterBeatRegistry } from "../../../authored/variants/V2/beats/V2ChapterBeatRegistry.js";
import { V2CinematicTriggerRegistry } from "../../../authored/variants/V2/cinematics/V2CinematicTriggerRegistry.js";
import { V2RouteRegistry } from "../../../authored/variants/V2/routes/V2RouteRegistry.js";
import { V2AnchorExitRegistry } from "../../../authored/variants/V2/routes/V2AnchorExitRegistry.js";


export class VersionContentResolver {
  constructor(version = "V1") {
    this.version = version;
  }

  setVersion(version) {
    this.version = version;
  }

  getChamber(chamberId) {
    if (this.version === "V2" && V2ChamberRegistry[chamberId]) {
      return V2ChamberRegistry[chamberId];
    }
    return ChamberRegistry[chamberId];
  }

  getChamberRules(chamberId) {
    if (this.version === "V2" && V2ChamberRulesRegistry[chamberId]) {
      return V2ChamberRulesRegistry[chamberId];
    }
    return ChamberRulesRegistry[chamberId];
  }

  getChapterBeats(chamberId) {
    if (this.version === "V2" && V2ChapterBeatRegistry[chamberId]) {
      return V2ChapterBeatRegistry[chamberId];
    }
    return ChapterBeatRegistry[chamberId] || [];
  }

  getCinematicTriggers(chamberId) {
    if (this.version === "V2" && V2CinematicTriggerRegistry[chamberId]) {
      return V2CinematicTriggerRegistry[chamberId];
    }
    return CinematicTriggerRegistry[chamberId] || [];
  }

  getRoute(routeId) {
    if (this.version === "V2" && V2RouteRegistry[routeId]) {
      return V2RouteRegistry[routeId];
    }
    return RouteRegistry[routeId] || [];
  }

  getAnchorOverlayExits(stageId) {
    if (this.version === "V2") {
      return V2AnchorExitRegistry[stageId] || [];
    }
    return [];
  }
}