const STORAGE_KEY = "blob_foundation_progression_v7";

export class ProgressionSystem {
  constructor(app) {
    this.app = app;
    this.state = {
      visitedStages: new Set(),
      completedStages: new Set(),
      stageNutrientTotals: {},
      relicsCollected: new Set(),
      chapterBeatsSeen: new Set(),
      fieldBeatsSeen: new Set(),
      act3Flags: {
        workerRouteRead: false,
        seedPairingComplete: false,
        mirroredFieldDeepRead: false,
        octaveRecurrenceRead: false
      },
      act4Flags: {
        strandConfluenceRead: false,
        choirResonanceRead: false,
        beyondShellRead: false,
        greatHostRead: false,
        integrationRouteRead: false
      },
      endingVector: { witness: 0, resonant: 0, integration: 0 },
      finalChoice: null,
      unstablePressure: { overgrowth: 0, silence: 0 },
      orbiterFlags: { firstPresenceSeen: false }
    };
    this.load();
  }

  serialize() {
    return {
      visitedStages: [...this.state.visitedStages],
      completedStages: [...this.state.completedStages],
      stageNutrientTotals: this.state.stageNutrientTotals,
      relicsCollected: [...this.state.relicsCollected],
      chapterBeatsSeen: [...this.state.chapterBeatsSeen],
      fieldBeatsSeen: [...this.state.fieldBeatsSeen],
      act3Flags: this.state.act3Flags,
      act4Flags: this.state.act4Flags,
      endingVector: this.state.endingVector,
      finalChoice: this.state.finalChoice,
      unstablePressure: this.state.unstablePressure,
      orbiterFlags: this.state.orbiterFlags
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      this.state.visitedStages = new Set(parsed.visitedStages || []);
      this.state.completedStages = new Set(parsed.completedStages || []);
      this.state.stageNutrientTotals = parsed.stageNutrientTotals || {};
      this.state.relicsCollected = new Set(parsed.relicsCollected || []);
      this.state.chapterBeatsSeen = new Set(parsed.chapterBeatsSeen || []);
      this.state.fieldBeatsSeen = new Set(parsed.fieldBeatsSeen || []);
      Object.assign(this.state.act3Flags, parsed.act3Flags || {});
      Object.assign(this.state.act4Flags, parsed.act4Flags || {});
      Object.assign(this.state.endingVector, parsed.endingVector || {});
      this.state.finalChoice = parsed.finalChoice || null;
      Object.assign(this.state.unstablePressure, parsed.unstablePressure || {});
      Object.assign(this.state.orbiterFlags, parsed.orbiterFlags || {});
    } catch (error) {
      console.warn("Failed to load progression:", error);
    }
  }

  save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.serialize())); }
    catch (error) { console.warn("Failed to save progression:", error); }
  }

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    this.constructor.call(this, this.app);
    this.save();
  }

  onStageLoaded(stageId) {
    this.state.visitedStages.add(stageId);
    const rules = this.app.currentStageRules || {};
    if (rules.completeOnVisit) this.state.completedStages.add(stageId);
    this.save();
  }

  addNutrient(stageId, amount = 1) {
    if (!this.state.stageNutrientTotals[stageId]) this.state.stageNutrientTotals[stageId] = 0;
    this.state.stageNutrientTotals[stageId] += amount;

    const totalNutrients = Object.values(this.state.stageNutrientTotals).reduce((sum, v) => sum + v, 0);
    if (totalNutrients > 70) this.state.unstablePressure.overgrowth += 1;

    const rules = this.app.currentStageRules || {};
    const authoredTarget = this.app.stage?.objective?.nutrientTarget || 0;
    const target = rules.nutrientTargetOverride || authoredTarget;
    if (rules.completeOnNutrients && target > 0 && this.state.stageNutrientTotals[stageId] >= target) {
      this.state.completedStages.add(stageId);
    }
    this.save();
  }

  getStageNutrients(stageId) { return this.state.stageNutrientTotals[stageId] || 0; }
  isCompleted(stageId) { return this.state.completedStages.has(stageId); }
  isVisited(stageId) { return this.state.visitedStages.has(stageId); }
  areFirstBranchesComplete() { return this.isCompleted("bloom_pocket") && this.isCompleted("charge_pocket"); }
  collectRelic(relicId) { this.state.relicsCollected.add(relicId); this.save(); }
  hasRelic(relicId) { return this.state.relicsCollected.has(relicId); }
  markBeatSeen(beatId) { this.state.chapterBeatsSeen.add(beatId); this.save(); }
  hasSeenBeat(beatId) { return this.state.chapterBeatsSeen.has(beatId); }
  markFieldBeatSeen(id) { this.state.fieldBeatsSeen.add(id); this.save(); }
  hasSeenFieldBeat(id) { return this.state.fieldBeatsSeen.has(id); }
  setOrbiterPresenceSeen() { this.state.orbiterFlags.firstPresenceSeen = true; this.save(); }
  hasSeenOrbiterPresence() { return !!this.state.orbiterFlags.firstPresenceSeen; }
  setAct3Flag(name) { if (name in this.state.act3Flags) { this.state.act3Flags[name] = true; this.save(); } }
  getAct3Flag(name) { return !!this.state.act3Flags[name]; }
  setAct4Flag(name) { if (name in this.state.act4Flags) { this.state.act4Flags[name] = true; this.save(); } }
  getAct4Flag(name) { return !!this.state.act4Flags[name]; }
  nudgeEndingVector(kind, amount = 1) { if (kind in this.state.endingVector) { this.state.endingVector[kind] += amount; this.save(); } }
  getLeadingEndingVector() {
    return Object.entries(this.state.endingVector).sort((a,b)=>b[1]-a[1])[0]?.[0] || "none";
  }
  setFinalChoice(choice) { this.state.finalChoice = choice; this.save(); }
  getFinalChoice() { return this.state.finalChoice; }
  nudgeUnstable(kind, amount = 1) { if (kind in this.state.unstablePressure) { this.state.unstablePressure[kind] += amount; this.save(); } }
  getEndingResolutionKey() {
    const { overgrowth, silence } = this.state.unstablePressure;
    if (overgrowth >= 8) return "overgrowth";
    if (silence >= 6) return "silence";
    if (this.state.finalChoice) return this.state.finalChoice;
    return this.getLeadingEndingVector();
  }
}
