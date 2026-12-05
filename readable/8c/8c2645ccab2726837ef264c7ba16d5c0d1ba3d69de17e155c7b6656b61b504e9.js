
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

    if (!nearest) return;

    this.activeRoute = null;

    if (nearestDist < nearest.userData.radius + 26) {
      this.activeRoute = nearest.userData.routeId;

     const remembered = this.game.routeMemorySystem?.isRemembered?.(nearest.userData.routeId);
      const rememberedHint = remembered
        ? this.game.routeConsequenceSystem?.getRememberedHint?.(nearest.userData.routeId)
        : null;

     const rebornHint =
        this.game.rebirthStateSystem?.isReborn?.()
          ? (
              nearest.userData.routeId === "route_vascular"
                ? "Vascular now feels like an older law returning. Press E to enter."
                : nearest.userData.routeId === "route_silt"
                  ? "Silt now feels denser with prior life. Press E to enter."
                  : nearest.userData.routeId === "route_graveyard"
                    ? "Graveyard now feels closer to you. Press E to enter."
                    : null
            )
          : null;

      this.game.hud.setHint(
        rebornHint ||
        rememberedHint ||
        `Approach confirms a route: ${nearest.userData.label}. Press E to enter.`
      );


      if (!this.completed) {
        this.completed = true;
        this.game.hud.setObjective("Choose a First Reading", "Route recognized");
      }

      if (this.game.hubReturnStateSystem) {
        this.game.hubReturnStateSystem.update(this.activeRoute);
      }

      if (this.game.input.wasPressed("KeyE")) {
        loadRouteState(this.game, nearest.userData.routeId);
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.completed = false;
    this.activeRoute = null;
  }
}