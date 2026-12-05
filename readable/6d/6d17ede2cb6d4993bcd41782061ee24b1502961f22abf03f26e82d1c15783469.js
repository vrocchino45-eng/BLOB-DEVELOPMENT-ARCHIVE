async function loadRouteState(game, routeId) {
  if (routeId === "route_vascular") {
    const { VascularRouteState } = await import("../../../states/VascularRouteState.js");
    game.stateManager.change(new VascularRouteState(game));
    return;
  }

  if (routeId === "route_silt") {
    const { SiltBurrowsState } = await import("../../../states/SiltBurrowsState.js");
    game.stateManager.change(new SiltBurrowsState(game));
    return;
  }

  if (routeId === "route_graveyard") {
    const { GraveyardRouteState } = await import("../../../states/GraveyardRouteState.js");
    game.stateManager.change(new GraveyardRouteState(game));
  }
}

function interactPressed(input) {
  return !!(
    input?.wasActionPressed?.("interact") ||
    input?.wasPressed?.("KeyE") ||
    input?.wasPressed?.("Enter")
  );
}

export class HubRouteReadSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.completed = false;
    this.activeRoute = null;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.completed = false;
    this.activeRoute = null;
    this.world?.setActiveRoute?.(null);
  }

  update() {
    if (!this.player?.mesh || !this.world?.routeGroups?.length) return;

    let nearest = null;
    let nearestDist = Infinity;

    for (const routeGroup of this.world.routeGroups) {
      const dist = routeGroup.position.distanceTo(this.player.mesh.position);
      if (dist < nearestDist) {
        nearest = routeGroup;
        nearestDist = dist;
      }
    }

    if (!nearest) {
      this.activeRoute = null;
      this.world?.setActiveRoute?.(null);
      return;
    }

    this.activeRoute = null;
    this.world?.setActiveRoute?.(null);

    if (nearestDist < (nearest.userData.radius || 30) + 42) {
      this.activeRoute = nearest.userData.routeId;
      this.world?.setActiveRoute?.(this.activeRoute);

      this.game.hud.setHint(
        `Approach confirms a route: ${nearest.userData.label}. Press E / A to enter.`
      );

      if (!this.completed) {
        this.completed = true;
        this.game.hud.setObjective("Choose a First Reading", "Route recognized");
      }

      if (this.game.hubReturnStateSystem) {
        this.game.hubReturnStateSystem.update(this.activeRoute);
      }

      if (interactPressed(this.game.input)) {
        loadRouteState(this.game, nearest.userData.routeId);
      }
    }
  }

  clear() {
    this.player = null;
    this.world?.setActiveRoute?.(null);
    this.world = null;
    this.completed = false;
    this.activeRoute = null;
  }
}