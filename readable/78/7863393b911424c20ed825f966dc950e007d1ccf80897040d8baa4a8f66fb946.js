export class HUDController {
  constructor(game) {
    this.game = game;
    this.state = null;
  }

  update() {
    const core = this.game.playerCoreSystem?.getSummary?.() || {};
    const absorption = this.game.absorptionSystem?.getSummary?.() || {};
    const objectiveState = this.game.objectiveLatticeSystem?.getSummary?.() || {};
    const objective = objectiveState.present || {};
    const past = objectiveState.past || {};
    const futureHint = objectiveState.futureHint || {};
    const region = this.game.currentRegionContext?.getSummary?.() || {};
    const loadout = this.game.loadoutSystem?.getSummary?.() || {};
    const expression = this.game.coreExpressionSystem?.getSummary?.() || {};
    const orbiter = this.game.orbiterAffinitySystem?.getSummary?.() || {};
    const relic = this.game.relicTraceSystem?.getSummary?.() || {};
    const crafting = this.game.craftingTraceSystem?.getSummary?.() || {};

    const payload = {
      mode: this.computeMode(core),
      worldChannel: {
        regionName: region.displayName || this.game.hud.stage.name || "BLOB V3",
        routeIdentity: region.routeIdentity || "",
        localLawCue: region.localLawCue || this.game.hud.stage.hint || ""
      },
      bottomBand: {
        left: {
          stanceLabel: loadout.currentStance || core.currentStance || this.buildPostureLabel(region, core),
          modeLabel: loadout.modeBias || core.modeLabel || this.buildModeLabel(absorption.dominantFamily || core.dominantProfile || "nourishment"),
          orbiterHint: this.buildOrbiterHint(orbiter, region)
        },
        center: {
          abilities: this.buildAbilityItems(loadout, core, absorption),
          interactPrompt: core.flags?.interactionReady ? this.buildInteractPrompt(region, core) : null,
          objectiveThread: objective.main ? `${objective.main}${objective.substep ? ` — ${objective.substep}` : ""}` : null,
          routePrompt: core.flags?.thresholdAligned ? "Threshold Aligned" : null
        },
        right: {
          stability: core.stability ?? 0,
          instability: core.instability ?? 0,
          dominantFamily: absorption.dominantFamily || core.dominantProfile || "nourishment",
          urgentState: this.buildUrgentState(core),
          pulseSignature: expression.pulseSignature || core.pulseSignature || this.describePulse(absorption.dominantFamily || core.dominantProfile)
        }
      },
      coreChannel: {
        activePressure: expression.pressureLook || this.buildActivePressure(core),
        activeStabilizer: expression.stabilizerLook || this.buildActiveStabilizer(core),
        dominantRisk: core.instability >= 50 ? "Fracture Risk Rising" : null,
        temporaryModifier: expression.expressionLabel || core.expressionLabel || null,
        systemTrace: this.buildSystemTrace(core, region, orbiter, relic, crafting)
      },
      bursts: this.buildBursts(core, region, objective, futureHint, orbiter, relic, crafting)
    };

    this.state = payload;
    this.game.hud.setRuntime(payload);
  }

  computeMode(core) {
    if (core.flags?.dangerActive || (core.instability ?? 0) >= 70) return "critical";
    if ((core.instability ?? 0) >= 45) return "pressured";
    if (core.flags?.interactionReady || core.flags?.thresholdAligned) return "focused";
    return "ambient";
  }

  buildPostureLabel(region, core) {
    if (region.strand === "B") return "Inversion Posture";
    if ((core.instability ?? 0) >= 45) return "Pressured Posture";
    return "Awakening Posture";
  }

  buildModeLabel(dominantProfile) {
    switch (dominantProfile) {
      case "signal":
        return "Signal Bias";
      case "memory":
        return "Memory Bias";
      case "pressure":
        return "Pressure Bias";
      case "bloom":
        return "Bloom Bias";
      case "exchange":
        return "Exchange Bias";
      case "choir":
        return "Choir Bias";
      case "confluence":
        return "Confluence Bias";
      case "nourishment":
      default:
        return "Nourishment Bias";
    }
  }

  buildAbilityItems(loadout, core, absorption) {
    if (Array.isArray(loadout.activeAbilities) && loadout.activeAbilities.length) {
      return loadout.activeAbilities.map((item) => ({
        label: item.label,
        ready: item.ready !== false
      }));
    }

    const items = [
      { label: "Move", ready: true },
      { label: "Pulse", ready: true }
    ];

    if ((absorption.signal?.absorbed ?? 0) >= 18 || core.dominantProfile === "signal") {
      items.push({ label: "Resonance", ready: true });
    }

    if (core.flags?.thresholdAligned) {
      items.push({ label: "Threshold", ready: true });
    }

    return items;
  }

  buildInteractPrompt(region, core) {
    if (core.flags?.thresholdAligned) return "Enter the Threshold";
    if (region.displayName === "Tutorial Surface") return "Approach the Guide.";
    if (region.displayName) return `Approach ${region.displayName}.`;
    return "Interaction Ready";
  }

  buildUrgentState(core) {
    const pressure = this.buildActivePressure(core);
    if (pressure && pressure !== "Stable") return pressure;
    if ((core.instability ?? 0) >= 45) return "Instability Rising";
    return null;
  }

  buildActivePressure(core) {
    const pressure = core.activePressures?.[0] || "stable";

    switch (pressure) {
      case "danger_active":
        return "Danger Rising";
      case "instability_rising":
        return "Instability Rising";
      case "threshold_pressure":
        return "Threshold Pressure";
      case "signal_overload":
        return "Signal Overload";
      case "stable":
      default:
        return "Stable";
    }
  }

  buildActiveStabilizer(core) {
    const stabilizer = core.activeStabilizers?.[0] || "baseline_coherence";

    switch (stabilizer) {
      case "threshold_calibration":
        return "Threshold Aligned";
      case "nourishment_grounding":
        return "Grounded";
      case "memory_settling":
        return "Memory Settling";
      case "signal_coherence":
        return "Signal Coherence";
      case "baseline_coherence":
      default:
        return "Coherence Holding";
    }
  }

  describePulse(family) {
    switch (family) {
      case "signal":
        return "Sharp Pulse";
      case "memory":
        return "Echo Pulse";
      case "pressure":
        return "Dense Pulse";
      case "bloom":
        return "Blooming Pulse";
      case "exchange":
        return "Mirrored Pulse";
      case "choir":
        return "Layered Pulse";
      case "confluence":
        return "Braided Pulse";
      case "nourishment":
      default:
        return "Smooth Pulse";
    }
  }

  buildOrbiterHint(orbiter, region) {
    const line = orbiter.activeLine || region.orbiterLine;
    if (!line || line === "Unknown") return null;
    return line;
  }

  buildSystemTrace(core, region, orbiter, relic, crafting) {
    if (core.flags?.thresholdAligned) {
      return `Threshold / ${region.relicTrace || relic.traceName || "Trace"}`;
    }

    if (region.relicTrace || relic.traceName) {
      return `${relic.traceName || region.relicTrace}`;
    }

    if (orbiter.activeLine || region.orbiterLine) {
      return `${orbiter.activeLine || region.orbiterLine}`;
    }

    if (crafting.currentFamily || region.craftingAssociation) {
      return `${crafting.currentFamily || region.craftingAssociation}`;
    }

    return null;
  }

  buildBursts(core, region, objective, futureHint, orbiter, relic, crafting) {
    const bursts = [];

    if (core.flags?.thresholdAligned) {
      bursts.push({ id: "threshold-aligned", label: "Threshold Aligned" });
    }

    if (core.flags?.dangerActive) {
      bursts.push({ id: "danger", label: "Danger Rising" });
    } else if (region?.displayName) {
      bursts.push({ id: "region", label: region.displayName });
    }

    if (!core.flags?.dangerActive && !core.flags?.thresholdAligned) {
      if (relic.traceName && region.relicTrace === relic.traceName) {
        bursts.push({ id: "relic", label: relic.traceName });
      } else if (orbiter.activeLine && orbiter.activeLine !== "Guide") {
        bursts.push({ id: "orbiter", label: orbiter.activeLine });
      } else if (crafting.currentFamily && crafting.currentFamily !== "Matter-State") {
        bursts.push({ id: "crafting", label: crafting.currentFamily });
      } else if (futureHint?.label) {
        bursts.push({ id: "future", label: futureHint.label });
      } else if (objective?.main) {
        bursts.push({ id: "objective", label: objective.main });
      }
    }

    return bursts.slice(0, 2);
  }
}