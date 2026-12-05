import { PlayerCoreSystem } from "./player/PlayerCoreSystem.js";
import { AbsorptionSystem } from "./player/AbsorptionSystem.js";
import { ObjectiveLatticeSystem } from "./player/ObjectiveLatticeSystem.js";
import { LoadoutSystem } from "./player/LoadoutSystem.js";
import { CoreExpressionSystem } from "./player/CoreExpressionSystem.js";
import { OrbiterAffinitySystem } from "./player/OrbiterAffinitySystem.js";
import { RelicTraceSystem } from "./player/RelicTraceSystem.js";
import { CraftingTraceSystem } from "./player/CraftingTraceSystem.js";
import { ScenarioLabState } from "./debug/ScenarioLabState.js";
import { CurrentRegionContext } from "./regions/CurrentRegionContext.js";
import { DiscoveryStateSystem } from "./progression/DiscoveryStateSystem.js";
import { HUDController } from "./ui/HUDController.js";
import { LivingMenuController } from "./ui/LivingMenuController.js";

export class PlayerRuntimeSpineSlice {
  constructor(game) {
    this.game = game;

    this.playerCoreSystem = new PlayerCoreSystem();
    this.absorptionSystem = new AbsorptionSystem();
    this.objectiveLatticeSystem = new ObjectiveLatticeSystem();
    this.loadoutSystem = new LoadoutSystem();
    this.coreExpressionSystem = new CoreExpressionSystem();
    this.orbiterAffinitySystem = new OrbiterAffinitySystem();
    this.relicTraceSystem = new RelicTraceSystem();
    this.craftingTraceSystem = new CraftingTraceSystem();

    this.scenarioLabState = new ScenarioLabState();
    this.currentRegionContext = new CurrentRegionContext();
    this.discoveryStateSystem = new DiscoveryStateSystem();

    this.hudController = new HUDController(game);
    this.menuController = new LivingMenuController(game);

    this.exposeToGame();
  }

  exposeToGame() {
    this.game.playerRuntimeSpineSlice = this;

    this.game.playerCoreSystem = this.playerCoreSystem;
    this.game.absorptionSystem = this.absorptionSystem;
    this.game.objectiveLatticeSystem = this.objectiveLatticeSystem;
    this.game.loadoutSystem = this.loadoutSystem;
    this.game.coreExpressionSystem = this.coreExpressionSystem;
    this.game.orbiterAffinitySystem = this.orbiterAffinitySystem;
    this.game.relicTraceSystem = this.relicTraceSystem;
    this.game.craftingTraceSystem = this.craftingTraceSystem;

    this.game.scenarioLabState = this.scenarioLabState;
    this.game.currentRegionContext = this.currentRegionContext;
    this.game.discoveryStateSystem = this.discoveryStateSystem;

    this.game.hudController = this.hudController;
    this.game.menuController = this.menuController;
  }

  mount() {
    this.menuController.mount();
  }

  update() {
    const overrides = this.scenarioLabState.getState();

    this.currentRegionContext.update({
      game: this.game,
      overrides
    });

    const regionSummary = this.currentRegionContext.getSummary();

    this.absorptionSystem.update({
      game: this.game,
      currentRegionContext: regionSummary,
      overrides
    });

    const absorptionSummary = this.absorptionSystem.getSummary();

    this.objectiveLatticeSystem.update({
      hud: this.game.hud,
      currentRegionContext: regionSummary,
      overrides
    });

    const objectiveSummary = this.objectiveLatticeSystem.getSummary();

    this.playerCoreSystem.update({
      absorptionState: absorptionSummary,
      currentRegionContext: regionSummary,
      objectiveState: objectiveSummary,
      overrides
    });

    const playerCoreSummary = this.playerCoreSystem.getSummary();

    this.loadoutSystem.update({
      playerCoreState: playerCoreSummary,
      absorptionState: absorptionSummary
    });

    this.coreExpressionSystem.update({
      playerCoreState: playerCoreSummary,
      absorptionState: absorptionSummary
    });

    this.discoveryStateSystem.updateCurrentRegion(regionSummary, overrides);
    const discoverySummary = this.discoveryStateSystem.getSummary();

    this.orbiterAffinitySystem.update({
      currentRegionContext: regionSummary,
      playerCoreState: playerCoreSummary,
      discoveryState: discoverySummary
    });

    this.relicTraceSystem.update({
      currentRegionContext: regionSummary,
      playerCoreState: playerCoreSummary,
      discoveryState: discoverySummary
    });

    this.craftingTraceSystem.update({
      currentRegionContext: regionSummary,
      playerCoreState: playerCoreSummary,
      discoveryState: discoverySummary
    });

    this.hudController.update();
  }
}