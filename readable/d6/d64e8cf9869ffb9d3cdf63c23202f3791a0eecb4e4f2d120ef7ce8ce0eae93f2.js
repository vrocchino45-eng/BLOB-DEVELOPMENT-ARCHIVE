import { RouteConsequenceFlowRegistry } from "../../../authored/flow/RouteConsequenceFlowRegistry.js";
import { RouteConsequenceTextRegistry } from "../../../authored/text/RouteConsequenceTextRegistry.js";
import { HubConsequenceRegistry } from "../../../authored/world/HubConsequenceRegistry.js";

export class RouteConsequenceSystem {
  constructor(game) {
    this.game = game;
    this.firstCompletedRoute = null;
    this.activeBias = null;
    this.world = null;
  }

  onRouteCompleted(routeId) {
    if (
      RouteConsequenceFlowRegistry.firstCompletedRouteCreatesBias &&
      !this.firstCompletedRoute
    ) {
      this.firstCompletedRoute = routeId;
      this.activeBias = RouteConsequenceFlowRegistry.biasStates[routeId]?.key || null;
    }
  }

  beginHub(world) {
    this.world = world;
    if (!this.firstCompletedRoute) return;
    this.applyHubAtmosphere(this.firstCompletedRoute);
  }

  applyHubAtmosphere(routeId) {
    if (!this.world?.group) return;

    const style = HubConsequenceRegistry.atmosphereByBias[routeId];
    if (!style) return;

    this.world.group.traverse((child) => {
      if (child.material?.color && child.geometry?.type === "CircleGeometry") {
        child.material.color.setHex(style.chamberColor);
      }

      if (child.material?.opacity !== undefined && child.geometry?.type === "TorusGeometry") {
        child.material.opacity = Math.max(child.material.opacity, style.ringOpacity);
      }
    });
  }

  getBiasRouteId() {
    return this.firstCompletedRoute;
  }

  getBiasHint() {
    if (!this.firstCompletedRoute) return null;
    return RouteConsequenceTextRegistry.biasHints[this.firstCompletedRoute] || null;
  }

  getRememberedHint(routeId) {
    return RouteConsequenceTextRegistry.rememberedRouteHints[routeId] || null;
  }

  clearHub() {
    this.world = null;
  }
}
