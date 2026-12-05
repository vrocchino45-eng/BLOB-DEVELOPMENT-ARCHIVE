export class ObjectiveSystem {
  constructor(app) {
    this.app = app;
  }

  update() {
    const a = this.app;
    if (!a.stage) return;

    const rules = a.currentStageRules || {};
    const authoredTarget = a.stage.objective?.nutrientTarget || 0;
    const target = rules.nutrientTargetOverride || authoredTarget;
    const current = a.progressionSystem.getStageNutrients(a.stage.id);
    const display = target > 0 ? Math.min(current, target) : current;
    const complete = a.progressionSystem.isCompleted(a.stage.id);

    let extra = "";
    if (a.stage.id === "shell_pocket" && a.contentVersion === "V2") {
      extra = " Containment is now a living local law.";
    } else if (a.stage.id === "bloom_storm_basin" && a.contentVersion === "V2") {
      extra = " Growth is now acting like weather.";
    } else if (a.stage.id === "shadow_host_basin" && a.contentVersion === "V2") {
      extra = " Authority is felt as field pressure.";
    } else if (a.stage.id === "reverse_threshold_organ" && a.contentVersion === "V2") {
      extra = " Passage is now reciprocal.";
    } else if (a.stage.id === "vascular" && a.contentVersion === "V2") {
      extra = " Rhythm is now readable as route law.";
    } else if (a.stage.id === "silt_burrows" && a.contentVersion === "V2") {
      extra = " Pressure is now a local architectural force.";
    } else if (a.stage.id === "membrane_ridges" && a.contentVersion === "V2") {
      extra = " Edge-bands now teach route judgment.";
    } else if (a.stage.id === "worker_tendril_route" && a.contentVersion === "V2") {
      extra = " Labor has become movement law.";
    } else if (a.stage.id === "octave_lattice" && a.contentVersion === "V2") {
      extra = " Recurrence is now positional law.";
    } else if (a.stage.id === "final_integration_route") {
      extra = " The route now resolves the form of participation.";
    }

    a.ui.stageNameEl.textContent = `${a.stage.title} — ${a.stage.subtitle}`;
    a.ui.objectiveTextEl.textContent =
      `Objective: ${a.stage.objective.text}${complete ? " [complete]" : ""}${extra}`;

    if (a.finalChoiceInRange) {
      a.ui.hintTextEl.textContent =
        `Hint: Press E to bind ${a.finalChoiceInRange.title}. Press Enter to view ending summary.`;
      return;
    }

    if (a.exitInRange) {
      if (a.exitInRange.userData.locked) {
        a.ui.hintTextEl.textContent = "Hint: This threshold is dormant. Complete both side branches first.";
        return;
      }

      if (a.exitInRange.userData.overlay) {
        a.ui.hintTextEl.textContent =
          `Hint: Press E or Xbox A to enter ${a.exitInRange.userData.overlayLabel}.`;
        return;
      }

      a.ui.hintTextEl.textContent = "Hint: Press E or Xbox A to cross the threshold.";
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "vascular" && a.v2ResonanceState) {
      a.ui.hintTextEl.textContent =
        `Hint: Follow the charge rhythm. Resonance node ${a.v2ResonanceState.nearestIndex + 1}/${a.v2ResonanceState.totalNodes}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "silt_burrows" && a.v2PressureState) {
      a.ui.hintTextEl.textContent =
        `Hint: Pressure shapes hunger here. Distance to pressure center: ${Math.round(a.v2PressureState.distance)}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "membrane_ridges" && a.v2RidgeState) {
      a.ui.hintTextEl.textContent =
        `Hint: Judge the route by the ridges. Edge-band contacts: ${a.v2RidgeState.contacts}/${a.v2RidgeState.totalZones}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "worker_tendril_route" && a.v2LaborState) {
      a.ui.hintTextEl.textContent =
        `Hint: Service has a spine. Labor anchor ${a.v2LaborState.nearestIndex + 1}/${a.v2LaborState.totalAnchors}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "octave_lattice" && a.v2OctaveState) {
      a.ui.hintTextEl.textContent =
        `Hint: Position changes recurrence. Octave contacts: ${a.v2OctaveState.contacts}/${a.v2OctaveState.totalPoints}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "shell_pocket" && a.v2ContainmentState) {
      a.ui.hintTextEl.textContent =
        `Hint: Containment narrows possibility. Distance to containment center: ${Math.round(a.v2ContainmentState.distance)}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "bloom_storm_basin" && a.v2BloomWeatherState) {
      a.ui.hintTextEl.textContent =
        `Hint: Volatile growth behaves like weather. Active bloom zones: ${a.v2BloomWeatherState.contacts}/${a.v2BloomWeatherState.totalZones}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "shadow_host_basin" && a.v2AuthorityState) {
      a.ui.hintTextEl.textContent =
        `Hint: Authority is environmental here. Distance to pressure center: ${Math.round(a.v2AuthorityState.distance)}.`;
      return;
    }

    if (a.contentVersion === "V2" && a.stage.id === "reverse_threshold_organ" && a.v2ReciprocalState) {
      a.ui.hintTextEl.textContent =
        `Hint: Reciprocal passage requires both sides to matter. Left/Right gate distance: ${Math.round(a.v2ReciprocalState.leftDist)} / ${Math.round(a.v2ReciprocalState.rightDist)}.`;
      return;
    }

    if (a.nearestEntity && a.nearestEntity.distance < 220) {
      a.ui.hintTextEl.textContent =
        `Hint: ${a.nearestEntity.label} | caste=${a.nearestEntity.caste} | faction=${a.nearestEntity.faction} | temperament=${a.nearestEntity.temperament}`;
      return;
    }

    if (target > 0) {
      a.ui.hintTextEl.textContent = `Hint: ${a.stage.objective.hint} (${display}/${target})`;
      return;
    }

    a.ui.hintTextEl.textContent = `Hint: ${a.stage.objective.hint}`;
  }
}