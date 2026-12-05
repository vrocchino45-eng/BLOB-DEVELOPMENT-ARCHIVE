export class RouteMemorySystem {
  constructor(game) {
    this.game = game;
    this.flags = {
      route_vascular: false,
      route_silt: false,
      route_graveyard: false
    };
  }

  markRouteComplete(routeId) {
    if (!this.flags.hasOwnProperty(routeId)) return;
    this.flags[routeId] = true;
  }

  isRemembered(routeId) {
    return !!this.flags[routeId];
  }

  getRememberedCount() {
    return Object.values(this.flags).filter(Boolean).length;
  }

  getRememberedRoutes() {
    return Object.entries(this.flags)
      .filter(([, value]) => value)
      .map(([key]) => key);
  }
}