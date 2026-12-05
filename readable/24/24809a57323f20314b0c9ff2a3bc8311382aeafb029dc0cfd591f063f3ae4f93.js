import {
  initStory,
  resetStory,
  transitionStoryChamber,
  collectStoryNutrient,
  interactStoryEntity,
  triggerStoryPulse,
  syncStoryObjectives,
} from "./game/runtime/StoryBootstrap.js";
import { initSandbox } from "./sandbox/SandboxBootstrap.js";
import { SharedEntityRegistry } from "./shared/authored/registries/SharedEntityRegistry.js";
import { SharedNutrientRegistry } from "./shared/authored/registries/SharedNutrientRegistry.js";
import { SharedMaterialRegistry } from "./shared/authored/registries/SharedMaterialRegistry.js";

const app = document.getElementById("app");
let storyCtx = null;
let sandboxCtx = null;

function renderMenu() {

  window.onkeydown = null;
  
  app.innerHTML = `
    <div class="menu-shell">
      <div class="menu-card">
        <div class="hero">
          <div class="badge">BLOB clean starter</div>
          <h1>Startup Menu</h1>
          <div class="subtle">Choose Story to work the first controlled slice, or Sandbox to work the testing grounds and support systems.</div>
        </div>
        <div class="choice-grid">
          <div class="choice-card">
            <h2>Story</h2>
            <div class="subtle">First controlled slice path.</div>
            <ul>
              <li>Surface Wake</li>
              <li>Guide Threshold</li>
              <li>Hub Chamber</li>
              <li>Loading, exits, nutrients, one entity loop, one objective loop</li>
            </ul>
            <button id="enter-story">Enter Story</button>
          </div>
          <div class="choice-card">
            <h2>Sandbox</h2>
            <div class="subtle">Standalone testing grounds.</div>
            <ul>
              <li>Q1, Q2, Q3, Q4, QC connector</li>
              <li>HUD, camera, inputs, materials</li>
              <li>Dev tools, presets, validation</li>
            </ul>
            <button id="enter-sandbox">Enter Sandbox</button>
          </div>
        </div>
      </div>
    </div>
  `;


  document.getElementById("enter-story").onclick = () => {
    storyCtx = initStory();
    syncStoryObjectives();
    renderStory();
  };

  document.getElementById("enter-sandbox").onclick = () => {
  window.onkeydown = null;
  sandboxCtx = initSandbox();
  renderSandbox();
};
}

function storyStateSummary(exits) {
  const snapshot = {
    chamberId: storyCtx.session.chamberId,
    chamberName:
      storyCtx.stageManager.getChamber(storyCtx.session.chamberId)?.chamberName ?? null,
    cameraMode: storyCtx.cameraSystem.mode,
    collectedNutrients: storyCtx.session.collectedNutrients,
    interactedEntities: storyCtx.session.interactedEntities,
    completedObjectives: storyCtx.session.completedObjectives,
    availableExitIds: exits.map((e) => e.exitId),
    lastMessage: storyCtx.session.lastMessage,
  };
  return JSON.stringify(snapshot, null, 2);
}

function chamberToneBadge(chamber) {
  switch (chamber?.chamberId) {
    case "CH-A1-001":
      return "Awakening";
    case "CH-A1-002":
      return "Threshold";
    case "CH-A1-003":
      return "Hub / Reveal";
    case "CH-A1-004":
      return "Branch";
    case "CH-A1-005":
      return "Field";
    case "CH-A1-006":
      return "Gate Pressure";
    case "CH-A1-007":
      return "Pressure Break";
    case "CH-A1-008":
      return "Counterpart Basin";
    case "CH-A1-009":
      return "Mirror Bridge";
    case "CH-A1-010":
      return "Tuning Span";
    case "CH-A1-011":
      return "Relation Loom";
    case "CH-A1-012":
      return "Confluence Threshold";
    default:
      return "Unknown";
  }
}

function storyPathRead(chamber, exits) {
  if (!chamber) return "No chamber read available.";

  if (chamber.chamberId === "CH-A1-002") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-003");
    const back = exits.find((e) => e.toChamberId === "CH-A1-001");
    return `Forward path: ${forward?.exitId ?? "none"} → Hub Chamber. Return path: ${back?.exitId ?? "none"} → Surface Wake.`;
  }

  if (chamber.chamberId === "CH-A1-003") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-004");
    const back = exits.find((e) => e.toChamberId === "CH-A1-002");
    return `Forward branch: ${forward?.exitId ?? "none"} → Branch Chamber. Return path: ${back?.exitId ?? "none"} → Guide Threshold.`;
  }

  if (chamber.chamberId === "CH-A1-004") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-005");
    const back = exits.find((e) => e.toChamberId === "CH-A1-003");
    return `Forward branch: ${forward?.exitId ?? "none"} → First Field. Return branch: ${back?.exitId ?? "none"} → Hub Chamber.`;
  }

  if (chamber.chamberId === "CH-A1-005") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-006");
    const back = exits.find((e) => e.toChamberId === "CH-A1-004");
    return `Forward pressure path: ${forward?.exitId ?? "none"} → Gate Pressure. Return path: ${back?.exitId ?? "none"} → Branch Chamber.`;
  }

  if (chamber.chamberId === "CH-A1-006") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-007");
    const back = exits.find((e) => e.toChamberId === "CH-A1-005");
    return `Forward rupture path: ${forward?.exitId ?? "none"} → Pressure Break. Return path: ${back?.exitId ?? "none"} → First Field.`;
  }

  if (chamber.chamberId === "CH-A1-007") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-008");
    const back = exits.find((e) => e.toChamberId === "CH-A1-006");
    return `Forward rupture path: ${forward?.exitId ?? "none"} → Counterpart Basin. Return path: ${back?.exitId ?? "none"} → Gate Pressure.`;
  }

  if (chamber.chamberId === "CH-A1-008") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-009");
    const back = exits.find((e) => e.toChamberId === "CH-A1-007");
    return `Forward contradiction path: ${forward?.exitId ?? "none"} → Mirror Bridge. Return path: ${back?.exitId ?? "none"} → Pressure Break.`;
  }

  if (chamber.chamberId === "CH-A1-009") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-010");
    const back = exits.find((e) => e.toChamberId === "CH-A1-008");
    return `Forward tuning path: ${forward?.exitId ?? "none"} → Tuning Span. Return path: ${back?.exitId ?? "none"} → Counterpart Basin.`;
  }

  if (chamber.chamberId === "CH-A1-010") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-011");
    const back = exits.find((e) => e.toChamberId === "CH-A1-009");
    return `Forward relation path: ${forward?.exitId ?? "none"} → Relation Loom. Return path: ${back?.exitId ?? "none"} → Mirror Bridge.`;
  }

  if (chamber.chamberId === "CH-A1-011") {
    const forward = exits.find((e) => e.toChamberId === "CH-A1-012");
    const back = exits.find((e) => e.toChamberId === "CH-A1-010");
    return `Forward confluence path: ${forward?.exitId ?? "none"} → Confluence Threshold. Return path: ${back?.exitId ?? "none"} → Tuning Span.`;
  }

  if (chamber.chamberId === "CH-A1-012") {
    const back = exits.find((e) => e.toChamberId === "CH-A1-011");
    return `Return path: ${back?.exitId ?? "none"} → Relation Loom. This chamber should read as convergent gathering rather than a simple hub repeat.`;
  }

  return chamber.chamberRead || "No chamber read available.";
}

function storyRecommendation(chamber, exits) {
  const s = storyCtx.session;
  const visited = new Set(s.visitedChambers || []);
  const interacted = new Set(s.interactedEntities || []);
  const collected = new Set(s.collectedNutrients || []);

  if (chamber?.chamberId === "CH-A1-001" && s.collectedNutrients.length === 0) {
    return "Recommended test: collect one nutrient and confirm OBJ-SW-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-001" && s.collectedNutrients.length > 0) {
    return "Recommended test: use SW_TO_GT_EXIT and confirm threshold continuity into Guide Threshold.";
  }

  if (chamber?.chamberId === "CH-A1-002") {
    return "Recommended test: read forward/back path distinction, go forward to Hub Chamber, then return once to verify continuity.";
  }

  if (chamber?.chamberId === "CH-A1-003" && !interacted.has("HUB_ENTITY_001")) {
    return "Recommended test: interact with HUB_ENTITY_001 and confirm OBJ-HUB-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-003" && interacted.has("HUB_ENTITY_001") && !visited.has("CH-A1-004")) {
    return "Recommended test: take the outward hub branch into Branch Chamber and confirm Slice 02 begins as a meaningful split.";
  }

  if (chamber?.chamberId === "CH-A1-004" && !(interacted.has("BRANCH_ENTITY_001") || interacted.has("BRANCH_ENTITY_002"))) {
    return "Recommended test: interact with a branch entity and confirm OBJ-BRANCH-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-004" && !visited.has("CH-A1-005")) {
    return "Recommended test: move into First Field and confirm widened space stays legible after branch proof.";
  }

  if (chamber?.chamberId === "CH-A1-005" && !(collected.has("NUT_FIELD_001") || collected.has("NUT_FIELD_002"))) {
    return "Recommended test: collect a field nutrient and confirm OBJ-FIELD-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-005" && !visited.has("CH-A1-006")) {
    return "Recommended test: move into Gate Pressure and confirm openness collapses back into authored pressure cleanly.";
  }

  if (chamber?.chamberId === "CH-A1-006" && !(interacted.has("GATE_ENTITY_001") || interacted.has("GATE_ENTITY_002"))) {
    return "Recommended test: interact with a gate entity and confirm OBJ-GATE-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-006" && !visited.has("CH-A1-007")) {
    return "Recommended test: move into Pressure Break and confirm the next slice begins as a rupture in prior chamber logic.";
  }

  if (chamber?.chamberId === "CH-A1-007" && !(interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002"))) {
    return "Recommended test: interact with a rupture entity and confirm OBJ-BREAK-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-007" && !visited.has("CH-A1-008")) {
    return "Recommended test: move into Counterpart Basin and confirm mirrored space reads as usable but suspect.";
  }

  if (chamber?.chamberId === "CH-A1-008" && !(interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002"))) {
    return "Recommended test: interact with a counterpart entity and confirm OBJ-BASIN-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-008" && !visited.has("CH-A1-009")) {
    return "Recommended test: move into Mirror Bridge and confirm contradiction stays readable as a path.";
  }

  if (chamber?.chamberId === "CH-A1-009" && !(interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002"))) {
    return "Recommended test: interact with a bridge entity and confirm OBJ-BRIDGE-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-009" && !visited.has("CH-A1-010")) {
    return "Recommended test: move into Tuning Span and confirm instability begins to feel tunable rather than merely survived.";
  }

  if (chamber?.chamberId === "CH-A1-010" && !(collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002"))) {
    return "Recommended test: collect a tuning-facing nutrient and confirm OBJ-TUNING-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-010" && !visited.has("CH-A1-011")) {
    return "Recommended test: move into Relation Loom and confirm resonance begins organizing into structure.";
  }

  if (chamber?.chamberId === "CH-A1-011" && !(interacted.has("LOOM_ENTITY_001") || interacted.has("LOOM_ENTITY_002"))) {
    return "Recommended test: interact with a relation-facing entity and confirm OBJ-LOOM-001 completes.";
  }

  if (chamber?.chamberId === "CH-A1-011" && !visited.has("CH-A1-012")) {
    return "Recommended test: move into Confluence Threshold and confirm prior chamber modes begin to gather.";
  }

  if (chamber?.chamberId === "CH-A1-012" && !(interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002"))) {
    return "Recommended test: interact with a confluence-facing entity and confirm the threshold feels gathered and consequential.";
  }

  if (chamber?.chamberId === "CH-A1-012") {
    return "Recommended test: return once to Relation Loom and confirm convergence vs woven relation stays readable in both directions.";
  }

  if (exits.length) {
    return "Recommended test: use one authored exit and confirm the next chamber read is still clear.";
  }

  return "Recommended test: continue slice traversal and confirm readability remains stable.";
}

function chamberProgress(cards) {
  return cards.map((c) => {
    const chamber = storyCtx.stageManager.getChamber(c.chamberId);
    const nutrients = storyCtx.stageManager.getNutrients(c.chamberId);
    const entities = storyCtx.stageManager.getEntities(c.chamberId);
    const proofState = getStoryChamberProofState(
      chamber,
      storyCtx.session,
      nutrients,
      entities
    );

    return {
      ...c,
      proofState,
      done: proofState === "proven",
      partial: proofState === "partial",
    };
  });
}

function getStoryLockChecks(cards) {
  const completed = new Set(storyCtx.session.completedObjectives);

  const nutrientsOk = (storyCtx.session.collectedNutrients || []).length >= 1;
  const entityOk = (storyCtx.session.interactedEntities || []).includes("HUB_ENTITY_001");
  const hasAllChambers = cards.length >= 12;

  const exitsSurface = storyCtx.exitSystem.getExits("CH-A1-001").length >= 1;
  const exitsThreshold = storyCtx.exitSystem.getExits("CH-A1-002").length >= 2;
  const exitsHub = storyCtx.exitSystem.getExits("CH-A1-003").length >= 2;
  const exitsBranch = storyCtx.exitSystem.getExits("CH-A1-004").length >= 2;
  const exitsField = storyCtx.exitSystem.getExits("CH-A1-005").length >= 2;
  const exitsGate = storyCtx.exitSystem.getExits("CH-A1-006").length >= 2;
  const exitsBreak = storyCtx.exitSystem.getExits("CH-A1-007").length >= 2;
  const exitsBasin = storyCtx.exitSystem.getExits("CH-A1-008").length >= 2;
  const exitsBridge = storyCtx.exitSystem.getExits("CH-A1-009").length >= 2;
  const exitsTuning = storyCtx.exitSystem.getExits("CH-A1-010").length >= 2;
  const exitsLoom = storyCtx.exitSystem.getExits("CH-A1-011").length >= 2;
  const exitsConfluence = storyCtx.exitSystem.getExits("CH-A1-012").length >= 1;

  const exitContinuityOk =
    exitsSurface &&
    exitsThreshold &&
    exitsHub &&
    exitsBranch &&
    exitsField &&
    exitsGate &&
    exitsBreak &&
    exitsBasin &&
    exitsBridge &&
    exitsTuning &&
    exitsLoom &&
    exitsConfluence;

  const objectiveLoopOk =
    completed.has("OBJ-SW-001") &&
    completed.has("OBJ-GT-001") &&
    completed.has("OBJ-HUB-001") &&
    completed.has("OBJ-BRANCH-001") &&
    completed.has("OBJ-FIELD-001") &&
    completed.has("OBJ-GATE-001") &&
    completed.has("OBJ-BREAK-001") &&
    completed.has("OBJ-BASIN-001") &&
    completed.has("OBJ-BRIDGE-001") &&
    completed.has("OBJ-TUNING-001") &&
    completed.has("OBJ-LOOM-001") &&
    completed.has("OBJ-CONFLUENCE-001");

  const slice01Lock = getStorySlice01LockChecks();
  const slice02Lock = getStorySlice02LockChecks();
  const slice03Lock = getStorySlice03LockChecks();
  const slice04Lock = getStorySlice04LockChecks();

  const checks = [
    { label: "All Slice 01 + Slice 02 + Slice 03 + Slice 04 chambers load", pass: hasAllChambers },
    { label: "Slice 01 proof surface complete", pass: slice01Lock.ready && nutrientsOk && entityOk },
    { label: "Slice 02 proof surface complete", pass: slice02Lock.ready },
    { label: "Slice 03 proof surface complete", pass: slice03Lock.ready },
    { label: "Slice 04 proof surface complete", pass: slice04Lock.ready },
    { label: "Twelve-chamber traversal continuity", pass: exitContinuityOk },
    { label: "Objective loop is functioning", pass: objectiveLoopOk },
  ];

  const passed = checks.filter((c) => c.pass).length;
  return { checks, passed, total: checks.length, ready: passed === checks.length };
}

function getStoryToneClass(chamber) {
  switch (chamber?.chamberId) {
    case "CH-A1-001":
      return "story-tone-awakening";
    case "CH-A1-002":
      return "story-tone-threshold";
    case "CH-A1-003":
      return "story-tone-hub";
    case "CH-A1-004":
      return "story-tone-hub";
    case "CH-A1-005":
      return "story-tone-awakening";
    case "CH-A1-006":
      return "story-tone-threshold";
    case "CH-A1-007":
      return "story-tone-threshold";
    case "CH-A1-008":
      return "story-tone-hub";
    case "CH-A1-009":
      return "story-tone-awakening";
    case "CH-A1-010":
      return "story-tone-awakening";
    case "CH-A1-011":
      return "story-tone-hub";
    case "CH-A1-012":
      return "story-tone-threshold";
    default:
      return "";
  }
}

function getStoryChamberSpecificRead(chamber, session) {
  if (!chamber) return "No chamber-specific read available.";

  const interacted = new Set(session.interactedEntities || []);
  const collected = new Set(session.collectedNutrients || []);

  switch (chamber.chamberId) {
    case "CH-A1-001":
      return collected.size === 0
        ? "Surface Wake is still in first-contact mode. Nourishment has not yet been proven."
        : "Surface Wake has shifted from pure awakening into confirmed nourishment and directed movement.";

    case "CH-A1-002":
      return "Guide Threshold should be read as pressure and choice: one direction confirms progress, the other confirms continuity.";

    case "CH-A1-003":
      return interacted.has("HUB_ENTITY_001")
        ? "Hub Chamber now reads as an activated center because the first entity loop has been proven."
        : "Hub Chamber should still feel like an open center waiting for its first meaningful interaction.";

    case "CH-A1-004":
      return interacted.has("BRANCH_ENTITY_001") || interacted.has("BRANCH_ENTITY_002")
        ? "Branch Chamber now reads as a proven split because a branch-facing entity interaction has confirmed route meaning."
        : "Branch Chamber should feel like the first true fork where route identity matters and choice becomes interpretive.";

    case "CH-A1-005":
      return collected.has("NUT_FIELD_001") || collected.has("NUT_FIELD_002")
        ? "First Field now reads as proven distributed space because field nourishment has been collected inside the wider chamber."
        : "First Field should read as widened distributed space where meaning is spread across visible space rather than concentrated in one node.";

    case "CH-A1-006":
      return interacted.has("GATE_ENTITY_001") || interacted.has("GATE_ENTITY_002")
        ? "Gate Pressure now reads as proven recontainment because gate-facing entity pressure has been actively confirmed."
        : "Gate Pressure should feel like recontainment after openness, where the world narrows again with clear selective pressure.";

    case "CH-A1-007":
      return interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002")
        ? "Pressure Break now reads as a proven rupture because contradiction-facing entities have confirmed that prior chamber logic has split open."
        : "Pressure Break should feel like authored pressure has ruptured into a less stable interpretive mode.";

    case "CH-A1-008":
      return interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002")
        ? "Counterpart Basin now reads as proven mirrored space because counterpart pressure has been actively confirmed."
        : "Counterpart Basin should feel usable but not trustworthy, governed by mirrored and suspect logic.";

    case "CH-A1-009":
      return interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002")
        ? "Mirror Bridge now reads as a proven contradiction crossing because relation and mirrored tension have both been actively confirmed."
        : "Mirror Bridge should feel traversable but tense, where contradiction becomes a path rather than a collapse.";

    case "CH-A1-010":
      return collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002")
        ? "Tuning Span now reads as proven resonance balance because tuning-facing nourishment has confirmed instability can be held in structured tension."
        : "Tuning Span should feel like unstable forces are becoming tunable rather than merely survivable.";

    case "CH-A1-011":
      return interacted.has("LOOM_ENTITY_001") || interacted.has("LOOM_ENTITY_002")
        ? "Relation Loom now reads as proven woven structure because relation-facing entities have confirmed the chamber is organized across space."
        : "Relation Loom should feel like connection is becoming structural rather than merely thematic or decorative.";

    case "CH-A1-012":
      return interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002")
        ? "Confluence Threshold now reads as a proven gathering point because convergent entity presence has confirmed multiple prior logics are collecting here."
        : "Confluence Threshold should feel like earlier chamber modes are gathering into a consequential new threshold.";

    default:
      return "No chamber-specific read available.";
  }
}

function getStoryChamberWidgetTitle(chamber) {
  switch (chamber?.chamberId) {
    case "CH-A1-001":
      return "Nourishment Status";
    case "CH-A1-002":
      return "Threshold Direction Read";
    case "CH-A1-003":
      return "Center Activation";
    case "CH-A1-004":
      return "Branch Read";
    case "CH-A1-005":
      return "Field Spread Read";
    case "CH-A1-006":
      return "Gate Pressure Read";
    case "CH-A1-007":
      return "Rupture Read";
    case "CH-A1-008":
      return "Counterpart Read";
    case "CH-A1-009":
      return "Bridge Read";
    case "CH-A1-010":
      return "Tuning Read";
    case "CH-A1-011":
      return "Loom Read";
    case "CH-A1-012":
      return "Confluence Read";
    default:
      return "Chamber Widget";
  }
}

function getStoryChamberWidgetBody(chamber, session, exits) {
  if (!chamber) return "No chamber widget available.";

  const interacted = new Set(session.interactedEntities || []);
  const collected = new Set(session.collectedNutrients || []);

  switch (chamber.chamberId) {
    case "CH-A1-001": {
      const count = session.collectedNutrients.length;
      return `
        Nutrients collected: ${count}<br/>
        Status: ${count > 0 ? "First nourishment proven." : "First nourishment not yet proven."}<br/>
        Read: Surface Wake should feel safe, intimate, and legible before the first threshold.
      `;
    }

    case "CH-A1-002": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-003");
      const back = exits.find((e) => e.toChamberId === "CH-A1-001");
      return `
        Forward route: ${forward?.exitId ?? "None"} → Hub Chamber<br/>
        Return route: ${back?.exitId ?? "None"} → Surface Wake<br/>
        Read: The player should feel that one path advances meaning and one path confirms continuity.
      `;
    }

    case "CH-A1-003": {
      const active = interacted.has("HUB_ENTITY_001");
      return `
        Entity interaction: ${active ? "Proven" : "Not yet proven"}<br/>
        Status: ${active ? "Center has been activated by first interaction." : "Center is waiting for first meaningful interaction."}<br/>
        Read: Hub Chamber should feel like a meaningful center, not just a larger room.
      `;
    }

    case "CH-A1-004": {
      const proven = interacted.has("BRANCH_ENTITY_001") || interacted.has("BRANCH_ENTITY_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-005");
      const back = exits.find((e) => e.toChamberId === "CH-A1-003");
      return `
        Branch proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → First Field<br/>
        Return route: ${back?.exitId ?? "None"} → Hub Chamber<br/>
        Read: Branch Chamber should prove that route split is meaningful, not decorative.
      `;
    }

    case "CH-A1-005": {
      const proven = collected.has("NUT_FIELD_001") || collected.has("NUT_FIELD_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-006");
      const back = exits.find((e) => e.toChamberId === "CH-A1-004");
      return `
        Field proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Gate Pressure<br/>
        Return route: ${back?.exitId ?? "None"} → Branch Chamber<br/>
        Read: First Field should feel broad, distributed, and ecology-facing without losing legibility.
      `;
    }

    case "CH-A1-006": {
      const proven = interacted.has("GATE_ENTITY_001") || interacted.has("GATE_ENTITY_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-007");
      const back = exits.find((e) => e.toChamberId === "CH-A1-005");
      return `
        Gate proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Pressure Break<br/>
        Return route: ${back?.exitId ?? "None"} → First Field<br/>
        Read: Recontainment should feel intentional, not abrupt.
      `;
    }

    case "CH-A1-007": {
      const proven = interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-008");
      const back = exits.find((e) => e.toChamberId === "CH-A1-006");
      return `
        Rupture proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Counterpart Basin<br/>
        Return route: ${back?.exitId ?? "None"} → Gate Pressure<br/>
        Read: Pressure Break should prove that prior authored pressure has fractured into unstable interpretation.
      `;
    }

    case "CH-A1-008": {
      const proven = interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-009");
      const back = exits.find((e) => e.toChamberId === "CH-A1-007");
      return `
        Basin proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Mirror Bridge<br/>
        Return route: ${back?.exitId ?? "None"} → Pressure Break<br/>
        Read: Counterpart Basin should feel mirrored, usable, and suspect rather than chaotic.
      `;
    }

    case "CH-A1-009": {
      const proven = interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-010");
      const back = exits.find((e) => e.toChamberId === "CH-A1-008");
      return `
        Bridge proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Tuning Span<br/>
        Return route: ${back?.exitId ?? "None"} → Counterpart Basin<br/>
        Read: Mirror Bridge should prove contradiction can remain traversable without resolving all tension.
      `;
    }

    case "CH-A1-010": {
      const proven = collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-011");
      const back = exits.find((e) => e.toChamberId === "CH-A1-009");
      return `
        Tuning proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Relation Loom<br/>
        Return route: ${back?.exitId ?? "None"} → Mirror Bridge<br/>
        Read: Tuning Span should prove instability can begin to balance into structured resonance.
      `;
    }

    case "CH-A1-011": {
      const proven = interacted.has("LOOM_ENTITY_001") || interacted.has("LOOM_ENTITY_002");
      const forward = exits.find((e) => e.toChamberId === "CH-A1-012");
      const back = exits.find((e) => e.toChamberId === "CH-A1-010");
      return `
        Loom proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Forward route: ${forward?.exitId ?? "None"} → Confluence Threshold<br/>
        Return route: ${back?.exitId ?? "None"} → Tuning Span<br/>
        Read: Relation Loom should prove connection is becoming structural across space.
      `;
    }

    case "CH-A1-012": {
      const proven = interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002");
      const back = exits.find((e) => e.toChamberId === "CH-A1-011");
      return `
        Confluence proof: ${proven ? "Proven" : "Not yet proven"}<br/>
        Return route: ${back?.exitId ?? "None"} → Relation Loom<br/>
        Read: Confluence Threshold should prove earlier chamber logics are gathering into a consequential new threshold.
      `;
    }

    default:
      return "No chamber widget available.";
  }
}

function getStorySliceSummary(session) {
  const completed = new Set(session.completedObjectives || []);
  const checks = [
    { label: "Surface Wake nourishment proven", pass: completed.has("OBJ-SW-001") },
    { label: "Guide Threshold continuity proven", pass: completed.has("OBJ-GT-001") },
    { label: "Hub Chamber interaction proven", pass: completed.has("OBJ-HUB-001") },
    { label: "Branch Chamber proof complete", pass: completed.has("OBJ-BRANCH-001") },
    { label: "First Field proof complete", pass: completed.has("OBJ-FIELD-001") },
    { label: "Gate Pressure proof complete", pass: completed.has("OBJ-GATE-001") },
    { label: "Pressure Break proof complete", pass: completed.has("OBJ-BREAK-001") },
    { label: "Counterpart Basin proof complete", pass: completed.has("OBJ-BASIN-001") },
    { label: "Mirror Bridge proof complete", pass: completed.has("OBJ-BRIDGE-001") },
    { label: "Tuning Span proof complete", pass: completed.has("OBJ-TUNING-001") },
    { label: "Relation Loom proof complete", pass: completed.has("OBJ-LOOM-001") },
    { label: "Confluence Threshold proof complete", pass: completed.has("OBJ-CONFLUENCE-001") },
  ];

  const proofCount = checks.filter((item) => item.pass).length;

  return {
    proofCount,
    proofTotal: checks.length,
    lines: checks.map((item) => `${item.pass ? "✓" : "○"} ${item.label}`),
  };
}

function getStoryCleanRunRead(session) {
  const hasProgress =
    (session.collectedNutrients || []).length > 0 ||
    (session.interactedEntities || []).length > 0 ||
    (session.completedObjectives || []).length > 0 ||
    (session.visitedChambers || []).length > 1;

  return hasProgress
    ? "This run has active progress across the current twelve-chamber proof slice."
    : "This run is clean: no nutrients collected, no entity interactions, and no completed objectives beyond initial chamber load.";
}

function getStoryContinuityRead(chamber, exits, session) {
  if (!chamber) return "No continuity read available.";

  const visited = new Set(session.visitedChambers || []);

  switch (chamber.chamberId) {
    case "CH-A1-001":
      return visited.has("CH-A1-002")
        ? "Surface Wake has proven outward continuity into Guide Threshold and still reads as a valid return origin."
        : "Surface Wake is still functioning as the safe origin chamber before threshold continuity is proven.";

    case "CH-A1-002": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-003");
      const back = exits.find((e) => e.toChamberId === "CH-A1-001");
      return `Threshold continuity read: forward route ${forward?.exitId ?? "none"} should feel progressive; return route ${back?.exitId ?? "none"} should feel stabilizing.`;
    }

    case "CH-A1-003": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-004");
      const back = exits.find((e) => e.toChamberId === "CH-A1-002");
      return `Hub continuity read: outward branch ${forward?.exitId ?? "none"} should feel like expansion; return route ${back?.exitId ?? "none"} should preserve first-slice stability.`;
    }

    case "CH-A1-004": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-005");
      const back = exits.find((e) => e.toChamberId === "CH-A1-003");
      return `Branch continuity read: ${forward?.exitId ?? "none"} should widen the slice into First Field, while ${back?.exitId ?? "none"} should confirm the branch remains connected to the hub.`;
    }

    case "CH-A1-005": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-006");
      const back = exits.find((e) => e.toChamberId === "CH-A1-004");
      return `Field continuity read: ${forward?.exitId ?? "none"} should compress open space into Gate Pressure, while ${back?.exitId ?? "none"} should restore the branch read cleanly.`;
    }

    case "CH-A1-006": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-007");
      const back = exits.find((e) => e.toChamberId === "CH-A1-005");
      return `Gate continuity read: ${forward?.exitId ?? "none"} should break authored pressure into rupture, while ${back?.exitId ?? "none"} should prove recontainment can still return to openness.`;
    }

    case "CH-A1-007": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-008");
      const back = exits.find((e) => e.toChamberId === "CH-A1-006");
      return `Rupture continuity read: ${forward?.exitId ?? "none"} should widen instability into Counterpart Basin, while ${back?.exitId ?? "none"} should reconnect rupture to gate pressure.`;
    }

    case "CH-A1-008": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-009");
      const back = exits.find((e) => e.toChamberId === "CH-A1-007");
      return `Basin continuity read: ${forward?.exitId ?? "none"} should gather mirrored space into a crossing, while ${back?.exitId ?? "none"} should preserve rupture continuity.`;
    }

    case "CH-A1-009": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-010");
      const back = exits.find((e) => e.toChamberId === "CH-A1-008");
      return `Bridge continuity read: ${forward?.exitId ?? "none"} should carry contradiction into tunable resonance, while ${back?.exitId ?? "none"} should preserve mirrored basin return.`;
    }

    case "CH-A1-010": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-011");
      const back = exits.find((e) => e.toChamberId === "CH-A1-009");
      return `Tuning continuity read: ${forward?.exitId ?? "none"} should carry resonance forward into Relation Loom, while ${back?.exitId ?? "none"} should preserve bridge continuity back to Mirror Bridge.`;
    }

    case "CH-A1-011": {
      const forward = exits.find((e) => e.toChamberId === "CH-A1-012");
      const back = exits.find((e) => e.toChamberId === "CH-A1-010");
      return `Loom continuity read: ${forward?.exitId ?? "none"} should gather woven relation into Confluence Threshold, while ${back?.exitId ?? "none"} should preserve tuning balance.`;
    }

    case "CH-A1-012": {
      const back = exits.find((e) => e.toChamberId === "CH-A1-011");
      return `Confluence continuity read: ${back?.exitId ?? "none"} should return into Relation Loom without collapsing the gathered threshold read.`;
    }

    default:
      return "No continuity read available.";
  }
}

function getStorySharedMaterials(chamber) {
  const ids = chamber?.sharedMaterialIds || [];
  return ids
    .map((id) => SharedMaterialRegistry.find((material) => material.materialId === id) || null)
    .filter(Boolean);
}

function getStorySharedMaterialRead(chamber) {
  const materials = getStorySharedMaterials(chamber);
  if (!materials.length) return "No shared material bindings.";

  const base = materials
    .map((material) => `${material.materialId} · ${material.materialName} · ${material.family}`)
    .join("<br/>");

  let chamberRead = "";

  switch (chamber?.chamberId) {
    case "CH-A1-007":
      chamberRead =
        "Slice 03 material read: contradiction-heavy materials should make Pressure Break feel like authored pressure has ruptured.";
      break;
    case "CH-A1-008":
      chamberRead =
        "Slice 03 material read: counterpart and contradiction materials should make the basin feel mirrored, usable, and suspect.";
      break;
    case "CH-A1-009":
      chamberRead =
        "Slice 03 material read: contradiction plus relation material should make the bridge feel tense, narrow, and still traversable.";
      break;
    default:
      chamberRead = "";
      break;
  }

  return chamberRead ? `${base}<br/><br/>${chamberRead}` : base;
}

function getStorySharedNutrients(nutrients) {
  return (nutrients || [])
    .map((nutrient) => nutrient.sharedBinding || null)
    .filter(Boolean);
}

function getStorySharedEntities(entities) {
  return (entities || [])
    .map((entity) => entity.sharedBinding || null)
    .filter(Boolean);
}

function getStorySharedNutrientRead(nutrients) {
  const shared = getStorySharedNutrients(nutrients);
  if (!shared.length) return "No shared nutrient bindings.";

  return shared
    .map((nutrient) => `${nutrient.nutrientId} · ${nutrient.nutrientName} · ${nutrient.family}`)
    .join("<br/>");
}

function getStorySharedEntityRead(entities) {
  const shared = getStorySharedEntities(entities);
  if (!shared.length) return "No shared entity bindings.";

  return shared
    .map((entity) => `${entity.entityId} · ${entity.entityName} · ${entity.family}`)
    .join("<br/>");
}

function getStorySlice01LockChecks() {
  const completed = new Set(storyCtx.session.completedObjectives);
  const nutrientsOk = (storyCtx.session.collectedNutrients || []).length >= 1;
  const entityOk = (storyCtx.session.interactedEntities || []).includes("HUB_ENTITY_001");

  const exitsSurface = storyCtx.exitSystem.getExits("CH-A1-001").length >= 1;
  const exitsThreshold = storyCtx.exitSystem.getExits("CH-A1-002").length >= 2;
  const exitsHub = storyCtx.exitSystem.getExits("CH-A1-003").length >= 2;

  const continuityOk = exitsSurface && exitsThreshold && exitsHub;
  const objectiveOk =
    completed.has("OBJ-SW-001") &&
    completed.has("OBJ-GT-001") &&
    completed.has("OBJ-HUB-001");

  const checks = [
    { label: "Surface Wake nutrient loop", pass: nutrientsOk },
    { label: "Guide Threshold continuity", pass: continuityOk },
    { label: "Hub Chamber entity loop", pass: entityOk },
    { label: "Slice 01 objective proof", pass: objectiveOk },
  ];

  const passed = checks.filter((c) => c.pass).length;
  return { checks, passed, total: checks.length, ready: passed === checks.length };
}

function getStorySlice02LockChecks() {
  const completed = new Set(storyCtx.session.completedObjectives);
  const visited = new Set(storyCtx.session.visitedChambers || []);
  const interacted = new Set(storyCtx.session.interactedEntities || []);
  const collected = new Set(storyCtx.session.collectedNutrients || []);

  const exitsHub = storyCtx.exitSystem.getExits("CH-A1-003").length >= 2;
  const exitsBranch = storyCtx.exitSystem.getExits("CH-A1-004").length >= 2;
  const exitsField = storyCtx.exitSystem.getExits("CH-A1-005").length >= 2;
  const exitsGate = storyCtx.exitSystem.getExits("CH-A1-006").length >= 1;

  const traversalOk =
    visited.has("CH-A1-004") &&
    visited.has("CH-A1-005") &&
    visited.has("CH-A1-006");

  const continuityOk = exitsHub && exitsBranch && exitsField && exitsGate;

  const branchProof =
    interacted.has("BRANCH_ENTITY_001") || interacted.has("BRANCH_ENTITY_002");

  const fieldProof =
    collected.has("NUT_FIELD_001") || collected.has("NUT_FIELD_002");

  const gateProof =
    interacted.has("GATE_ENTITY_001") || interacted.has("GATE_ENTITY_002");

  const objectiveOk =
    completed.has("OBJ-BRANCH-001") &&
    completed.has("OBJ-FIELD-001") &&
    completed.has("OBJ-GATE-001");

  const checks = [
    { label: "Branch Chamber reached", pass: visited.has("CH-A1-004") },
    { label: "First Field reached", pass: visited.has("CH-A1-005") },
    { label: "Gate Pressure reached", pass: visited.has("CH-A1-006") },
    { label: "Branch proof interaction completed", pass: branchProof },
    { label: "Field proof nutrient collected", pass: fieldProof },
    { label: "Gate proof interaction completed", pass: gateProof },
    { label: "Slice 02 traversal continuity", pass: continuityOk && traversalOk },
    { label: "Slice 02 objective proof", pass: objectiveOk },
  ];

  const passed = checks.filter((c) => c.pass).length;
  return { checks, passed, total: checks.length, ready: passed === checks.length };
}

function getStorySlice02ProofSummary(session) {
  const interacted = new Set(session.interactedEntities || []);
  const collected = new Set(session.collectedNutrients || []);
  const visited = new Set(session.visitedChambers || []);

  const branchReached = visited.has("CH-A1-004");
  const fieldReached = visited.has("CH-A1-005");
  const gateReached = visited.has("CH-A1-006");

  const branchProven =
    interacted.has("BRANCH_ENTITY_001") || interacted.has("BRANCH_ENTITY_002");

  const fieldProven =
    collected.has("NUT_FIELD_001") || collected.has("NUT_FIELD_002");

  const gateProven =
    interacted.has("GATE_ENTITY_001") || interacted.has("GATE_ENTITY_002");

  return [
    `${branchProven ? "✓" : "○"} Branch Chamber — ${branchReached ? "reached" : "not reached"} · ${branchProven ? "interaction proof complete" : "needs branch interaction proof"}`,
    `${fieldProven ? "✓" : "○"} First Field — ${fieldReached ? "reached" : "not reached"} · ${fieldProven ? "nutrient proof complete" : "needs field nutrient proof"}`,
    `${gateProven ? "✓" : "○"} Gate Pressure — ${gateReached ? "reached" : "not reached"} · ${gateProven ? "interaction proof complete" : "needs gate interaction proof"}`,
  ];
}

function getStoryProgressPillClass(chamberId) {
  switch (chamberId) {
    case "CH-A1-004":
      return "slice02-branch";
    case "CH-A1-005":
      return "slice02-field";
    case "CH-A1-006":
      return "slice02-gate";
    case "CH-A1-007":
      return "slice02-gate";
    case "CH-A1-008":
      return "slice02-branch";
    case "CH-A1-009":
      return "slice02-field";
    case "CH-A1-010":
      return "slice02-field";
    case "CH-A1-011":
      return "slice02-branch";
    case "CH-A1-012":
      return "slice02-gate";
    default:
      return "";
  }
}

function getStorySlice03LockChecks() {
  const completed = new Set(storyCtx.session.completedObjectives);
  const visited = new Set(storyCtx.session.visitedChambers || []);
  const interacted = new Set(storyCtx.session.interactedEntities || []);

  const exitsGate = storyCtx.exitSystem.getExits("CH-A1-006").length >= 2;
  const exitsBreak = storyCtx.exitSystem.getExits("CH-A1-007").length >= 2;
  const exitsBasin = storyCtx.exitSystem.getExits("CH-A1-008").length >= 2;
  const exitsBridge = storyCtx.exitSystem.getExits("CH-A1-009").length >= 1;

  const traversalOk =
    visited.has("CH-A1-007") &&
    visited.has("CH-A1-008") &&
    visited.has("CH-A1-009");

  const continuityOk = exitsGate && exitsBreak && exitsBasin && exitsBridge;

  const breakProof =
    interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002");

  const basinProof =
    interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002");

  const bridgeProof =
    interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002");

  const objectiveOk =
    completed.has("OBJ-BREAK-001") &&
    completed.has("OBJ-BASIN-001") &&
    completed.has("OBJ-BRIDGE-001");

  const checks = [
    { label: "Pressure Break reached", pass: visited.has("CH-A1-007") },
    { label: "Counterpart Basin reached", pass: visited.has("CH-A1-008") },
    { label: "Mirror Bridge reached", pass: visited.has("CH-A1-009") },
    { label: "Pressure Break proof interaction completed", pass: breakProof },
    { label: "Counterpart Basin proof interaction completed", pass: basinProof },
    { label: "Mirror Bridge proof interaction completed", pass: bridgeProof },
    { label: "Slice 03 traversal continuity", pass: continuityOk && traversalOk },
    { label: "Slice 03 objective proof", pass: objectiveOk },
  ];

  const passed = checks.filter((c) => c.pass).length;
  return { checks, passed, total: checks.length, ready: passed === checks.length };
}

function getStorySlice03ProofSummary(session) {
  const interacted = new Set(session.interactedEntities || []);
  const visited = new Set(session.visitedChambers || []);

  const breakReached = visited.has("CH-A1-007");
  const basinReached = visited.has("CH-A1-008");
  const bridgeReached = visited.has("CH-A1-009");

  const breakProven =
    interacted.has("BREAK_ENTITY_001") || interacted.has("BREAK_ENTITY_002");

  const basinProven =
    interacted.has("BASIN_ENTITY_001") || interacted.has("BASIN_ENTITY_002");

  const bridgeProven =
    interacted.has("BRIDGE_ENTITY_001") || interacted.has("BRIDGE_ENTITY_002");

  return [
    `${breakProven ? "✓" : "○"} Pressure Break — ${breakReached ? "reached" : "not reached"} · ${breakProven ? "rupture proof complete" : "needs rupture interaction proof"}`,
    `${basinProven ? "✓" : "○"} Counterpart Basin — ${basinReached ? "reached" : "not reached"} · ${basinProven ? "counterpart proof complete" : "needs basin interaction proof"}`,
    `${bridgeProven ? "✓" : "○"} Mirror Bridge — ${bridgeReached ? "reached" : "not reached"} · ${bridgeProven ? "bridge proof complete" : "needs bridge interaction proof"}`,
  ];
}

function getStorySharedNutrientProofRead(chamber, nutrients) {
  const shared = getStorySharedNutrients(nutrients);
  if (!shared.length) return "No shared nutrient proof read.";

  switch (chamber?.chamberId) {
    case "CH-A1-007":
      return "Rupture-facing nutrients should feel like nourishment is still present, but no longer anchored to stable continuity.";
    case "CH-A1-008":
      return "Counterpart Basin nutrients should feel usable but doubtful, reinforcing mirrored resource logic.";
    case "CH-A1-009":
      return "Mirror Bridge nutrients should suggest that contradiction can be crossed without becoming fully resolved.";
    default:
      return shared.map((nutrient) => nutrient.read || "").filter(Boolean).join("<br/>") || "No shared nutrient proof read.";
  }
}

function getStorySharedEntityProofRead(chamber, entities) {
  const shared = getStorySharedEntities(entities);
  if (!shared.length) return "No shared entity proof read.";

  switch (chamber?.chamberId) {
    case "CH-A1-007":
      return "Pressure Break entities should prove that prior authored chamber logic has split into unstable interpretation.";
    case "CH-A1-008":
      return "Counterpart Basin entities should make the chamber feel mirrored, suspect, and governed by anti-read rather than ordinary continuity.";
    case "CH-A1-009":
      return "Mirror Bridge entities should prove contradiction remains traversable because relation and instability coexist without full collapse.";
    default:
      return shared.map((entity) => entity.read || "").filter(Boolean).join("<br/>") || "No shared entity proof read.";
  }
}

function getStorySlice04LockChecks() {
  const completed = new Set(storyCtx.session.completedObjectives);
  const visited = new Set(storyCtx.session.visitedChambers || []);
  const interacted = new Set(storyCtx.session.interactedEntities || []);
  const collected = new Set(storyCtx.session.collectedNutrients || []);

  const exitsBridge = storyCtx.exitSystem.getExits("CH-A1-009").length >= 2;
  const exitsTuning = storyCtx.exitSystem.getExits("CH-A1-010").length >= 2;
  const exitsLoom = storyCtx.exitSystem.getExits("CH-A1-011").length >= 2;
  const exitsConfluence = storyCtx.exitSystem.getExits("CH-A1-012").length >= 1;

  const traversalOk =
    visited.has("CH-A1-010") &&
    visited.has("CH-A1-011") &&
    visited.has("CH-A1-012");

  const continuityOk = exitsBridge && exitsTuning && exitsLoom && exitsConfluence;

  const tuningProof =
    collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002");

  const loomProof =
    interacted.has("LOOM_ENTITY_001") || interacted.has("LOOM_ENTITY_002");

  const confluenceProof =
    interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002");

  const objectiveOk =
    completed.has("OBJ-TUNING-001") &&
    completed.has("OBJ-LOOM-001") &&
    completed.has("OBJ-CONFLUENCE-001");

  const checks = [
    { label: "Tuning Span reached", pass: visited.has("CH-A1-010") },
    { label: "Relation Loom reached", pass: visited.has("CH-A1-011") },
    { label: "Confluence Threshold reached", pass: visited.has("CH-A1-012") },
    { label: "Tuning proof nutrient collected", pass: tuningProof },
    { label: "Relation Loom proof interaction completed", pass: loomProof },
    { label: "Confluence proof interaction completed", pass: confluenceProof },
    { label: "Slice 04 traversal continuity", pass: continuityOk && traversalOk },
    { label: "Slice 04 objective proof", pass: objectiveOk },
  ];

  const passed = checks.filter((c) => c.pass).length;
  return { checks, passed, total: checks.length, ready: passed === checks.length };
}

function getStorySlice04ProofSummary(session) {
  const interacted = new Set(session.interactedEntities || []);
  const collected = new Set(session.collectedNutrients || []);
  const visited = new Set(session.visitedChambers || []);

  const tuningReached = visited.has("CH-A1-010");
  const loomReached = visited.has("CH-A1-011");
  const confluenceReached = visited.has("CH-A1-012");

  const tuningProven =
    collected.has("NUT_TUNING_001") || collected.has("NUT_TUNING_002");

  const loomProven =
    interacted.has("LOOM_ENTITY_001") || interacted.has("LOOM_ENTITY_002");

  const confluenceProven =
    interacted.has("CONFLUENCE_ENTITY_001") || interacted.has("CONFLUENCE_ENTITY_002");

  return [
    `${tuningProven ? "✓" : "○"} Tuning Span — ${tuningReached ? "reached" : "not reached"} · ${tuningProven ? "tuning proof complete" : "needs tuning nutrient proof"}`,
    `${loomProven ? "✓" : "○"} Relation Loom — ${loomReached ? "reached" : "not reached"} · ${loomProven ? "loom proof complete" : "needs loom interaction proof"}`,
    `${confluenceProven ? "✓" : "○"} Confluence Threshold — ${confluenceReached ? "reached" : "not reached"} · ${confluenceProven ? "confluence proof complete" : "needs confluence interaction proof"}`,
  ];
}

function getOrderedStoryCards(cards) {
  return [...cards].sort((a, b) => {
    const aNum = Number(String(a.chamberId).split("-").pop());
    const bNum = Number(String(b.chamberId).split("-").pop());
    return aNum - bNum;
  });
}

function getStoryCompactProofLine(chamber, session) {
  if (!chamber) return "No proof state.";

  const completed = new Set(session.completedObjectives || []);

  const proofMap = {
    "CH-A1-001": "OBJ-SW-001",
    "CH-A1-002": "OBJ-GT-001",
    "CH-A1-003": "OBJ-HUB-001",
    "CH-A1-004": "OBJ-BRANCH-001",
    "CH-A1-005": "OBJ-FIELD-001",
    "CH-A1-006": "OBJ-GATE-001",
    "CH-A1-007": "OBJ-BREAK-001",
    "CH-A1-008": "OBJ-BASIN-001",
    "CH-A1-009": "OBJ-BRIDGE-001",
    "CH-A1-010": "OBJ-TUNING-001",
    "CH-A1-011": "OBJ-LOOM-001",
    "CH-A1-012": "OBJ-CONFLUENCE-001",
  };

  const objectiveId = proofMap[chamber.chamberId];
  return objectiveId && completed.has(objectiveId)
    ? "Proof complete"
    : "Proof not yet complete";
}

function getStoryCompactExitPills(exits) {
  if (!exits.length) return `<div class="small">No exits.</div>`;
  return `
    <div class="story-inline-list">
      ${exits
        .map(
          (exit) => `<span class="story-inline-pill">${exit.exitId} → ${exit.toChamberId}</span>`
        )
        .join("")}
    </div>
  `;
}

function preserveStoryScroll(renderFn) {
  const center = document.querySelector(".story-center-scroll");
  const right = document.querySelector(".story-right-scroll");

  const centerTop = center ? center.scrollTop : 0;
  const rightTop = right ? right.scrollTop : 0;

  renderFn();

  requestAnimationFrame(() => {
    const nextCenter = document.querySelector(".story-center-scroll");
    const nextRight = document.querySelector(".story-right-scroll");

    if (nextCenter) nextCenter.scrollTop = centerTop;
    if (nextRight) nextRight.scrollTop = rightTop;
  });
}

function getStoryLayoutToneClass(layoutType) {
  switch (layoutType) {
    case "nest":
      return "story-layout-nest";
    case "corridor_split":
      return "story-layout-corridor";
    case "hub":
      return "story-layout-hub";
    case "fork":
      return "story-layout-fork";
    case "field":
      return "story-layout-field";
    case "gate":
      return "story-layout-gate";
    case "rupture":
      return "story-layout-rupture";
    case "basin":
      return "story-layout-basin";
    case "bridge":
      return "story-layout-bridge";
    case "span":
      return "story-layout-span";
    case "loom":
      return "story-layout-loom";
    case "threshold_gathered":
      return "story-layout-confluence";
    default:
      return "";
  }
}

function getStoryExitAnchorMarkup(layout, exits) {
  const anchors = layout?.exitAnchors || [];
  if (!anchors.length) return "";

  return anchors
    .map((anchor, index) => {
      const exit = exits.find((e) => e.exitId === anchor.exitId);
      if (!exit) return "";

      return `
        <button
  type="button"
  class="story-layout-token exit-token clickable symbol-token"
  data-token-key="exit:${exit.exitId}"
  data-exit="${exit.exitId}"
  data-next="${exit.toChamberId}"
  style="left:${anchor.x}%; top:calc(${anchor.y}% - 18px);"
  title="${exit.exitId} → ${exit.toChamberId}"
  aria-label="${exit.exitId}"
>
          E${index + 1}
        </button>
      `;
    })
    .join("");
}

function getStoryZoneOffsets(count, spacing = 18) {
  if (count <= 1) return [{ dx: 0, dy: 0 }];

  const start = -((count - 1) * spacing) / 2;
  return Array.from({ length: count }, (_, i) => ({
    dx: start + i * spacing,
    dy: 0,
  }));
}

function getStoryNutrientZoneMarkup(layout, nutrients) {
  const zones = layout?.nutrientZones || [];
  if (!zones.length) return "";

  const collectedSet = new Set(storyCtx.session.collectedNutrients || []);

  return zones
    .map((zone) => {
      const zoneNutrients = nutrients.filter((nutrient) => nutrient.zoneId === zone.id);
      const offsets = getStoryZoneOffsets(zoneNutrients.length, 22);

      const zoneMarkup = zoneNutrients
        .map((nutrient, nutrientIndex) => {
          const collected = collectedSet.has(nutrient.nutrientId);
          const { dx, dy } = offsets[nutrientIndex] || { dx: 0, dy: 0 };

          return `
            <button
  type="button"
  class="story-layout-token nutrient-token clickable symbol-token ${collected ? "resolved" : ""}"
  data-token-key="nutrient:${nutrient.nutrientId}"
  data-nutrient="${nutrient.nutrientId}"
              style="left:calc(${zone.x}% + ${dx}px); top:calc(${zone.y}% + 14px + ${dy}px);"
              title="${nutrient.nutrientType}"
              aria-label="${nutrient.nutrientType}"
              ${collected ? "disabled" : ""}
            >
              N${nutrientIndex + 1}
            </button>
          `;
        })
        .join("");

      return `
        <div
          class="story-layout-zone nutrient-zone ${
            zoneNutrients.length && zoneNutrients.every((n) => collectedSet.has(n.nutrientId))
              ? "resolved"
              : ""
          }"
          style="left:${zone.x}%; top:${zone.y}%; width:${zone.radius * 2}px; height:${zone.radius * 2}px;"
          title="${zone.id}"
        ></div>
        ${zoneMarkup}
      `;
    })
    .join("");
}

function getStoryEntityZoneMarkup(layout, entities) {
  const zones = layout?.entityZones || [];
  if (!zones.length) return "";

  const interactedSet = new Set(storyCtx.session.interactedEntities || []);

  return zones
    .map((zone) => {
      const zoneEntities = entities.filter((entity) => entity.zoneId === zone.id);
      const offsets = getStoryZoneOffsets(zoneEntities.length, 24);

      const zoneMarkup = zoneEntities
        .map((entity, entityIndex) => {
          const interacted = interactedSet.has(entity.entityId);
          const { dx, dy } = offsets[entityIndex] || { dx: 0, dy: 0 };

          return `
            <button
  type="button"
  class="story-layout-token entity-token clickable symbol-token ${interacted ? "resolved" : ""}"
  data-token-key="entity:${entity.entityId}"
  data-entity="${entity.entityId}"
              style="left:calc(${zone.x}% + ${dx}px); top:calc(${zone.y}% - 14px + ${dy}px);"
              title="${entity.entityType}"
              aria-label="${entity.entityType}"
              ${interacted ? "disabled" : ""}
            >
              X${entityIndex + 1}
            </button>
          `;
        })
        .join("");

      return `
        <div
          class="story-layout-zone entity-zone ${
            zoneEntities.length && zoneEntities.every((e) => interactedSet.has(e.entityId))
              ? "resolved"
              : ""
          }"
          style="left:${zone.x}%; top:${zone.y}%; width:${zone.radius * 2}px; height:${zone.radius * 2}px;"
          title="${zone.id}"
        ></div>
        ${zoneMarkup}
      `;
    })
    .join("");
}

function getStoryLandmarkMarkup(landmarks) {
  if (!landmarks?.length) return "";

  return landmarks
    .map((landmark, index) => {
      const sizeClass =
        landmark.size === "lg" ? "lg" : landmark.size === "sm" ? "sm" : "md";

      return `
        <div
  class="story-layout-landmark ${sizeClass} landmark-${landmark.type} tone-${landmark.tone || "neutral"}"
  data-token-key="landmark:${landmark.landmarkId}"
  style="left:${landmark.x}%; top:${landmark.y}%;"
          title="${landmark.label}"
          aria-label="${landmark.label}"
        >
          <span>L${index + 1}</span>
        </div>
      `;
    })
    .join("");
}

function getStoryLayoutMapMarkup(layout, exits, nutrients, entities, landmarks, proofState) {
  if (!layout) {
    return `<div class="story-layout-empty">No chamber layout data available.</div>`;
  }

  return `
      <div class="story-layout-map ${getStoryLayoutToneClass(layout.layoutType)} ${getStoryMapStateClass(proofState)}">
      <div class="story-layout-grid"></div>
      <div class="story-layout-silhouette silhouette-${layout.layoutType}"></div>

      ${getStoryLandmarkMarkup(landmarks)}

      <div
  class="story-layout-token player-token symbol-token"
  data-token-key="player"
  style="left:calc(${layout.entryAnchor.x}% + 18px); top:calc(${layout.entryAnchor.y}% + 18px);"
  title="Player Entry"
  aria-label="Player Entry"
>
  P
</div>

      ${getStoryExitAnchorMarkup(layout, exits)}
      ${getStoryNutrientZoneMarkup(layout, nutrients)}
      ${getStoryEntityZoneMarkup(layout, entities)}

      <div
        class="story-layout-focus"
        style="left:${layout.cameraFocus.x}%; top:${layout.cameraFocus.y}%;"
        title="Camera Focus"
      ></div>
    </div>
  `;
}

function getStoryMapLegendMarkup() {
  return `
    <div class="story-map-legend">
      <div class="story-map-legend-item">
        <span class="story-map-legend-swatch player"></span>
        <span>Player</span>
      </div>
      <div class="story-map-legend-item">
        <span class="story-map-legend-swatch exit"></span>
        <span>Exit</span>
      </div>
      <div class="story-map-legend-item">
        <span class="story-map-legend-swatch nutrient"></span>
        <span>Nutrient</span>
      </div>
      <div class="story-map-legend-item">
        <span class="story-map-legend-swatch entity"></span>
        <span>Entity</span>
      </div>
      <div class="story-map-legend-item">
        <span class="story-map-legend-swatch landmark"></span>
        <span>Landmark</span>
      </div>
      <div class="story-map-legend-item">
        <span class="story-map-legend-swatch resolved"></span>
        <span>Resolved</span>
      </div>
    </div>
  `;
}

function getStoryChamberProofState(chamber, session, nutrients, entities) {
  if (!chamber) return "untouched";

  const completed = new Set(session.completedObjectives || []);
  const collected = new Set(session.collectedNutrients || []);
  const interacted = new Set(session.interactedEntities || []);

  const objectiveMap = {
    "CH-A1-001": "OBJ-SW-001",
    "CH-A1-002": "OBJ-GT-001",
    "CH-A1-003": "OBJ-HUB-001",
    "CH-A1-004": "OBJ-BRANCH-001",
    "CH-A1-005": "OBJ-FIELD-001",
    "CH-A1-006": "OBJ-GATE-001",
    "CH-A1-007": "OBJ-BREAK-001",
    "CH-A1-008": "OBJ-BASIN-001",
    "CH-A1-009": "OBJ-BRIDGE-001",
    "CH-A1-010": "OBJ-TUNING-001",
    "CH-A1-011": "OBJ-LOOM-001",
    "CH-A1-012": "OBJ-CONFLUENCE-001",
  };

  const objectiveId = objectiveMap[chamber.chamberId];
  if (objectiveId && completed.has(objectiveId)) {
    return "proven";
  }

  const nutrientProgress = (nutrients || []).some((n) => collected.has(n.nutrientId));
  const entityProgress = (entities || []).some((e) => interacted.has(e.entityId));

  if (nutrientProgress || entityProgress) {
    return "partial";
  }

  return "untouched";
}

function getStoryMapStateClass(proofState) {
  switch (proofState) {
    case "proven":
      return "story-map-proven";
    case "partial":
      return "story-map-partial";
    default:
      return "story-map-untouched";
  }
}

function getStoryProgressStateLabel(proofState) {
  switch (proofState) {
    case "proven":
      return "Objective proven";
    case "partial":
      return "In progress";
    default:
      return "Untouched";
  }
}

function getStoryProofBadgeLabel(proofState) {
  switch (proofState) {
    case "proven":
      return "Proven";
    case "partial":
      return "In Progress";
    default:
      return "Untouched";
  }
}

function getDefaultStoryTokenDetail(chamber, layout) {
  return {
    label: chamber?.chamberName || "Unknown Chamber",
    type: "Chamber",
    read: `Layout: ${layout?.layoutType || "unknown"} · Size: ${layout?.sizeClass || "unknown"}`,
  };
}

function getStoryTokenDetailMap(chamber, exits, nutrients, entities, landmarks, layout) {
  const map = {};

  map.player = {
    label: chamber?.chamberName || "Player Entry",
    type: "Player",
    read: "Current chamber entry anchor.",
  };

  exits.forEach((exit) => {
    map[`exit:${exit.exitId}`] = {
      label: exit.exitId,
      type: "Exit",
      read: `Leads to ${exit.toChamberId}.`,
    };
  });

  nutrients.forEach((nutrient) => {
    map[`nutrient:${nutrient.nutrientId}`] = {
      label: nutrient.nutrientType,
      type: "Nutrient",
      read: nutrient.read || nutrient.family || "No nutrient read.",
    };
  });

  entities.forEach((entity) => {
    map[`entity:${entity.entityId}`] = {
      label: entity.entityType,
      type: "Entity",
      read: entity.read || entity.role || "No entity read.",
    };
  });

  landmarks.forEach((landmark) => {
    map[`landmark:${landmark.landmarkId}`] = {
      label: landmark.label,
      type: "Landmark",
      read: `${landmark.type} · ${landmark.tone || "neutral"} tone`,
    };
  });

  map.default = getDefaultStoryTokenDetail(chamber, layout);
  return map;
}

function getStoryTraversalTerrainType(traversal, x, y) {
  const terrain = (traversal.terrainCells || []).find((cell) => cell.x === x && cell.y === y);
  return terrain?.type || "plain";
}

function isStoryTraversalGateCell(chamberId, x, y) {
  return storyCtx.traversalManager.isGateCell(chamberId, x, y);
}

function getStoryTraversalCellData(traversal, x, y, session, chamberId) {
  const player = storyCtx.traversalManager.getPlayerCell(session, chamberId);
  const exit = traversal.exitCells.find((cell) => cell.x === x && cell.y === y) || null;
  const nutrient = traversal.nutrientCells.find((cell) => cell.x === x && cell.y === y) || null;
  const entity = traversal.entityCells.find((cell) => cell.x === x && cell.y === y) || null;
  const landmark = traversal.landmarkCells.find((cell) => cell.x === x && cell.y === y) || null;

  const exitReady = exit
    ? storyCtx.traversalManager.canUseExit(session, chamberId, exit.exitId)
    : false;

  return {
    isPlayer: !!(player && player.x === x && player.y === y),
    exit,
    exitReady,
    nutrient,
    entity,
    landmark,
  };
}

function getStoryTraversalCellGlyph(traversal, x, y, session, chamberId) {
  const data = getStoryTraversalCellData(traversal, x, y, session, chamberId);

  if (data.isPlayer) {
    return `<span class="story-traversal-glyph glyph-player">P</span>`;
  }

  const glyphs = [];

  if (data.exit) {
    glyphs.push(
      `<span class="story-traversal-glyph glyph-exit ${data.exitReady ? "ready" : "locked"}">${
        data.exitReady ? "E" : "⛔"
      }</span>`
    );
  }

  if (data.nutrient) glyphs.push(`<span class="story-traversal-glyph glyph-nutrient">N</span>`);
  if (data.entity) glyphs.push(`<span class="story-traversal-glyph glyph-entity">X</span>`);
  if (data.landmark) glyphs.push(`<span class="story-traversal-glyph glyph-landmark">L</span>`);

  return glyphs.length
    ? `<span class="story-traversal-glyph-stack">${glyphs.join("")}</span>`
    : "";
}

function getStoryTraversalCellClass(chamberId, traversal, x, y, session) {
  const blocked = storyCtx.traversalManager.isBlocked(chamberId, x, y, session);
  const cellData = getStoryTraversalCellData(traversal, x, y, session, chamberId);
  const isPlayer = cellData.isPlayer;
  const isExit = !!cellData.exit;
  const isExitReady = !!cellData.exit && !!cellData.exitReady;
  const isExitLocked = !!cellData.exit && !cellData.exitReady;
  const isNutrient = !!cellData.nutrient;
  const isEntity = !!cellData.entity;
  const isLandmark = !!cellData.landmark;
  const isGate = isStoryTraversalGateCell(chamberId, x, y);
  const gateUnlocked = storyCtx.traversalManager.isGateUnlocked(session, chamberId);
  const terrainType = getStoryTraversalTerrainType(traversal, x, y);

  return [
    "story-traversal-cell",
    blocked ? "blocked" : "walkable",
    `terrain-${terrainType}`,
    isPlayer ? "player" : "",
    isExit ? "exit" : "",
    isExitReady ? "exit-ready" : "",
    isExitLocked ? "exit-locked" : "",
    isNutrient ? "nutrient" : "",
    isEntity ? "entity" : "",
    isLandmark ? "landmark" : "",
    isGate ? "gate-cell" : "",
    isGate && gateUnlocked ? "gate-open" : "",
    isGate && !gateUnlocked ? "gate-locked" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function isStoryTraversalCellBlocked(chamberId, x, y) {
  return storyCtx.traversalManager.isBlocked(chamberId, x, y, storyCtx.session);
}

function getStoryTraversalStepTarget(session, chamberId, targetX, targetY) {
  const player = storyCtx.traversalManager.getPlayerCell(session, chamberId);
  if (!player) return null;

  const dx = targetX - player.x;
  const dy = targetY - player.y;

  const isAdjacent = Math.abs(dx) + Math.abs(dy) === 1;
  if (!isAdjacent) return null;

  return { dx, dy };
}

function getStoryTraversalCellAction(session, chamberId, x, y) {
  const traversal = storyCtx.traversalManager.getTraversal(chamberId);
  if (!traversal) return null;

  const exit = traversal.exitCells.find((cell) => cell.x === x && cell.y === y) || null;
  const nutrient =
    traversal.nutrientCells.find((cell) => cell.x === x && cell.y === y) || null;
  const entity =
    traversal.entityCells.find((cell) => cell.x === x && cell.y === y) || null;

  return { exit, nutrient, entity };
}

function handleStoryTraversalMove(dx, dy) {
  if (!storyCtx?.traversalManager) return;

  const result = storyCtx.traversalManager.movePlayer(
    storyCtx.session,
    storyCtx.session.chamberId,
    dx,
    dy
  );

  if (result?.moved) {
    const player = result.playerCell;
    const movementText = result.response?.message || "Moved through chamber space.";
    const effectText = result.effect?.message || "";

    storyCtx.session.lastMessage = [
      player ? `Moved to cell ${player.x}, ${player.y}.` : "Moved inside chamber traversal grid.",
      movementText,
      effectText,
    ]
      .filter(Boolean)
      .join(" ");

    if (
      storyCtx.session.chamberId === "CH-A1-006" &&
      storyCtx.traversalManager.getChamberFlag(storyCtx.session, "CH-A1-006", "gate_released")
    ) {
      storyCtx.session.lastMessage += " The pressure band has released.";
    }

    if (
      storyCtx.session.chamberId === "CH-A1-009" &&
      storyCtx.traversalManager.getChamberFlag(storyCtx.session, "CH-A1-009", "crossed_bridge")
    ) {
      storyCtx.session.lastMessage += " The bridge now reads as a committed crossing.";
    }

    if (
      storyCtx.session.chamberId === "CH-A1-010" &&
      storyCtx.traversalManager.getChamberFlag(storyCtx.session, "CH-A1-010", "felt_resonance")
    ) {
      storyCtx.session.lastMessage += " Resonance is building through the span.";
    }
  } else if (result?.reason === "locked_gate") {
    storyCtx.session.lastMessage =
      "Blocked path: the forward route is still sealed by chamber pressure.";
  } else {
    storyCtx.session.lastMessage =
      "Blocked path: chamber wall, gate, or authored boundary is preventing passage.";
  }

  preserveStoryScroll(renderStory);
}


function handleStoryTraversalUseCurrentCell(exits) {
  if (!storyCtx?.traversalManager) return;

  const chamberId = storyCtx.session.chamberId;
  const player = storyCtx.traversalManager.getPlayerCell(storyCtx.session, chamberId);
  if (!player) return;

  const cellAction = getStoryTraversalCellAction(
    storyCtx.session,
    chamberId,
    player.x,
    player.y
  );

  if (cellAction?.nutrient) {
    collectStoryNutrient(cellAction.nutrient.nutrientId);
    preserveStoryScroll(renderStory);
    return;
  }

  if (cellAction?.entity) {
    interactStoryEntity(cellAction.entity.entityId);
    preserveStoryScroll(renderStory);
    return;
  }

  if (cellAction?.exit) {
    const exit = exits.find((e) => e.exitId === cellAction.exit.exitId);
    if (!exit) return;

    if (!storyCtx.traversalManager.canUseExit(storyCtx.session, chamberId, exit.exitId)) {
      storyCtx.session.lastMessage =
        storyCtx.traversalManager.getExitBlockReason(
          storyCtx.session,
          chamberId,
          exit.exitId
        ) || "That exit is not ready yet.";
      preserveStoryScroll(renderStory);
      return;
    }

    transitionStoryChamber(exit.toChamberId);
    storyCtx.traversalManager.ensureTraversalState(
      storyCtx.session,
      storyCtx.session.chamberId
    );
    preserveStoryScroll(renderStory);
    return;
  }

  storyCtx.session.lastMessage = `Nothing usable on cell ${player.x}, ${player.y}.`;
  preserveStoryScroll(renderStory);
}

function handleStoryPulse() {
  const result = triggerStoryPulse();
  if (!result) return;
  preserveStoryScroll(renderStory);
}

function bindStoryKeyboardControls(exits) {
  window.onkeydown = (event) => {
    if (!storyCtx) return;

    const tag = document.activeElement?.tagName;
    const isTyping =
      tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
    if (isTyping) return;

    const key = event.key.toLowerCase();

    if (key === "w") {
      event.preventDefault();
      handleStoryTraversalMove(0, -1);
      return;
    }

    if (key === "a") {
      event.preventDefault();
      handleStoryTraversalMove(-1, 0);
      return;
    }

    if (key === "s") {
      event.preventDefault();
      handleStoryTraversalMove(0, 1);
      return;
    }

    if (key === "d") {
      event.preventDefault();
      handleStoryTraversalMove(1, 0);
      return;
    }

    if (key === "q") {
  event.preventDefault();
  handleStoryPulse();
  return;
}

    if (event.code === "Space") {
      event.preventDefault();
      handleStoryTraversalUseCurrentCell(exits);
    }
  };
}

function getStoryTraversalGridMarkup(chamberId, session) {
  const traversal = storyCtx.traversalManager.getTraversal(chamberId);
  if (!traversal) {
    return `<div class="story-traversal-empty">No traversal grid for this chamber yet.</div>`;
  }

  const player = storyCtx.traversalManager.getPlayerCell(session, chamberId);
  const cells = [];

  for (let y = 0; y < traversal.gridHeight; y += 1) {
    for (let x = 0; x < traversal.gridWidth; x += 1) {
      const blocked = isStoryTraversalCellBlocked(chamberId, x, y);
      const isAdjacent =
        player && Math.abs(player.x - x) + Math.abs(player.y - y) === 1;

      cells.push(`
        <button
          type="button"
          class="${getStoryTraversalCellClass(chamberId, traversal, x, y, session)} ${!blocked && isAdjacent ? "adjacent" : ""}"
          data-cell-x="${x}"
          data-cell-y="${y}"
          ${blocked ? "disabled" : ""}
          title="(${x}, ${y})"
        >
          ${getStoryTraversalCellGlyph(traversal, x, y, session, chamberId)}
        </button>
      `);
    }
  }

  return `
    <div
      class="story-traversal-grid"
      style="grid-template-columns: repeat(${traversal.gridWidth}, 1fr);"
    >
      ${cells.join("")}
    </div>
  `;
}


function getStoryTraversalStatus(chamberId, session) {
  const traversal = storyCtx.traversalManager.getTraversal(chamberId);
  if (!traversal) {
    return "Traversal not yet authored for this chamber.";
  }

  const playerCell = storyCtx.traversalManager.getPlayerCell(session, chamberId);
  const exitCell = storyCtx.traversalManager.getExitAtPlayer(session, chamberId);
  const nutrientCell = storyCtx.traversalManager.getNutrientAtPlayer(session, chamberId);
  const entityCell = storyCtx.traversalManager.getEntityAtPlayer(session, chamberId);
  const gateUnlocked = storyCtx.traversalManager.isGateUnlocked(session, chamberId);

  const exitSummary = (traversal.exitCells || [])
    .map((cell) => {
      const ready = storyCtx.traversalManager.canUseExit(session, chamberId, cell.exitId);
      return `${cell.exitId}: ${ready ? "ready" : "locked"}`;
    })
    .join(" · ");

  return [
    `Grid: ${traversal.gridWidth} × ${traversal.gridHeight}`,
    `Player cell: ${playerCell ? `${playerCell.x}, ${playerCell.y}` : "n/a"}`,
    `Gate state: ${gateUnlocked ? "open" : "locked"}`,
    `Exit readiness: ${exitSummary || "none"}`,
    `Last pulse: ${session.lastPulse ? `${session.lastPulse.origin.x}, ${session.lastPulse.origin.y}` : "none"}`,
    exitCell ? `Standing on exit: ${exitCell.exitId}` : "Standing on exit: no",
    nutrientCell ? `Standing on nutrient: ${nutrientCell.nutrientId}` : "Standing on nutrient: no",
    entityCell ? `Standing on entity: ${entityCell.entityId}` : "Standing on entity: no",
  ].join("<br/>");
}

function getStoryTraversalChamberStateRead(chamberId, session) {
  if (!storyCtx?.traversalManager?.hasTraversal(chamberId)) {
    return "No traversal state available.";
  }

  const flags =
    storyCtx.traversalManager.getChamberState(session, chamberId)?.chamberFlags || {};

  if (chamberId === "CH-A1-001") {
    return `Origin traversed: ${Number(flags.origin_unique_cells || 0)} · Nourishment ${
      session.collectedNutrients?.includes("NUT_SW_001") ||
      session.collectedNutrients?.includes("NUT_SW_002")
        ? "proven"
        : "not proven"
    }`;
  }

  if (chamberId === "CH-A1-002") {
    return `Pressure: ${Number(flags.threshold_pressure_cells || 0)} · Seam: ${
      flags.crossed_threshold_seam ? "crossed" : "not crossed"
    }`;
  }

  if (chamberId === "CH-A1-003") {
    return `Center: ${flags.entered_hub_center ? "entered" : "not entered"} · Hub: ${
      session.interactedEntities?.includes("HUB_ENTITY_001") ? "activated" : "inactive"
    }`;
  }

  if (chamberId === "CH-A1-004") {
    return `Branch choice: ${flags.branch_choice || "none"} · Left: ${
      flags.read_branch_left ? "read" : "unread"
    } · Right: ${flags.read_branch_right ? "read" : "unread"}`;
  }

  if (chamberId === "CH-A1-005") {
    return `Field spread: ${Number(flags.field_steps || 0)} · Unique field cells: ${Number(
      flags.field_unique_cells || 0
    )}`;
  }

  if (chamberId === "CH-A1-006") {
    return `Gate: ${flags.gate_released ? "released" : "locked"} · Pressure: ${
      flags.felt_pressure ? "felt" : "not felt"
    }`;
  }

  if (chamberId === "CH-A1-007") {
    return `Rupture: ${flags.felt_rupture ? "confirmed" : "not confirmed"}`;
  }

  if (chamberId === "CH-A1-008") {
    return `Mirror basin: ${flags.felt_mirror ? "confirmed" : "not confirmed"}`;
  }

  if (chamberId === "CH-A1-009") {
    return `Bridge steps: ${Number(flags.bridge_steps || 0)} · Crossing: ${
      flags.crossed_bridge ? "confirmed" : "not confirmed"
    }`;
  }

  if (chamberId === "CH-A1-010") {
    return `Resonance: ${flags.felt_resonance ? "active" : "inactive"}`;
  }

  if (chamberId === "CH-A1-011") {
    return `Left strand: ${flags.read_branch_left ? "read" : "unread"} · Right strand: ${
      flags.read_branch_right ? "read" : "unread"
    }`;
  }

  if (chamberId === "CH-A1-012") {
    return `Field ${Number(flags.confluence_field_cells || 0)} · Mirror ${Number(
      flags.confluence_mirror_cells || 0
    )} · Resonance ${Number(flags.confluence_resonance_cells || 0)}`;
  }

  return "Traversal state active.";
}

function getStoryTraversalEventPulse(chamberId, session) {
  const flags =
    storyCtx?.traversalManager?.getChamberState(session, chamberId)?.chamberFlags || {};

  if (chamberId === "CH-A1-006" && flags.gate_released) {
    return "Gate band released.";
  }

  if (chamberId === "CH-A1-009" && flags.crossed_bridge) {
    return "Bridge crossing confirmed.";
  }

  if (chamberId === "CH-A1-010" && flags.felt_resonance) {
    return flags.felt_pulse_gate || flags.felt_pulse_entity || flags.felt_pulse_nutrient
      ? "Resonance active. Pulse is reading through the span."
      : "Resonance active in span.";
  }

  if (chamberId === "CH-A1-012") {
    const languageCount = [
      Number(flags.confluence_field_cells || 0) > 0,
      Number(flags.confluence_mirror_cells || 0) > 0,
      Number(flags.confluence_resonance_cells || 0) > 0,
    ].filter(Boolean).length;

    if (languageCount >= 2) {
      return "Chamber languages converging.";
    }
  }

  if (flags.felt_pulse_gate || flags.felt_pulse_entity || flags.felt_pulse_nutrient) {
    return "Pulse response registered in chamber.";
  }

  return "No major chamber shift yet.";
}



function getStoryTraversalRead(chamberId, session) {
  const traversal = storyCtx.traversalManager.getTraversal(chamberId);
  if (!traversal) return "No traversal read available.";

  return storyCtx.traversalManager.getTraversalRead(session, chamberId);
}

function getStoryChamberAudit(chamberId, session) {
  if (!storyCtx?.traversalManager?.hasTraversal(chamberId)) {
    return {
      title: "No Chamber Audit",
      ready: false,
      lines: ["This chamber does not yet have authored traversal audit data."],
    };
  }

  return storyCtx.traversalManager.getChamberAudit(session, chamberId);
}

function canUseStoryExit(chamberId, exitId) {
  if (!storyCtx?.traversalManager?.hasTraversal(chamberId)) return true;
  return storyCtx.traversalManager.canUseExit(storyCtx.session, chamberId, exitId);
}

function getStoryExitBlockReason(chamberId, exitId) {
  if (!storyCtx?.traversalManager?.hasTraversal(chamberId)) return null;
  return storyCtx.traversalManager.getExitBlockReason(
    storyCtx.session,
    chamberId,
    exitId
  );
}

function getStoryTraversalInlineSection(chamberId, session, standingExit, standingNutrient, standingEntity) {
  const traversal = storyCtx.traversalManager.getTraversal(chamberId);
  const compactRead = getStoryTraversalChamberStateRead(chamberId, session);
  const chamberEvent = getStoryTraversalEventPulse(chamberId, session);
  const status = getStoryTraversalStatus(chamberId, session);
  const lastEvent = storyCtx.session.lastMessage || "No recent chamber event.";

  return `
    <div class="story-inline-traversal">
      <div class="story-map-card-head">
        <strong>Traversal</strong>
        <span class="story-proof-badge ${traversal ? "partial" : "untouched"}">
          ${traversal ? "Grid Active" : "Not Authored"}
        </span>
      </div>

      <div class="small" style="margin-bottom:8px;">
        ${traversal?.read || "This chamber does not yet have authored internal traversal."}
      </div>

      ${getStoryTraversalGridMarkup(chamberId, session)}

      <div class="story-traversal-controls">
        <button data-move="up" ${traversal ? "" : "disabled"}>↑</button>
        <div class="story-traversal-row">
          <button data-move="left" ${traversal ? "" : "disabled"}>←</button>
          <button data-move="down" ${traversal ? "" : "disabled"}>↓</button>
          <button data-move="right" ${traversal ? "" : "disabled"}>→</button>
        </div>
      </div>

      <div class="story-token-detail-box">
        <strong>State</strong>
        <div class="small">${compactRead}</div>
      </div>

      <div class="story-token-detail-box">
        <strong>Last Event</strong>
        <div class="small">${lastEvent}</div>
      </div>

      <div class="story-token-detail-box">
        <strong>Chamber Event</strong>
        <div class="small">${chamberEvent}</div>
      </div>

      <details class="story-debug-details">
        <summary>Debug</summary>
        <div class="story-token-detail-box" style="margin-top:10px;">
          <strong>Traversal Status</strong>
          <div class="small">${status}</div>
        </div>

        <div class="story-map-legend">
          <div class="story-map-legend-item"><span class="story-map-legend-swatch player"></span><span>P Player</span></div>
          <div class="story-map-legend-item"><span class="story-map-legend-swatch exit"></span><span>E Ready Exit</span></div>
          <div class="story-map-legend-item"><span class="story-map-legend-swatch nutrient"></span><span>N Nutrient</span></div>
          <div class="story-map-legend-item"><span class="story-map-legend-swatch entity"></span><span>X Entity</span></div>
          <div class="story-map-legend-item"><span class="story-map-legend-swatch landmark"></span><span>L Landmark</span></div>
        </div>
      </details>

      <div class="story-action-row" style="margin-top:10px;">
  <button data-traversal-pulse>Pulse</button>
  <button data-traversal-collect ${standingNutrient ? "" : "disabled"}>
    Collect
  </button>
  <button data-traversal-interact ${standingEntity ? "" : "disabled"}>
    Interact
  </button>
  <button data-traversal-exit ${standingExit ? "" : "disabled"}>
    Exit
  </button>
</div>

    </div>
  `;
}

function getStoryMapToggleLabel(showSymbolicMap, hasTraversal) {
  if (!hasTraversal) return "Overview Map";
  return showSymbolicMap ? "Hide Overview Map" : "Show Overview Map";
}

function renderStory() {
  syncStoryObjectives();

  const cards = storyCtx.stageManager.getCards();
  const orderedCards = getOrderedStoryCards(cards);
  const chamber = storyCtx.stageManager.getChamber(storyCtx.session.chamberId);
  const exits = storyCtx.exitSystem.getExits(storyCtx.session.chamberId);
  const nutrients = storyCtx.stageManager.getNutrients(storyCtx.session.chamberId);
  const entities = storyCtx.stageManager.getEntities(storyCtx.session.chamberId);
  const objectives = storyCtx.objectiveSystem.getObjectives(storyCtx.session.chamberId);
const completedSet = new Set(storyCtx.session.completedObjectives);
const layout = storyCtx.stageManager.getLayout(storyCtx.session.chamberId);
const landmarks = storyCtx.stageManager.getLandmarks(storyCtx.session.chamberId);

const traversal = storyCtx.traversalManager.getTraversal(storyCtx.session.chamberId);

storyCtx.ui ??= {};
if (typeof storyCtx.ui.showSymbolicMap !== "boolean") {
  storyCtx.ui.showSymbolicMap = false;
}

const hasTraversal = !!traversal;
const showSymbolicMap = hasTraversal ? storyCtx.ui.showSymbolicMap : true;

const symbolicToggleBtn = document.getElementById("story-toggle-symbolic-map");

if (symbolicToggleBtn) {
  symbolicToggleBtn.onclick = () => {
    storyCtx.ui.showSymbolicMap = !storyCtx.ui.showSymbolicMap;
    preserveStoryScroll(renderStory);
  };
}


const playerCell = storyCtx.traversalManager.getPlayerCell(
  storyCtx.session,
  storyCtx.session.chamberId
);
const standingExit = storyCtx.traversalManager.getExitAtPlayer(
  storyCtx.session,
  storyCtx.session.chamberId
);
const standingNutrient = storyCtx.traversalManager.getNutrientAtPlayer(
  storyCtx.session,
  storyCtx.session.chamberId
);
const standingEntity = storyCtx.traversalManager.getEntityAtPlayer(
  storyCtx.session,
  storyCtx.session.chamberId
);

const chamberAudit = getStoryChamberAudit(
  storyCtx.session.chamberId,
  storyCtx.session
);

const proofState = getStoryChamberProofState(
  chamber,
  storyCtx.session,
  nutrients,
  entities
);

const tokenDetailMap = getStoryTokenDetailMap(
  chamber,
  exits,
  nutrients,
  entities,
  landmarks,
  layout
);
const defaultTokenDetail = tokenDetailMap.default;

const sharedMaterials = storyCtx.stageManager.getSharedMaterialsForChamber(
  storyCtx.session.chamberId
);
  const sharedNutrients = getStorySharedNutrients(nutrients);
  const sharedEntities = getStorySharedEntities(entities);

  const progress = chamberProgress(cards);
  const lock = getStoryLockChecks(cards);
  const slice01Lock = getStorySlice01LockChecks();
  const slice02Lock = getStorySlice02LockChecks();
  const slice03Lock = getStorySlice03LockChecks();
  const slice04Lock = getStorySlice04LockChecks();
  const sliceSummary = getStorySliceSummary(storyCtx.session);
  const slice02ProofSummary = getStorySlice02ProofSummary(storyCtx.session);
  const slice03ProofSummary = getStorySlice03ProofSummary(storyCtx.session);
  const slice04ProofSummary = getStorySlice04ProofSummary(storyCtx.session);
  const chamberAudits = orderedCards.map((card) =>
  getStoryChamberAudit(card.chamberId, storyCtx.session)
);
const readyAuditCount = chamberAudits.filter((audit) => audit.ready).length;
const validIntegrityCount = chamberAudits.filter((audit) => audit.integrityValid).length;

  app.innerHTML = `
    <section class="shell story-shell compact-story">
      <section class="panel stack story-left-compact">
        <div>
          <h2>Story Slice</h2>
          <div class="subtle">Current authored proof path.</div>
        </div>

        <div class="row">
          <button id="back-menu">Back to Menu</button>
          <button id="new-story-run" class="warn">New Story Run</button>
        </div>

        <div class="row">
          <button data-camera="first_person" class="${storyCtx.cameraSystem.mode === "first_person" ? "active-control" : ""}">First</button>
          <button data-camera="third_person" class="${storyCtx.cameraSystem.mode === "third_person" ? "active-control" : ""}">Third</button>
        </div>

        <div class="stack">
          <h3>Chamber Select</h3>
          <div class="list-item">
            <strong>Load Chamber</strong>
            <div class="small">Choose a chamber from the current authored path.</div>
            <div class="story-summary-block" style="margin-top:8px;">
              <select id="story-chamber-select" class="story-select">
                ${orderedCards
                  .map(
                    (card) => `
                      <option value="${card.chamberId}" ${
                        card.chamberId === storyCtx.session.chamberId ? "selected" : ""
                      }>
                        ${card.chamberId} · ${card.chamberName}
                      </option>
                    `
                  )
                  .join("")}
              </select>
              <button id="story-load-selected-chamber">Load Chamber</button>
            </div>
          </div>
        </div>
      </section>

      <section class="main-stage story-center-scroll">
        <div class="stage-grid"></div>

        <div class="stage-header">
          <div class="badge">Story · ${chamber?.chamberName || "Unknown"}</div>
          <div class="badge">Camera: ${storyCtx.cameraSystem.mode}</div>
        </div>

        <div class="stage-center">
          <h1 class="stage-title">${chamber?.chamberName || "No Chamber Loaded"}</h1>
          <div class="stage-copy">${chamber?.description || "No description."}</div>

        <div class="progress-strip compact-progress">
  ${progress
    .map(
      (c) => `
        <div class="progress-pill ${c.proofState} ${getStoryProgressPillClass(c.chamberId)}">
          <strong>${c.chamberName}</strong>
          <div class="small">${getStoryProgressStateLabel(c.proofState)}</div>
        </div>
      `
    )
    .join("")}
</div>
  

          <div class="story-summary-block">
  <div class="list-item ${getStoryToneClass(chamber)}">
    <strong>${chamber?.chamberName || "Unknown Chamber"}</strong>
    <div class="small">
      ${chamber?.description || "No description."}<br/><br/>
      Tone: ${chamber?.visualTone || "n/a"}<br/>
      Role: ${chamber?.role || "n/a"}<br/>
      Proof: ${getStoryCompactProofLine(chamber, storyCtx.session)} · State: ${proofState}
    </div>
  </div>

        <div class="card story-map-merged-card">
  <div class="story-map-card-head">
    <strong>${hasTraversal ? "Chamber Interior" : "Chamber Map"}</strong>
    <span class="story-proof-badge ${proofState}">${getStoryProofBadgeLabel(proofState)}</span>
  </div>

  <div class="small" style="margin-bottom:8px;">
    Layout: ${layout?.layoutType || "unknown"} · Size: ${layout?.sizeClass || "unknown"} · Focus: ${
      layout?.cameraFocus ? `${layout.cameraFocus.x}, ${layout.cameraFocus.y}` : "n/a"
    }
  </div>

  ${
    hasTraversal
      ? `
        <div class="story-action-row" style="margin-bottom:10px;">
          <button id="story-toggle-symbolic-map">
            ${getStoryMapToggleLabel(showSymbolicMap, hasTraversal)}
          </button>
        </div>
      `
      : ""
  }

  ${
    showSymbolicMap
      ? `
        ${getStoryLayoutMapMarkup(layout, exits, nutrients, entities, landmarks, proofState)}
        ${getStoryMapLegendMarkup()}
        <div id="story-token-detail" class="story-token-detail-box">
          <strong>${defaultTokenDetail.label}</strong>
          <div class="small">
            Type: ${defaultTokenDetail.type}<br/>
            ${defaultTokenDetail.read}
          </div>
        </div>
      `
      : `
        <div class="story-layout-empty">
          Overview map hidden while traversal layer is primary.
        </div>
      `
  }

  ${getStoryTraversalInlineSection(
    storyCtx.session.chamberId,
    storyCtx.session,
    standingExit,
    standingNutrient,
    standingEntity
  )}
</div>



            <div class="story-compact-grid">
              <div class="card">
                <strong>Read + Condition</strong>
                <div class="small">
                  ${getStoryChamberSpecificRead(chamber, storyCtx.session)}<br/><br/>
                  ${chamber?.chamberTestCondition || "n/a"}
                </div>
              </div>

              <div class="card">
                <strong>Action + Recommendation</strong>
                <div class="small">
                  Next action: ${chamber?.nextActionHint || "n/a"}<br/><br/>
                  ${storyRecommendation(chamber, exits)}
                </div>
              </div>

              <div class="card">
                <strong>Path + Continuity</strong>
                <div class="small">
                  ${storyPathRead(chamber, exits)}<br/><br/>
                  ${getStoryContinuityRead(chamber, exits, storyCtx.session)}
                </div>
              </div>

              

              <div class="card">
                <strong>Shared Layer</strong>
                <div class="small">
                  <strong>Materials</strong><br/>
                  ${sharedMaterials.length ? getStorySharedMaterialRead(chamber) : "None"}<br/><br/>
                  <strong>Nutrients</strong><br/>
                  ${sharedNutrients.length ? getStorySharedNutrientRead(nutrients) : "None"}<br/><br/>
                  <strong>Entities</strong><br/>
                  ${sharedEntities.length ? getStorySharedEntityRead(entities) : "None"}
                </div>
              </div>
            </div>

            <div class="card">
  <strong>Exits</strong>
  <div class="small" style="margin-bottom:8px;">Available authored routes from this chamber.</div>
  ${getStoryCompactExitPills(exits)}
  <div class="story-action-row" style="margin-top:10px;">
    ${
  exits.length
    ? exits
        .map((e) => {
          const enabled = canUseStoryExit(storyCtx.session.chamberId, e.exitId);
          const reason = enabled ? "" : getStoryExitBlockReason(storyCtx.session.chamberId, e.exitId) || "";
          return `
            <button
              data-exit="${e.exitId}"
              data-next="${e.toChamberId}"
              ${enabled ? "" : "disabled"}
              title="${reason}"
            >
              ${e.exitId}
            </button>
          `;
        })
        .join("")
    : `<div class="small">No exits.</div>`
}
  </div>
</div>

          <div class="card-grid">
            <div class="card">
              <strong>Nutrients</strong>
              <div class="small">
                ${nutrients.length ? "Collect at least one authored nutrient in this chamber." : "No nutrients in this chamber."}
              </div>
              <div class="list">
                ${
                  nutrients.length
                    ? nutrients
                        .map((n) => {
                          const collected = storyCtx.session.collectedNutrients.includes(n.nutrientId);
                          return `
                            <div class="list-item">
                              <strong>${n.nutrientType}</strong>
                              <div class="small">
                                Local: ${n.nutrientId}<br/>
                                Shared: ${n.sharedBinding?.nutrientId || "None"}${
                                  n.sharedBinding ? ` · ${n.sharedBinding.nutrientName}` : ""
                                }<br/>
                                Family: ${n.family}<br/>
                                ${n.read || ""}
                              </div>
                              <button data-nutrient="${n.nutrientId}" ${collected ? "disabled" : ""}>
                                ${collected ? "Collected" : "Collect"}
                              </button>
                            </div>
                          `;
                        })
                        .join("")
                    : `<div class="small">None</div>`
                }
              </div>
            </div>

            <div class="card">
              <strong>Entities</strong>
              <div class="small">
                ${entities.length ? "Interact with authored chamber entities." : "No entities in this chamber."}
              </div>
              <div class="list">
                ${
                  entities.length
                    ? entities
                        .map((e) => {
                          const touched = storyCtx.session.interactedEntities.includes(e.entityId);
                          return `
                            <div class="list-item">
                              <strong>${e.entityType}</strong>
                              <div class="small">
                                Local: ${e.entityId}<br/>
                                Shared: ${e.sharedBinding?.entityId || "None"}${
                                  e.sharedBinding ? ` · ${e.sharedBinding.entityName}` : ""
                                }<br/>
                                Family: ${e.family}<br/>
                                Role: ${e.role}<br/>
                                ${e.read || ""}
                              </div>
                              <button data-entity="${e.entityId}" ${touched ? "disabled" : ""}>
                                ${touched ? "Interacted" : "Interact"}
                              </button>
                            </div>
                          `;
                        })
                        .join("")
                    : `<div class="small">None</div>`
                }
              </div>
            </div>

            <div class="card">
              <strong>${getStoryChamberWidgetTitle(chamber)}</strong>
              <div class="small">
                ${getStoryChamberWidgetBody(chamber, storyCtx.session, exits)}
              </div>
            </div>

            <div class="card">
              <strong>Objectives</strong>
              <div class="small">
                ${
                  objectives.map((o) => `${completedSet.has(o.objectiveId) ? "✓" : "○"} ${o.text}`).join("<br/>") ||
                  "None"
                }
              </div>
            </div>

            <div class="card">
              <strong>Session Status</strong>
              <div class="small">
                Collected nutrients: ${storyCtx.session.collectedNutrients.length}<br/>
                Interacted entities: ${storyCtx.session.interactedEntities.length}<br/>
                Completed objectives: ${storyCtx.session.completedObjectives.length}
              </div>
            </div>

            <div class="card">
              <strong>Last Event</strong>
              <div class="small">${storyCtx.session.lastMessage || "None"}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="panel stack story-right-scroll story-detail-compact">
        <div>
          <h2>Story Detail</h2>
          <div class="subtle">Progress + readiness.</div>
        </div>

        <div class="list-item compact-detail">
  <strong>Current Chamber</strong>
  <div class="small">${storyCtx.session.chamberId}</div>
</div>

<div class="detail-summary-grid">
  <div class="detail-mini">
    <strong>Combined Readiness</strong>
    <div class="small">
      ${lock.passed} / ${lock.total}<br/>
      ${lock.ready ? "Combined proof slice ready" : "Combined proof slice still in progress"}
    </div>
  </div>

  <div class="detail-mini">
    <strong>Slice Summary</strong>
    <div class="small">
      Proven: ${sliceSummary.proofCount} / ${sliceSummary.proofTotal}
    </div>
  </div>

  <div class="detail-mini">
    <strong>Visited</strong>
    <div class="small">
      Count: ${(storyCtx.session.visitedChambers || []).length}
    </div>
  </div>
</div>

<div class="list-item compact-detail">
  <strong>Slice Scope</strong>
  <div class="small">
    Surface Wake · Guide Threshold · Hub Chamber · Branch Chamber · First Field · Gate Pressure ·
    Pressure Break · Counterpart Basin · Mirror Bridge · Tuning Span · Relation Loom · Confluence Threshold
  </div>
</div>

<div class="list-item compact-detail">
  <strong>Run State</strong>
  <div class="small">
    ${getStoryCleanRunRead(storyCtx.session)}<br/><br/>
    Visited chambers: ${(storyCtx.session.visitedChambers || []).join(" · ")}
  </div>
</div>

<div class="list-item compact-detail">
  <strong>Slice Detail</strong>
  <div class="small">
    <strong>Slice 01:</strong> ${slice01Lock.passed} / ${slice01Lock.total} · ${slice01Lock.ready ? "ready" : "in progress"}<br/>
    <strong>Slice 02:</strong> ${slice02Lock.passed} / ${slice02Lock.total} · ${slice02Lock.ready ? "ready" : "in progress"}<br/>
    <strong>Slice 03:</strong> ${slice03Lock.passed} / ${slice03Lock.total} · ${slice03Lock.ready ? "ready" : "in progress"}<br/>
    <strong>Slice 04:</strong> ${slice04Lock.passed} / ${slice04Lock.total} · ${slice04Lock.ready ? "ready" : "in progress"}
  </div>
</div>

<div class="list-item compact-detail">
  <strong>Chamber Audit Summary</strong>
  <div class="small">
    Ready chambers: ${readyAuditCount} / ${chamberAudits.length}<br/>
Integrity-valid chambers: ${validIntegrityCount} / ${chamberAudits.length}<br/><br/>
    ${orderedCards
      .map((card, index) => {
        const audit = chamberAudits[index];
        return `${audit.ready ? "✓" : "○"} ${audit.integrityValid ? "◆" : "◇"} ${card.chamberId} · ${card.chamberName}`;
      })
      .join("<br/>")}
  </div>
</div>

<div class="list-item compact-detail">
  <strong>Current Proof Summaries</strong>
  <div class="small">
    ${slice02ProofSummary.join("<br/>")}<br/><br/>
    ${slice03ProofSummary.join("<br/>")}<br/><br/>
    ${slice04ProofSummary.join("<br/>")}
  </div>
</div>



<details class="list-item compact-detail">
  <summary><strong>Inspector</strong></summary>
  <div class="small" style="margin-top:8px;">
    Chamber: ${storyCtx.session.chamberId}<br/>
    Camera: ${storyCtx.cameraSystem.mode}<br/>
    Nutrients: ${storyCtx.session.collectedNutrients.join(" · ") || "None"}<br/>
    Entities: ${storyCtx.session.interactedEntities.join(" · ") || "None"}<br/>
    Objectives: ${storyCtx.session.completedObjectives.join(" · ") || "None"}<br/>
    Exits: ${exits.map((e) => e.exitId).join(" · ") || "None"}
  </div>
</details>

<details class="list-item compact-detail">
  <summary><strong>Snapshot</strong></summary>
  <div class="small" style="margin-top:8px;">
    Chamber: ${storyCtx.session.chamberId}<br/>
    Camera: ${storyCtx.cameraSystem.mode}<br/>
    Nutrients: ${storyCtx.session.collectedNutrients.join(" · ") || "None"}<br/>
    Entities: ${storyCtx.session.interactedEntities.join(" · ") || "None"}<br/>
    Objectives: ${storyCtx.session.completedObjectives.join(" · ") || "None"}<br/>
    Exits: ${exits.map((e) => e.exitId).join(" · ") || "None"}
  </div>
</details>

      </section>
    </section>
  `;

  document.getElementById("back-menu").onclick = renderMenu;

  document.getElementById("new-story-run").onclick = () => {
    storyCtx = resetStory();
    syncStoryObjectives();
    preserveStoryScroll(renderStory);
  };

  app.querySelectorAll("[data-camera]").forEach((btn) => {
    btn.onclick = () => {
      storyCtx.cameraSystem.setMode(btn.dataset.camera);
      preserveStoryScroll(renderStory);
    };
  });

  const chamberSelect = document.getElementById("story-chamber-select");
  const chamberLoadBtn = document.getElementById("story-load-selected-chamber");

  if (chamberSelect && chamberLoadBtn) {
    chamberLoadBtn.onclick = () => {
      const chamberId = chamberSelect.value;
      if (!chamberId) return;
      transitionStoryChamber(chamberId);
      preserveStoryScroll(renderStory);
    };
  }

  app.querySelectorAll("[data-exit]").forEach((btn) => {
  btn.onclick = () => {
    const chamberId = storyCtx.session.chamberId;
    const exitId = btn.dataset.exit;

    if (!canUseStoryExit(chamberId, exitId)) {
      storyCtx.session.lastMessage =
        getStoryExitBlockReason(chamberId, exitId) || "That route is not ready yet.";
      preserveStoryScroll(renderStory);
      return;
    }

    transitionStoryChamber(btn.dataset.next);
    preserveStoryScroll(renderStory);
  };
});

  app.querySelectorAll("[data-nutrient]").forEach((btn) => {
    btn.onclick = () => {
      collectStoryNutrient(btn.dataset.nutrient);
      preserveStoryScroll(renderStory);
    };
  });

  app.querySelectorAll("[data-entity]").forEach((btn) => {
    btn.onclick = () => {
      interactStoryEntity(btn.dataset.entity);
      preserveStoryScroll(renderStory);
    };
  });

  app.querySelectorAll("[data-move]").forEach((btn) => {
  btn.onclick = () => {
    const dir = btn.dataset.move;
    const delta =
      dir === "up"
        ? { dx: 0, dy: -1 }
        : dir === "down"
        ? { dx: 0, dy: 1 }
        : dir === "left"
        ? { dx: -1, dy: 0 }
        : { dx: 1, dy: 0 };

    const moved = storyCtx.traversalManager.movePlayer(
      storyCtx.session,
      storyCtx.session.chamberId,
      delta.dx,
      delta.dy
    );

    if (moved) {
      storyCtx.session.lastMessage = `Moved ${dir} inside chamber traversal grid.`;
    } else {
      storyCtx.session.lastMessage = `Blocked path: cannot move ${dir}.`;
    }

    preserveStoryScroll(renderStory);
  };
});

app.querySelectorAll("[data-traversal-collect]").forEach((btn) => {
  btn.onclick = () => {
    const standing = storyCtx.traversalManager.getNutrientAtPlayer(
      storyCtx.session,
      storyCtx.session.chamberId
    );
    if (!standing) return;

    collectStoryNutrient(standing.nutrientId);
    preserveStoryScroll(renderStory);
  };
});

app.querySelectorAll("[data-traversal-interact]").forEach((btn) => {
  btn.onclick = () => {
    const standing = storyCtx.traversalManager.getEntityAtPlayer(
      storyCtx.session,
      storyCtx.session.chamberId
    );
    if (!standing) return;

    interactStoryEntity(standing.entityId);
    preserveStoryScroll(renderStory);
  };
});

app.querySelectorAll("[data-traversal-exit]").forEach((btn) => {
  btn.onclick = () => {
    handleStoryTraversalUseCurrentCell(exits);
  };
});

app.querySelectorAll("[data-traversal-pulse]").forEach((btn) => {
  btn.onclick = () => {
    handleStoryPulse();
  };
});

const tokenDetailEl = document.getElementById("story-token-detail");
const tokenNodes = tokenDetailEl ? app.querySelectorAll("[data-token-key]") : [];

if (tokenDetailEl && tokenNodes.length) {
  const setTokenDetail = (key) => {
    const detail = tokenDetailMap[key] || defaultTokenDetail;
    tokenDetailEl.innerHTML = `
      <strong>${detail.label}</strong>
      <div class="small">
        Type: ${detail.type}<br/>
        ${detail.read}
      </div>
    `;
  };

  tokenNodes.forEach((node) => {
    node.addEventListener("mouseenter", () => setTokenDetail(node.dataset.tokenKey));
    node.addEventListener("focus", () => setTokenDetail(node.dataset.tokenKey));
    node.addEventListener("mouseleave", () => setTokenDetail("default"));
    node.addEventListener("blur", () => setTokenDetail("default"));
  });
}

bindStoryKeyboardControls(exits);

app.querySelectorAll("[data-cell-x][data-cell-y]").forEach((btn) => {
  btn.onclick = () => {
    const x = Number(btn.dataset.cellX);
    const y = Number(btn.dataset.cellY);
    const chamberId = storyCtx.session.chamberId;

    const player = storyCtx.traversalManager.getPlayerCell(
      storyCtx.session,
      chamberId
    );

    const standingHere = !!player && player.x === x && player.y === y;
    const cellAction = getStoryTraversalCellAction(
      storyCtx.session,
      chamberId,
      x,
      y
    );

    if (!standingHere) {
      const step = getStoryTraversalStepTarget(
        storyCtx.session,
        chamberId,
        x,
        y
      );

      if (!step) {
        storyCtx.session.lastMessage = "Can only move one cell at a time.";
        preserveStoryScroll(renderStory);
        return;
      }

     const result = storyCtx.traversalManager.movePlayer(
  storyCtx.session,
  chamberId,
  step.dx,
  step.dy
);

if (result?.moved) {
  storyCtx.session.lastMessage =
    result.effect?.message || `Moved to cell ${x}, ${y}.`;
} else if (result?.reason === "locked_gate") {
  storyCtx.session.lastMessage =
    `Locked gate: cannot move to ${x}, ${y} until proof condition is met.`;
} else {
  storyCtx.session.lastMessage =
    `Blocked path: cannot move to ${x}, ${y}. Gate or chamber wall is preventing passage.`;
} 

      preserveStoryScroll(renderStory);
      return;
    }

    if (cellAction?.nutrient) {
      collectStoryNutrient(cellAction.nutrient.nutrientId);
      preserveStoryScroll(renderStory);
      return;
    }

    if (cellAction?.entity) {
      interactStoryEntity(cellAction.entity.entityId);
      preserveStoryScroll(renderStory);
      return;
    }

   if (cellAction?.exit) {
  const exit = exits.find((e) => e.exitId === cellAction.exit.exitId);
  if (!exit) return;

  if (!storyCtx.traversalManager.canUseExit(storyCtx.session, chamberId, exit.exitId)) {
    storyCtx.session.lastMessage =
      storyCtx.traversalManager.getExitBlockReason(
        storyCtx.session,
        chamberId,
        exit.exitId
      ) || "That exit is not ready yet.";
    preserveStoryScroll(renderStory);
    return;
  }

  transitionStoryChamber(exit.toChamberId);
  storyCtx.traversalManager.ensureTraversalState(
    storyCtx.session,
    storyCtx.session.chamberId
  );
  preserveStoryScroll(renderStory);
  return;
} 

    storyCtx.session.lastMessage = `Standing on cell ${x}, ${y}.`;
    preserveStoryScroll(renderStory);
  };
});


}


function applySandboxMaterialFocus(material) {
  const state = sandboxCtx.stateManager.getState();

  sandboxCtx.stateManager.setActiveMaterial(material.materialId);
  state.sandbox.materialFocus = material.family;
  state.sandbox.presetOutcome = `Material focus changed to ${material.materialName} (${material.family}).`;

  switch (material.family) {
    case "starter_nutrient":
    case "stabilizer":
      sandboxCtx.stateManager.setRecommendation(
        "Test whether this material creates a calmer onboarding read and more stable chamber interpretation."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "low",
        density: "low",
        contradiction: "none",
        synthesis: "low",
      });
      break;

    case "field_material":
    case "resonance_material":
      sandboxCtx.stateManager.setRecommendation(
        "Test whether this material increases field readability, signal identity, and open-space usefulness."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
        contradiction: "low",
        synthesis: "low",
      });
      break;

    case "growth_material":
      sandboxCtx.stateManager.setRecommendation(
        "Test whether this material suggests transformation, spread, or hybrid growth more clearly."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "high",
        contradiction: "low",
        synthesis: "medium",
      });
      break;

    case "counterpart_material":
    case "contradiction_material":
      sandboxCtx.stateManager.setRecommendation(
        "Test whether this material makes inversion, contradiction, and mirrored logic easier to read."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "high",
        density: "medium",
        contradiction: "high",
        synthesis: "low",
      });
      break;

    case "relation_material":
    case "synthesis_material":
      sandboxCtx.stateManager.setRecommendation(
        "Test whether this material improves bridge logic, relation reads, and synthesis identity."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
        contradiction: "low",
        synthesis: "high",
      });
      break;

    case "mixed_test":
      sandboxCtx.stateManager.setRecommendation(
        "Test this material as a comparison layer across quadrants and watch how meaning shifts by context."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "variable",
        density: "variable",
        contradiction: "variable",
        synthesis: "variable",
      });
      break;

    default:
      sandboxCtx.stateManager.setRecommendation(
        "Test whether this material changes the quadrant read in a meaningful way."
      );
      break;
  }

  sandboxCtx.stateManager.updateTestMatrix({
    "Material clarity": "active",
    "Preset effect clarity": "active",
  });

  sandboxCtx.stateManager.setDevAction(`Material focus set to ${material.materialName}.`);
}

function applySandboxQuadrantIdentity(stageId) {
  const state = sandboxCtx.stateManager.getState();

  sandboxCtx.stateManager.setActiveMaterial(null);

  switch (stageId) {
    case "Q1":
      state.player.core.state = "stable";
      state.player.core.burden = 0;
      state.player.core.relationLoad = 1;
      state.sandbox.spawnedSet = "q1_onboarding_preview";
      sandboxCtx.stateManager.setSpawnMeaning(
        "Q1 spawn preview should feel safe, sparse, and instructional rather than demanding."
      );
      sandboxCtx.stateManager.setQuadrantRead({
        tone: "Protected, embryonic, readable.",
        intent: "Use Q1 to test onboarding, clarity, and the feeling of first controlled movement."
      });
      sandboxCtx.stateManager.setRecommendation(
        "Test whether Q1 feels like a protected starting ground with clear material identity and readable minimal HUD."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "low",
        density: "low",
        contradiction: "none",
        synthesis: "low",
      });
      break;

    case "Q2":
      state.player.core.state = "charged";
      state.player.core.burden = 1;
      state.player.core.relationLoad = 2;
      state.sandbox.spawnedSet = "q2_ecology_preview";
      sandboxCtx.stateManager.setSpawnMeaning(
        "Q2 spawn preview should feel broader and more ecological, with stronger route and field interpretation."
      );
      sandboxCtx.stateManager.setQuadrantRead({
        tone: "Open, active, ecological.",
        intent: "Use Q2 to test field scale, route readability, signal identity, and broader traversal."
      });
      sandboxCtx.stateManager.setRecommendation(
        "Test whether Q2 feels broader, more ecological, and more route-driven than Q1."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
        contradiction: "low",
        synthesis: "low",
      });
      break;

    case "Q3":
      state.player.core.state = "unstable";
      state.player.core.burden = 2;
      state.player.core.relationLoad = 2;
      state.sandbox.spawnedSet = "q3_inversion_preview";
      sandboxCtx.stateManager.setSpawnMeaning(
        "Q3 spawn preview should feel less trustworthy and more inversion-driven, with mirrored or contradictory reads."
      );
      sandboxCtx.stateManager.setQuadrantRead({
        tone: "Unstable, mirrored, contradictory.",
        intent: "Use Q3 to test inversion logic, counterpart readings, and orientation pressure."
      });
      sandboxCtx.stateManager.setRecommendation(
        "Test whether Q3 feels meaningfully inverted and less intuitively stable than Q1 and Q2."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "high",
        density: "medium",
        contradiction: "high",
        synthesis: "low",
      });
      break;

    case "Q4":
      state.player.core.state = "synthesizing";
      state.player.core.burden = 1;
      state.player.core.relationLoad = 4;
      state.sandbox.spawnedSet = "q4_confluence_preview";
      sandboxCtx.stateManager.setSpawnMeaning(
        "Q4 spawn preview should feel convergent and relational, with stronger synthesis and bridge meaning."
      );
      sandboxCtx.stateManager.setQuadrantRead({
        tone: "Relational, convergent, integrated.",
        intent: "Use Q4 to test bridge logic, synthesis identity, and multi-system readability."
      });
      sandboxCtx.stateManager.setRecommendation(
        "Test whether Q4 feels more relational, convergent, and structurally integrated than the earlier quadrants."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
        contradiction: "low",
        synthesis: "high",
      });
      break;

    case "QC":
    default:
      state.player.core.state = "surveying";
      state.player.core.burden = 0;
      state.player.core.relationLoad = 3;
      state.sandbox.spawnedSet = "qc_comparison_preview";
      sandboxCtx.stateManager.setSpawnMeaning(
        "QC spawn preview should feel neutral and comparative, built for switching contexts rather than settling in one."
      );
      sandboxCtx.stateManager.setQuadrantRead({
        tone: "Neutral, comparative, connective.",
        intent: "Use QC to compare systems across quadrants without treating any single read as canon."
      });
      sandboxCtx.stateManager.setRecommendation(
        "Test QC as a comparison strip: switch quadrants, cameras, and HUD states to compare interpretation."
      );
      sandboxCtx.stateManager.setStateProfile({
        pressure: "variable",
        density: "variable",
        contradiction: "variable",
        synthesis: "variable",
      });
      break;
  }

  sandboxCtx.stateManager.updateTestMatrix({
    "Stage readability": "active",
    "Material clarity": "active",
  });

  sandboxCtx.stateManager.setDevAction(`Quadrant identity applied for ${stageId}.`);
}

function getSandboxInterpretationRead(state) {
  const materialFocus = state.sandbox.materialFocus || "none";
  const nutrientFocus = state.sandbox.nutrientFocus || "none";
  const entityFocus = state.sandbox.entityFocus || "none";
  const entityZone = state.sandbox.activeEntityZone || "none";
  const spawnedSet = state.sandbox.spawnedSet || "none";
  const pressure = state.sandbox.stateProfile.pressure;
  const density = state.sandbox.stateProfile.density;
  const contradiction = state.sandbox.stateProfile.contradiction;
  const synthesis = state.sandbox.stateProfile.synthesis;

  return [
    `Spawn layer: ${spawnedSet}`,
    `Material focus: ${materialFocus}`,
    `Nutrient focus: ${nutrientFocus}`,
    `Entity focus: ${entityFocus}`,
    `Entity zone: ${entityZone}`,
    `Pressure: ${pressure}`,
    `Density: ${density}`,
    `Contradiction: ${contradiction}`,
    `Synthesis: ${synthesis}`,
    `Interpretation: read this sandbox state as a temporary testing condition shaped by material family + nutrient family + entity family + zone placement + current profile.`,
  ].join("<br/>");
}


function getQuadrantMaterialRecommendation(stageId, materialFamily) {
  const stageRules = {
    Q1: {
      strong: ["starter_nutrient", "stabilizer"],
      weak: ["contradiction_material", "counterpart_material"],
    },
    Q2: {
      strong: ["field_material", "resonance_material", "growth_material"],
      weak: ["starter_nutrient"],
    },
    Q3: {
      strong: ["counterpart_material", "contradiction_material"],
      weak: ["starter_nutrient", "stabilizer"],
    },
    Q4: {
      strong: ["relation_material", "synthesis_material", "growth_material"],
      weak: ["starter_nutrient"],
    },
    QC: {
      strong: ["mixed_test", "growth_material", "relation_material"],
      weak: [],
    },
  };

  const rules = stageRules[stageId] || stageRules.QC;

  if (rules.strong.includes(materialFamily)) {
    return "This material family strongly fits the current quadrant and should reinforce its intended read.";
  }

  if (rules.weak.includes(materialFamily)) {
    return "This material family is intentionally off-model here and should be read as contrast or friction.";
  }

  return "This material family is usable here, but it should read as a modifier rather than the primary identity.";
}

function getCombinedSandboxResult(state) {
  const materialFamily = state.sandbox.materialFocus || "none";
  const materialZone = state.sandbox.activeMaterialZone || "none";
  const nutrientFamily = state.sandbox.nutrientFocus || "none";
  const nutrientZone = state.sandbox.activeNutrientZone || "none";
  const entityFamily = state.sandbox.entityFocus || "none";
  const entityZone = state.sandbox.activeEntityZone || "none";
  const entityCount = state.sandbox.entitySpawnCount || 0;
  const spawnMeaning = state.sandbox.spawnMeaning || "No spawn meaning yet.";

  const placementNotes = [];

  if (materialFamily !== "none") {
    placementNotes.push(`material ${materialFamily} staged at ${materialZone}`);
  }

  if (nutrientFamily !== "none") {
    placementNotes.push(`nutrient ${nutrientFamily} staged at ${nutrientZone}`);
  }

  if (entityFamily !== "none" && entityCount > 0) {
    placementNotes.push(`${entityCount} ${entityFamily} entity read${entityCount === 1 ? "" : "s"} staged at ${entityZone}`);
  }

  if (!placementNotes.length) {
    return `Current result: ${spawnMeaning} No material, nutrient, or entity layer is actively placed yet, so read this state mainly through quadrant tone and current sandbox defaults.`;
  }

  const zoneRelationRead = [];

  if (materialZone !== "none" && nutrientZone !== "none") {
    if (materialZone === nutrientZone) {
      zoneRelationRead.push("material and nutrient are reinforcing each other from the same zone");
    } else {
      zoneRelationRead.push("material and nutrient are offset across different zones");
    }
  }

  if (entityZone !== "none" && nutrientZone !== "none") {
    if (entityZone === nutrientZone) {
      zoneRelationRead.push("entity pressure is directly overlapping nutrient placement");
    } else {
      zoneRelationRead.push("entity pressure and nutrient placement are spatially separated");
    }
  }

  if (entityZone !== "none" && materialZone !== "none") {
    if (entityZone === materialZone) {
      zoneRelationRead.push("entity presence is sitting on top of the material layer");
    } else {
      zoneRelationRead.push("entity presence and material structure are distributed across different zones");
    }
  }

  const relationText = zoneRelationRead.length
    ? zoneRelationRead.join("; ")
    : "zone relationships are still minimal because not enough layers are active";

  return `Current result: ${spawnMeaning} Active layers: ${placementNotes.join(" · ")}. Spatial interpretation: ${relationText}. Read the sandbox through combined resource logic, entity pressure, material structure, and placement relationships.`;
}


function isSandboxChecklistReady(state) {
  const checks = state.sandbox.testMatrix || [];
  return checks.filter((row) => row.status === "pass").length;
}

function getSandboxChecklist(state) {
  const checks = state.sandbox.testMatrix || [];
  return checks.map((row) => {
    const mark =
      row.status === "pass" ? "✓" :
      row.status === "active" ? "◐" :
      "○";
    return `${mark} ${row.label}`;
  });
}

function getSandboxSpawnChecklist(state) {
  const spawnedSet = state.sandbox.spawnedSet || "none";
  const materialFocused = state.sandbox.materialFocus && state.sandbox.materialFocus !== "none";
  const timeKnown = state.sandbox.timeState === "running" || state.sandbox.timeState === "paused";
  const presetKnown = !!state.session.activePresetId;

  return [
    `${spawnedSet !== "none" ? "✓" : "○"} Spawn layer active`,
    `${materialFocused ? "✓" : "○"} Material focus selected`,
    `${presetKnown ? "✓" : "○"} Preset launched`,
    `${timeKnown ? "✓" : "○"} Time state readable`,
  ];
}

function getSandboxSpawnChecklistReadiness(state) {
  const spawnedSet = state.sandbox.spawnedSet || "none";
  const materialFocused = state.sandbox.materialFocus && state.sandbox.materialFocus !== "none";
  const presetKnown = !!state.session.activePresetId;

  return [spawnedSet !== "none", !!materialFocused, presetKnown].filter(Boolean).length;
}

function getSandboxEntitiesForStage(stageId) {
  return SharedEntityRegistry.filter((entity) =>
    (entity.quadrants || []).includes(stageId)
  );
}

function applySandboxEntityFocus(entity) {
  const state = sandboxCtx.stateManager.getState();

  sandboxCtx.stateManager.setActiveEntity(entity.entityId);
  sandboxCtx.stateManager.setActiveEntityZone(entity.zone || "mid");
  sandboxCtx.stateManager.setEntityFocus(entity.family);
  sandboxCtx.stateManager.setEntitySpawnCount(1);
  sandboxCtx.stateManager.setDevAction(`Entity selected: ${entity.entityName}.`);

  state.sandbox.spawnedSet = `entity_preview_${entity.family}`;
  sandboxCtx.stateManager.setSpawnMeaning(
    `${entity.entityName} is active in the ${entity.zone || "mid"} zone. Read the quadrant through its role, zone, movement class, and hostility.`
  );
  sandboxCtx.stateManager.setRecommendation(
    `Test whether ${entity.entityName} changes the quadrant read in a meaningful way from the ${entity.zone || "mid"} zone.`
  );
  sandboxCtx.stateManager.setPresetOutcome(
    `${entity.entityName} loaded as a physical test entity in the ${entity.zone || "mid"} zone with ${entity.movementClass} movement and ${entity.hostility} hostility.`
  );

  switch (entity.family) {
    case "guide_passive":
    case "ambient_passive":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "low",
        density: "low",
        contradiction: "none",
        synthesis: "low",
      });
      break;

    case "ecology_forager":
    case "resonance_mobile":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
        contradiction: "low",
        synthesis: "low",
      });
      break;

    case "inversion_counterpart":
    case "contradiction_stalker":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "high",
        density: "medium",
        contradiction: "high",
        synthesis: "low",
      });
      break;

    case "relation_anchor":
    case "synthesis_cluster":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
        contradiction: "low",
        synthesis: "high",
      });
      break;

    case "comparison_probe":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "variable",
        density: "variable",
        contradiction: "variable",
        synthesis: "variable",
      });
      break;

    default:
      break;
  }

  sandboxCtx.stateManager.updateTestMatrix({
    "Entity clarity": "active",
    "Stage readability": "active",
  });
}


function clearSandboxEntityFocus() {
  const state = sandboxCtx.stateManager.getState();

  sandboxCtx.stateManager.setActiveEntity(null);
  sandboxCtx.stateManager.setActiveEntityZone(null);
  sandboxCtx.stateManager.setEntityFocus("none");
  sandboxCtx.stateManager.setEntitySpawnCount(0);

  if ((state.sandbox.spawnedSet || "").startsWith("entity_preview_")) {
    state.sandbox.spawnedSet = "none";
    sandboxCtx.stateManager.setSpawnMeaning("No spawn state yet.");
  }
}

function getSandboxEntityRecommendation(stageId, entity) {
  if (!entity) return "Select an entity to test how presence changes the quadrant.";

  const preferredFamilies = {
    Q1: ["guide_passive", "ambient_passive"],
    Q2: ["ecology_forager", "resonance_mobile"],
    Q3: ["inversion_counterpart", "contradiction_stalker"],
    Q4: ["relation_anchor", "synthesis_cluster"],
    QC: ["comparison_probe"],
  };

  const families = preferredFamilies[stageId] || [];
  if (families.includes(entity.family)) {
    return "This entity strongly matches the intended read of the current quadrant.";
  }

  return "This entity is useful here as contrast, stress, or mismatch testing.";
}

function applySandboxEntityZone(zone) {
  const state = sandboxCtx.stateManager.getState();
  const activeEntityId = state.sandbox.activeEntityId;

  if (!activeEntityId) return;

  const allEntities = getSandboxEntitiesForStage(state.session.stageId);
  const activeEntity = allEntities.find((entity) => entity.entityId === activeEntityId);

  sandboxCtx.stateManager.setActiveEntityZone(zone);

  if (activeEntity) {
    sandboxCtx.stateManager.setSpawnMeaning(
      `${activeEntity.entityName} is active in the ${zone} zone. Read the quadrant through its role, zone, movement class, and hostility.`
    );
    sandboxCtx.stateManager.setRecommendation(
      `Test whether ${activeEntity.entityName} changes the quadrant read differently from the ${zone} zone.`
    );
    sandboxCtx.stateManager.setPresetOutcome(
      `${activeEntity.entityName} repositioned to the ${zone} zone for spatial comparison testing.`
    );
  }

  switch (zone) {
    case "near":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "high",
        density: "medium",
      });
      break;

    case "mid":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "medium",
      });
      break;

    case "far":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "low",
        density: "low",
      });
      break;

    case "anchor":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "low",
        synthesis: "medium",
      });
      break;

    case "field":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "medium",
        density: "high",
      });
      break;

    default:
      break;
  }

  sandboxCtx.stateManager.updateTestMatrix({
    "Entity clarity": "active",
    "Stage readability": "active",
  });

  sandboxCtx.stateManager.setDevAction(`Entity moved to ${zone} zone.`);
}

function applySandboxEntityCount(count) {
  const state = sandboxCtx.stateManager.getState();
  const activeEntityId = state.sandbox.activeEntityId;

  if (!activeEntityId) return;

  const allEntities = getSandboxEntitiesForStage(state.session.stageId);
  const activeEntity = allEntities.find((entity) => entity.entityId === activeEntityId);

  sandboxCtx.stateManager.setEntitySpawnCount(count);

  if (activeEntity) {
    sandboxCtx.stateManager.setSpawnMeaning(
      `${count} ${activeEntity.entityName}${count > 1 ? "s" : ""} are active in the ${state.sandbox.activeEntityZone || activeEntity.zone || "mid"} zone. Read how entity density changes pressure and clarity.`
    );
    sandboxCtx.stateManager.setRecommendation(
      `Test whether ${count} ${activeEntity.entityName}${count > 1 ? "s" : ""} change the quadrant read differently than a single presence.`
    );
    sandboxCtx.stateManager.setPresetOutcome(
      `${activeEntity.entityName} spawn amount set to ${count} for density comparison testing.`
    );
  }

  if (count === 1) {
    sandboxCtx.stateManager.setStateProfile({
      density: "low",
    });
  } else if (count === 3) {
    sandboxCtx.stateManager.setStateProfile({
      density: "medium",
    });
  } else if (count === 5) {
    sandboxCtx.stateManager.setStateProfile({
      density: "high",
    });
  }

  sandboxCtx.stateManager.updateTestMatrix({
    "Entity clarity": "active",
    "Stage readability": "active",
    "Preset effect clarity": "active",
  });

  sandboxCtx.stateManager.setDevAction(`Entity spawn amount set to ${count}.`);
}

function getSandboxZoneMapRead(state) {
  const zone = state.sandbox.activeEntityZone || "none";

  const zones = [
    { id: "near", label: "Near", read: "Immediate pressure / close presence" },
    { id: "mid", label: "Mid", read: "Balanced presence / readable comparison" },
    { id: "far", label: "Far", read: "Distant signal / lower pressure" },
    { id: "anchor", label: "Anchor", read: "Fixed meaning / structural center" },
    { id: "field", label: "Field", read: "Distributed presence / ecological spread" },
  ];

  return zones.map((item) => {
    const mark = item.id === zone ? "●" : "○";
    return `${mark} ${item.label}: ${item.read}`;
  }).join("<br/>");
}

function getSandboxNutrientsForStage(stageId) {
  return SharedNutrientRegistry.filter((nutrient) =>
    (nutrient.quadrants || []).includes(stageId)
  );
}

function applySandboxNutrientFocus(nutrient) {
  sandboxCtx.stateManager.setActiveNutrient(nutrient.nutrientId);
  sandboxCtx.stateManager.setNutrientFocus(nutrient.family);
  sandboxCtx.stateManager.setDevAction(`Nutrient selected: ${nutrient.nutrientName}.`);

  sandboxCtx.stateManager.setSpawnMeaning(
    `${nutrient.nutrientName} is active as a nutrient test layer. Read the quadrant through source, use, and nourishment logic.`
  );
  sandboxCtx.stateManager.setRecommendation(
    `Test whether ${nutrient.nutrientName} changes the nourishment and resource read of this quadrant.`
  );
  sandboxCtx.stateManager.setPresetOutcome(
    `${nutrient.nutrientName} loaded as a nutrient test condition from ${nutrient.source}.`
  );

  switch (nutrient.family) {
    case "starter_nutrient":
    case "stabilizer":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "low",
        contradiction: "none",
      });
      break;

    case "field_material":
    case "resonance_material":
      sandboxCtx.stateManager.setStateProfile({
        density: "medium",
        contradiction: "low",
      });
      break;

    case "counterpart_material":
    case "contradiction_material":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "high",
        contradiction: "high",
      });
      break;

    case "relation_material":
    case "synthesis_material":
      sandboxCtx.stateManager.setStateProfile({
        synthesis: "high",
      });
      break;

    case "mixed_test":
      sandboxCtx.stateManager.setStateProfile({
        pressure: "variable",
        density: "variable",
        contradiction: "variable",
        synthesis: "variable",
      });
      break;

    default:
      break;
  }

  sandboxCtx.stateManager.updateTestMatrix({
    "Nutrient clarity": "active",
    "Stage readability": "active",
  });
}

function clearSandboxNutrientFocus() {
  sandboxCtx.stateManager.setActiveNutrient(null);
  sandboxCtx.stateManager.setNutrientFocus("none");
}

function getSandboxNutrientRecommendation(stageId, nutrient) {
  if (!nutrient) return "Select a nutrient to test how resource logic changes the quadrant.";

  const preferredFamilies = {
    Q1: ["starter_nutrient", "stabilizer"],
    Q2: ["field_material", "resonance_material"],
    Q3: ["counterpart_material", "contradiction_material"],
    Q4: ["relation_material", "synthesis_material"],
    QC: ["mixed_test"],
  };

  const families = preferredFamilies[stageId] || [];
  if (families.includes(nutrient.family)) {
    return "This nutrient strongly matches the intended nourishment/resource read of the current quadrant.";
  }

  return "This nutrient is useful here as contrast, stress, or off-model resource testing.";
}

function getZonePosition(zone) {
  switch (zone) {
    case "near":
      return { x: 50, y: 72 };
    case "mid":
      return { x: 50, y: 50 };
    case "far":
      return { x: 50, y: 24 };
    case "anchor":
      return { x: 24, y: 50 };
    case "field":
      return { x: 76, y: 50 };
    default:
      return { x: 50, y: 50 };
  }
}

function getNutrientTokenPosition(nutrient) {
  const source = (nutrient?.source || "").toLowerCase();

  if (source.includes("root") || source.includes("bulb")) {
    return { x: 30, y: 78 };
  }
  if (source.includes("fruit") || source.includes("pod")) {
    return { x: 68, y: 34 };
  }
  if (source.includes("grass") || source.includes("reed")) {
    return { x: 74, y: 62 };
  }
  if (source.includes("shell") || source.includes("split")) {
    return { x: 58, y: 44 };
  }
  if (source.includes("stem") || source.includes("woven")) {
    return { x: 40, y: 58 };
  }
  if (source.includes("tray") || source.includes("sample")) {
    return { x: 50, y: 82 };
  }

  return { x: 66, y: 68 };
}

function getMaterialTokenPosition(material) {
  const family = material?.family || "";

  switch (family) {
    case "starter_nutrient":
    case "stabilizer":
      return { x: 26, y: 64 };

    case "field_material":
    case "resonance_material":
      return { x: 74, y: 54 };

    case "counterpart_material":
    case "contradiction_material":
      return { x: 58, y: 28 };

    case "relation_material":
    case "synthesis_material":
      return { x: 36, y: 38 };

    case "mixed_test":
      return { x: 50, y: 82 };

    default:
      return { x: 34, y: 68 };
  }
}

function getEntityTokenOffsets(count) {
  if (count <= 1) {
    return [{ dx: 0, dy: 0 }];
  }
  if (count === 3) {
    return [
      { dx: 0, dy: 0 },
      { dx: -7, dy: 7 },
      { dx: 7, dy: 7 },
    ];
  }
  return [
    { dx: 0, dy: 0 },
    { dx: -8, dy: 7 },
    { dx: 8, dy: 7 },
    { dx: -8, dy: -7 },
    { dx: 8, dy: -7 },
  ];
}

function getSandboxStagePresenceMarkup(state, selectedMaterial, selectedNutrient, selectedEntity) {
  const parts = [];
  const activeEntityZone = state.sandbox.activeEntityZone || selectedEntity?.zone || "mid";
  const activeNutrientZone = state.sandbox.activeNutrientZone || "field";
  const activeMaterialZone = state.sandbox.activeMaterialZone || "anchor";
  const entityCount = state.sandbox.entitySpawnCount || 0;

  if (!selectedMaterial && !selectedNutrient && !selectedEntity) {
    return `<div class="stage-presence-empty">No active material, nutrient, or entity test presence yet.</div>`;
  }

  parts.push(`<div class="stage-presence-label">Sandbox Presence Map</div>`);

  const zoneDefs = [
    { id: "near", label: "Near", x: 50, y: 72 },
    { id: "mid", label: "Mid", x: 50, y: 50 },
    { id: "far", label: "Far", x: 50, y: 24 },
    { id: "anchor", label: "Anchor", x: 24, y: 50 },
    { id: "field", label: "Field", x: 76, y: 50 },
  ];

  zoneDefs.forEach((zone) => {
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeEntityZone === zone.id ? "active-zone" : ""}"
        data-stage-zone="${zone.id}"
        style="left:${zone.x}%;top:${zone.y}%;">
        ${zone.label}
      </button>`
    );
  });

  if (selectedEntity && entityCount > 0) {
    const zonePos = getZonePosition(activeEntityZone);
    const offsets = getEntityTokenOffsets(entityCount);

    offsets.forEach((offset, index) => {
      parts.push(
        `<div class="stage-token entity ${index > 0 ? "small" : ""}" style="left:${zonePos.x + offset.dx}%;top:${zonePos.y + offset.dy}%;">
          ${index === 0 ? selectedEntity.entityName : selectedEntity.entityName.split(" ")[0]}
        </div>`
      );
    });

    parts.push(
      `<div class="stage-token-anchor" style="left:${zonePos.x}%;top:${zonePos.y}%;"></div>`
    );
  }

  if (selectedNutrient) {
    const nutrientPos = getZonePosition(activeNutrientZone);
    parts.push(
      `<div class="stage-token nutrient small" style="left:${nutrientPos.x}%;top:${nutrientPos.y}%;">
        ${selectedNutrient.nutrientName}
      </div>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeNutrientZone === "near" ? "active-zone" : ""}"
        data-nutrient-zone="near"
        style="left:62%;top:78%;">N Near</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeNutrientZone === "mid" ? "active-zone" : ""}"
        data-nutrient-zone="mid"
        style="left:68%;top:58%;">N Mid</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeNutrientZone === "far" ? "active-zone" : ""}"
        data-nutrient-zone="far"
        style="left:64%;top:18%;">N Far</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeNutrientZone === "anchor" ? "active-zone" : ""}"
        data-nutrient-zone="anchor"
        style="left:14%;top:60%;">N Anchor</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeNutrientZone === "field" ? "active-zone" : ""}"
        data-nutrient-zone="field"
        style="left:86%;top:60%;">N Field</button>`
    );
  }

  if (selectedMaterial) {
    const materialPos = getZonePosition(activeMaterialZone);
    parts.push(
      `<div class="stage-token material small" style="left:${materialPos.x}%;top:${materialPos.y}%;">
        ${selectedMaterial.materialName}
      </div>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeMaterialZone === "near" ? "active-zone" : ""}"
        data-material-zone="near"
        style="left:36%;top:78%;">M Near</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeMaterialZone === "mid" ? "active-zone" : ""}"
        data-material-zone="mid"
        style="left:32%;top:58%;">M Mid</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeMaterialZone === "far" ? "active-zone" : ""}"
        data-material-zone="far"
        style="left:36%;top:18%;">M Far</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeMaterialZone === "anchor" ? "active-zone" : ""}"
        data-material-zone="anchor"
        style="left:12%;top:40%;">M Anchor</button>`
    );
    parts.push(
      `<button
        type="button"
        class="stage-token-zone clickable-zone ${activeMaterialZone === "field" ? "active-zone" : ""}"
        data-material-zone="field"
        style="left:88%;top:40%;">M Field</button>`
    );
  }

  return parts.join("");
}

function applySandboxNutrientStagePlacement(zone) {
  const state = sandboxCtx.stateManager.getState();
  const activeNutrientId = state.sandbox.activeNutrientId;
  if (!activeNutrientId) return;

  const nutrients = getSandboxNutrientsForStage(state.session.stageId);
  const nutrient = nutrients.find((n) => n.nutrientId === activeNutrientId);
  if (!nutrient) return;

  state.sandbox.activeNutrientZone = zone;
  sandboxCtx.stateManager.setSpawnMeaning(
    `${nutrient.nutrientName} is staged in the ${zone} zone. Read how nutrient placement changes resource interpretation.`
  );
  sandboxCtx.stateManager.setRecommendation(
    `Test whether ${nutrient.nutrientName} changes the quadrant read differently from the ${zone} zone.`
  );
  sandboxCtx.stateManager.setPresetOutcome(
    `${nutrient.nutrientName} repositioned to the ${zone} zone for resource-placement testing.`
  );
  sandboxCtx.stateManager.updateTestMatrix({
    "Nutrient clarity": "active",
    "Stage readability": "active",
  });
  sandboxCtx.stateManager.setDevAction(`Nutrient moved to ${zone} zone.`);
}

function applySandboxMaterialStagePlacement(zone) {
  const state = sandboxCtx.stateManager.getState();
  const activeMaterialId = state.sandbox.activeMaterialId;
  if (!activeMaterialId) return;

  const materials = getSandboxMaterialsForStage(state.session.stageId);

  const material = materials.find((m) => m.materialId === activeMaterialId);
  if (!material) return;

  state.sandbox.activeMaterialZone = zone;
  sandboxCtx.stateManager.setSpawnMeaning(
    `${material.materialName} is staged in the ${zone} zone. Read how material placement changes structural interpretation.`
  );
  sandboxCtx.stateManager.setRecommendation(
    `Test whether ${material.materialName} changes the quadrant read differently from the ${zone} zone.`
  );
  sandboxCtx.stateManager.setPresetOutcome(
    `${material.materialName} repositioned to the ${zone} zone for material-placement testing.`
  );
  sandboxCtx.stateManager.updateTestMatrix({
    "Material clarity": "active",
    "Stage readability": "active",
  });
  sandboxCtx.stateManager.setDevAction(`Material moved to ${zone} zone.`);
}

function saveSandboxSnapshot(slotId) {
  sandboxCtx.stateManager.saveSnapshot(slotId);
  sandboxCtx.stateManager.setDevAction(`Saved sandbox snapshot to ${slotId}.`);
}

function loadSandboxSnapshot(slotId) {
  const state = sandboxCtx.stateManager.getState();
  const snapshot = sandboxCtx.stateManager.loadSnapshot(slotId);
  if (!snapshot) return;

  if (snapshot.session.stageId) {
    sandboxCtx.stageManager.loadStage(snapshot.session.stageId);
  }
  if (snapshot.session.cameraModeId) {
    sandboxCtx.cameraSystem.setCameraMode(snapshot.session.cameraModeId);
  }
  if (snapshot.session.hudMode) {
    sandboxCtx.hudSystem.setHUDMode(snapshot.session.hudMode);
  }

  state.debug.lastDevAction = `Loaded sandbox snapshot from ${slotId}.`;
}

function clearSandboxSnapshot(slotId) {
  sandboxCtx.stateManager.clearSnapshot(slotId);
  sandboxCtx.stateManager.setDevAction(`Cleared sandbox snapshot ${slotId}.`);
}

function getPresetTestingRead(presetId) {
  switch (presetId) {
    case "PRE-001":
      return {
        purpose: "Starter onboarding condition",
        stress: "low pressure, low burden, first readability",
        lookFor: "Does the space feel safe, legible, and easy to parse?",
      };

    case "PRE-002":
      return {
        purpose: "Ecology density condition",
        stress: "field activity, route complexity, broader scan",
        lookFor: "Do materials and entities make the space feel active without becoming muddy?",
      };

    case "PRE-003":
      return {
        purpose: "Inversion condition",
        stress: "contradiction, instability, mirrored interpretation",
        lookFor: "Does the space feel meaningfully less trustworthy and more pressure-heavy?",
      };

    case "PRE-004":
      return {
        purpose: "Confluence condition",
        stress: "relation load, synthesis, bridge logic",
        lookFor: "Does the space feel more connected and structurally integrated?",
      };

    case "PRE-005":
      return {
        purpose: "Comparison sweep",
        stress: "cross-quadrant comparison, mixed reads",
        lookFor: "Can you compare multiple setups without treating any as canon?",
      };

    default:
      return {
        purpose: "General sandbox condition",
        stress: "broad comparison",
        lookFor: "Does the condition produce a clear read?",
      };
  }
}

function getSandboxMaterialsForStage(stageId) {
  return SharedMaterialRegistry.filter((material) =>
    (material.quadrants || []).includes(stageId)
  );
}

function renderSandbox() {
  const state = sandboxCtx.stateManager.getState();
  const stage = sandboxCtx.stageManager.getStageDefinition(state.session.stageId);
  const camera = sandboxCtx.cameraSystem.getActiveCamera();
  const hudModules = sandboxCtx.hudSystem.getVisibleModules();
  const warnings = state.debug.warnings.slice(-5);
  const presets = sandboxCtx.scenarioController.listPresets();
  const tools = sandboxCtx.devPanel.listTools();
  const materials = getSandboxMaterialsForStage(state.session.stageId);
  const validationChecks = state.sandbox.validationChecks || [];
  const snapshots = state.sandbox.snapshots || [];
  const checklist = getSandboxChecklist(state);
  const checklistPassed = isSandboxChecklistReady(state);
  const spawnChecklist = getSandboxSpawnChecklist(state);
  const spawnChecklistPassed = getSandboxSpawnChecklistReadiness(state);
  const selectedMaterial =
    materials.find((m) => m.materialId === state.sandbox.activeMaterialId) || null;
  const entities = getSandboxEntitiesForStage(state.session.stageId);
const selectedEntity =
  entities.find((entity) => entity.entityId === state.sandbox.activeEntityId) || null;
const nutrients = getSandboxNutrientsForStage(state.session.stageId);
const selectedNutrient =
  nutrients.find((nutrient) => nutrient.nutrientId === state.sandbox.activeNutrientId) || null;

  const qBtn = (id, label) => `
    <button
      data-stage="${id}"
      class="${state.session.stageId === id ? "active-control" : ""}"
    >
      ${label}
    </button>
  `;
  const camBtn = (id, label) => `
    <button
      data-camera="${id}"
      class="${state.session.cameraModeId === id ? "active-control" : ""}"
    >
      ${label}
    </button>
  `;
  const hudBtn = (id, label) => `
    <button
      data-hud="${id}"
      class="${state.session.hudMode === id ? "active-control" : ""}"
    >
      ${label}
    </button>
  `;

  app.innerHTML = `
    <section class="shell">
      <section class="panel stack">
        <div>
          <h2>Sandbox</h2>
          <div class="subtle">Standalone testing ground.</div>
        </div>

        <div class="control-group">
          <div class="button-grid">
            <button id="back-menu">Back to Menu</button>
          </div>
        </div>

        <div class="control-group">
          <h3>Quadrants</h3>
          <div class="button-grid">
            ${qBtn("Q1", "Q1")}
            ${qBtn("Q2", "Q2")}
            ${qBtn("Q3", "Q3")}
            ${qBtn("Q4", "Q4")}
            ${qBtn("QC", "QC")}
          </div>
        </div>

        <div class="control-group">
          <h3>Camera</h3>
          <div class="button-grid">
            ${camBtn("CAM-001", "First")}
            ${camBtn("CAM-002", "Third")}
            ${camBtn("CAM-003", "Aerial")}
            ${camBtn("CAM-004", "Free Cam")}
            ${camBtn("CAM-005", "Cinematic")}
            ${camBtn("CAM-006", "Map")}
          </div>
        </div>

        <div class="control-group">
          <h3>HUD</h3>
          <div class="button-grid">
            ${hudBtn("minimal", "Minimal")}
            ${hudBtn("expanded", "Expanded")}
            ${hudBtn("contextual_debug", "Context+Debug")}
            ${hudBtn("map", "Map")}
            ${hudBtn("debug", "Debug")}
          </div>
        </div>

        <div class="control-group">
          <h3>Dev Actions</h3>
          <div class="button-grid">
            <button data-devtool="DEV-003">Teleport Test</button>
            <button data-devtool="DEV-004">Spawn Test</button>
            <button data-devtool="DEV-006">Toggle Time</button>
            <button data-devtool="DEV-008">Run Validation</button>
          </div>
        </div>
      </section>

      <section class="main-stage">
        <div class="stage-grid"></div>
        <div class="stage-header">
          <div class="badge">Sandbox · ${state.session.stageId} · ${stage?.name || "Unknown"}</div>
          <div class="badge">Camera: ${camera?.modeName || "None"} · HUD: ${state.session.hudMode}</div>
        </div>

        <div class="stage-center">
          <h1 class="stage-title">${stage?.name || "No Stage Loaded"}</h1>
          <div class="stage-copy">${stage?.description || "No description."}</div>

        <div class="list">
  <div class="list-item">
    <strong>Quadrant Tone</strong>
    <div class="small">
      Tone: ${state.sandbox.quadrantTone}<br/>
      Intent: ${state.sandbox.quadrantIntent}
    </div>
  </div>

  <div class="list-item">
    <strong>Next Recommendation</strong>
    <div class="small">${state.session.recommendation || "No recommendation yet."}</div>
  </div>

  <div class="list-item">
    <strong>Stage Systems</strong>
    <div class="small">${(stage?.systems || []).join(" · ") || "None"}</div>
  </div>
</div>

<div class="stage-presence-layer">
  ${getSandboxStagePresenceMarkup(state, selectedMaterial, selectedNutrient, selectedEntity)}
</div>
 

          <div class="quadrant-strip">
            ${sandboxCtx.stageManager.getStageCards().map(q => `
              <div class="card ${q.id === state.session.stageId ? "active" : ""}">
                <strong>${q.id} — ${q.name}</strong>
                <div class="small">${q.role || q.actAnalog || ""}</div>
              </div>
            `).join("")}
          </div>

          <div class="card-grid">
  <div class="card">
    <strong>Current Materials</strong>
    <div class="small">
      ${materials.length
        ? materials.map(m => `
          <button
            data-material="${m.materialId}"
            class="material-button ${state.sandbox.activeMaterialId === m.materialId ? "active" : ""}"
          >
            ${m.materialName}
          </button>
        `).join("")
        : "None"}
    </div>
  </div>

  <div class="card">
    <strong>Current Nutrients</strong>
    <div class="small">
      ${nutrients.length
        ? nutrients.map(nutrient => `
          <button
            data-nutrient="${nutrient.nutrientId}"
            class="material-button ${state.sandbox.activeNutrientId === nutrient.nutrientId ? "active" : ""}"
          >
            ${nutrient.nutrientName}
          </button>
        `).join("")
        : "None"}
      ${state.sandbox.activeNutrientId ? `<br/><br/><button data-clear-nutrient>Clear Nutrient</button>` : ""}
    </div>
  </div>

  <div class="card">
    <strong>Current Entities</strong>
    <div class="small">
      ${entities.length
        ? entities.map(entity => `
          <button
            data-entity="${entity.entityId}"
            class="material-button ${state.sandbox.activeEntityId === entity.entityId ? "active" : ""}"
          >
            ${entity.entityName}
          </button>
        `).join("")
        : "None"}
      ${state.sandbox.activeEntityId ? `<br/><br/><button data-clear-entity>Clear Entity</button>` : ""}
    </div>
  </div>

  <div class="card">
    <strong>Material Family Detail</strong>
    <div class="small">
      Focus family: ${state.sandbox.materialFocus}<br/>
      Available families: ${[...new Set(materials.map(m => m.family))].join(" · ") || "None"}<br/>
      Material uses:<br/>
      ${materials.map(m => `- ${m.materialName}: ${m.use}`).join("<br/>") || "No material use data."}
    </div>
  </div>

  <div class="card">
  <strong>Nutrient Detail</strong>
  <div class="small">
    ${selectedNutrient
      ? `
        Selected: ${selectedNutrient.nutrientName}<br/>
        Family: ${selectedNutrient.family}<br/>
        Zone: ${state.sandbox.activeNutrientZone || "field"}<br/>
        Source: ${selectedNutrient.source}<br/>
        Use: ${selectedNutrient.use}<br/><br/>
        ${selectedNutrient.read}
      `
      : "Select a nutrient to inspect source, family, and nourishment role."}
  </div>
</div>

  <div class="card">
    <strong>Entity Detail</strong>
    <div class="small">
      ${selectedEntity
        ? `
          Selected: ${selectedEntity.entityName}<br/>
          Family: ${selectedEntity.family}<br/>
          Zone: ${state.sandbox.activeEntityZone || selectedEntity.zone}<br/>
          Spawn count: ${state.sandbox.entitySpawnCount || 0}<br/>
          Movement: ${selectedEntity.movementClass}<br/>
          Hostility: ${selectedEntity.hostility}<br/>
          Role: ${selectedEntity.role}<br/><br/>
          ${selectedEntity.read}<br/><br/>

          <strong>Move Entity Zone</strong><br/>
          <button data-entity-zone="near" class="${state.sandbox.activeEntityZone === "near" ? "active-control" : ""}">Near</button>
          <button data-entity-zone="mid" class="${state.sandbox.activeEntityZone === "mid" ? "active-control" : ""}">Mid</button>
          <button data-entity-zone="far" class="${state.sandbox.activeEntityZone === "far" ? "active-control" : ""}">Far</button>
          <button data-entity-zone="anchor" class="${state.sandbox.activeEntityZone === "anchor" ? "active-control" : ""}">Anchor</button>
          <button data-entity-zone="field" class="${state.sandbox.activeEntityZone === "field" ? "active-control" : ""}">Field</button>

          <br/><br/>
          <strong>Set Spawn Amount</strong><br/>
          <button data-entity-count="1" class="${state.sandbox.entitySpawnCount === 1 ? "active-control" : ""}">1</button>
          <button data-entity-count="3" class="${state.sandbox.entitySpawnCount === 3 ? "active-control" : ""}">3</button>
          <button data-entity-count="5" class="${state.sandbox.entitySpawnCount === 5 ? "active-control" : ""}">5</button>
        `
        : "Select an entity to inspect its family, zone, movement class, hostility, role, and spawn amount."}
    </div>
  </div>

  <div class="card">
    <strong>Quadrant-Specific Material Read</strong>
    <div class="small">
      ${selectedMaterial
        ? `Selected material: ${selectedMaterial.materialName}<br/><br/>${getQuadrantMaterialRecommendation(state.session.stageId, selectedMaterial.family)}`
        : "Select a material to see how well it fits the current quadrant identity."}
    </div>
  </div>

  <div class="card">
    <strong>Quadrant-Specific Nutrient Read</strong>
    <div class="small">
      ${getSandboxNutrientRecommendation(state.session.stageId, selectedNutrient)}
    </div>
  </div>

  <div class="card">
    <strong>Quadrant-Specific Entity Read</strong>
    <div class="small">
      ${getSandboxEntityRecommendation(state.session.stageId, selectedEntity)}
    </div>
  </div>

  <div class="card">
  <strong>Preset / Spawn State</strong>
  <div class="small">
    Active preset: ${state.session.activePresetId || "None"}<br/>
    Spawned set: ${state.sandbox.spawnedSet}<br/>
    Material focus: ${state.sandbox.materialFocus} (${state.sandbox.activeMaterialZone || "anchor"})<br/>
    Nutrient focus: ${state.sandbox.nutrientFocus} (${state.sandbox.activeNutrientZone || "field"})<br/>
    Entity focus: ${state.sandbox.entityFocus}<br/>
    Entity spawn count: ${state.sandbox.entitySpawnCount}<br/>
    Spawn meaning: ${state.sandbox.spawnMeaning}
  </div>
</div>

  <div class="card">
    <strong>Spawn Result Read</strong>
    <div class="small">
      Current spawn result should be interpreted as a testing condition, not canon content.<br/><br/>
      Read: ${state.sandbox.spawnMeaning}
    </div>
  </div>

  <div class="card">
    <strong>Interpretation Layer</strong>
    <div class="small">
      ${getSandboxInterpretationRead(state)}
    </div>
  </div>

  <div class="card">
    <strong>Combined Result</strong>
    <div class="small">
      ${getCombinedSandboxResult(state)}
    </div>
  </div>

  <div class="card">
    <strong>Preset Outcome</strong>
    <div class="small">${state.sandbox.presetOutcome}</div>
  </div>

  <div class="card">
    <strong>State Profile</strong>
    <div class="small">
      Pressure: ${state.sandbox.stateProfile.pressure}<br/>
      Density: ${state.sandbox.stateProfile.density}<br/>
      Contradiction: ${state.sandbox.stateProfile.contradiction}<br/>
      Synthesis: ${state.sandbox.stateProfile.synthesis}
    </div>
  </div>

  <div class="card">
    <strong>Entity Zone Map</strong>
    <div class="small">
      Active zone: ${state.sandbox.activeEntityZone || "none"}<br/><br/>
      ${getSandboxZoneMapRead(state)}
    </div>
  </div>

  <div class="card">
    <strong>Gameplay Inputs</strong>
    <div class="small">${sandboxCtx.inputRouter.getGameplayLegend()}</div>
  </div>

  <div class="card">
    <strong>Validation Status</strong>
    <div class="small">
      ${validationChecks.length
        ? validationChecks.map(c => `${c.status === "pass" ? "✓" : "○"} ${c.area}: ${c.criterion}`).join("<br/>")
        : "No validation run yet."}
    </div>
  </div>

  <div class="card">
    <strong>Sandbox Test Matrix</strong>
    <div class="small">
      ${state.sandbox.testMatrix.map(row => {
        const mark =
          row.status === "pass" ? "✓" :
          row.status === "active" ? "◐" :
          "○";
        return `${mark} ${row.label}`;
      }).join("<br/>")}
    </div>
  </div>
</div>

            <div class="card">
              <strong>Material Family Detail</strong>
              <div class="small">
                Focus family: ${state.sandbox.materialFocus}<br/>
                Available families: ${[...new Set(materials.map(m => m.family))].join(" · ") || "None"}<br/>
                Material uses:<br/>
                ${materials.map(m => `- ${m.materialName}: ${m.use}`).join("<br/>") || "No material use data."}
              </div>
            </div>

            <div class="card">
              <strong>Quadrant-Specific Material Read</strong>
              <div class="small">
                ${selectedMaterial
                  ? `Selected material: ${selectedMaterial.materialName}<br/><br/>${getQuadrantMaterialRecommendation(state.session.stageId, selectedMaterial.family)}`
                  : "Select a material to see how well it fits the current quadrant identity."}
              </div>
            </div>

            <div class="card">
              <strong>Preset / Spawn State</strong>
              <div class="small">
                Active preset: ${state.session.activePresetId || "None"}<br/>
                Spawned set: ${state.sandbox.spawnedSet}<br/>
                Material focus: ${state.sandbox.materialFocus}<br/>
                Spawn meaning: ${state.sandbox.spawnMeaning}
              </div>
            </div>

            <div class="card">
              <strong>Spawn Result Read</strong>
              <div class="small">
                Current spawn result should be interpreted as a testing condition, not canon content.<br/><br/>
                Read: ${state.sandbox.spawnMeaning}
              </div>
            </div>

            <div class="card">
              <strong>Interpretation Layer</strong>
              <div class="small">
                ${getSandboxInterpretationRead(state)}
              </div>
            </div>

            <div class="card">
              <strong>Combined Result</strong>
              <div class="small">
                ${getCombinedSandboxResult(state)}
              </div>
            </div>

            <div class="card">
              <strong>Preset Outcome</strong>
              <div class="small">${state.sandbox.presetOutcome}</div>
            </div>

            <div class="card">
              <strong>State Profile</strong>
              <div class="small">
                Pressure: ${state.sandbox.stateProfile.pressure}<br/>
                Density: ${state.sandbox.stateProfile.density}<br/>
                Contradiction: ${state.sandbox.stateProfile.contradiction}<br/>
                Synthesis: ${state.sandbox.stateProfile.synthesis}
              </div>
            </div>

            <div class="card">
              <strong>Gameplay Inputs</strong>
              <div class="small">${sandboxCtx.inputRouter.getGameplayLegend()}</div>
            </div>

            <div class="card">
              <strong>Validation Status</strong>
              <div class="small">
                ${validationChecks.length
                  ? validationChecks.map(c => `${c.status === "pass" ? "✓" : "○"} ${c.area}: ${c.criterion}`).join("<br/>")
                  : "No validation run yet."}
              </div>
            </div>

            <div class="card">
              <strong>Sandbox Test Matrix</strong>
              <div class="small">
                ${state.sandbox.testMatrix.map(row => {
                  const mark =
                    row.status === "pass" ? "✓" :
                    row.status === "active" ? "◐" :
                    "○";
                  return `${mark} ${row.label}`;
                }).join("<br/>")}
              </div>
            </div>
          </div>
        </div>

        <div class="hud-overlay">
          <div class="hud-box">
            <strong>HUD Modules Visible</strong>
            <div class="small">${hudModules.map(m => m.moduleName).join(" · ")}</div>
          </div>

          <div class="hud-box">
            <strong>Player State</strong>
            <div class="kv">
              <div class="k">Core State</div><div>${state.player.core.state}</div>
              <div class="k">Burden</div><div>${state.player.core.burden}</div>
              <div class="k">Relation Load</div><div>${state.player.core.relationLoad}</div>
              <div class="k">Time State</div><div>${state.sandbox.timeState}</div>
            </div>
          </div>

          <div class="hud-box ${warnings.length ? "" : "hidden"}">
            <strong>Warnings</strong>
            <div class="small">${warnings.join("<br/>")}</div>
          </div>
        </div>
      </section>

      <section class="panel stack">
        <div>
          <h2>Sandbox Detail</h2>
          <div class="subtle">Use this lane for experiments and support systems.</div>
        </div>

        <div class="list-item">
          <strong>Sandbox Checklist</strong>
          <div class="small">
            ${checklist.join("<br/>")}
          </div>
        </div>

        <div class="list-item">
          <strong>Checklist Readiness</strong>
          <div class="small">
            Passed: ${checklistPassed} / ${(state.sandbox.testMatrix || []).length}<br/>
            Status: ${checklistPassed === (state.sandbox.testMatrix || []).length ? "Ready for sandbox review" : "Still in progress"}
          </div>
        </div>

        <div class="list-item">
          <strong>Spawn-Result Checklist</strong>
          <div class="small">
            ${spawnChecklist.join("<br/>")}
          </div>
        </div>

        <div class="list-item">
          <strong>Spawn-Result Readiness</strong>
          <div class="small">
            Passed: ${spawnChecklistPassed} / 3<br/>
            Status: ${spawnChecklistPassed === 3 ? "Ready for spawn/material review" : "Still in progress"}
          </div>
        </div>

        <div class="list-item">
          <strong>Available Presets</strong>
          <div class="small">${presets.map(p => p.presetName).join(" · ")}</div>
        </div>

        <div class="list-item">
          <strong>Available Dev Tools</strong>
          <div class="small">${tools.map(t => t.toolName).join(" · ")}</div>
        </div>

        <div class="list-item">
          <strong>Last Dev Action</strong>
          <div class="small">${state.debug.lastDevAction || "none"}</div>
        </div>

        <div class="list-item">
          <strong>Validation Summary</strong>
          <div class="small">${state.debug.lastValidationSummary || "Not run yet."}</div>
        </div>

       <div class="list-item">
  <strong>Validation Summary</strong>
  <div class="small">${state.debug.lastValidationSummary || "Not run yet."}</div>
</div>

<div class="list-item">
  <strong>Sandbox Snapshots</strong>
  <div class="list">
    ${snapshots.map(slot => `
      <div class="list-item">
        <strong>${slot.label}</strong>
        <div class="small">${slot.data ? "Saved condition available" : "Empty slot"}</div>
        <div class="row">
          <button data-save-snapshot="${slot.slotId}">Save</button>
          <button data-load-snapshot="${slot.slotId}" ${slot.data ? "" : "disabled"}>Load</button>
          <button data-clear-snapshot="${slot.slotId}" ${slot.data ? "" : "disabled"}>Clear</button>
        </div>
      </div>
    `).join("")}
  </div>
</div>

<div class="stack">
  <h3>Presets</h3>
  <div class="list">
   ${presets.map(p => {
  const read = getPresetTestingRead(p.presetId);
  return `
    <div class="list-item preset-card ${state.session.activePresetId === p.presetId ? "active-preset" : ""}">
      <strong>${p.presetName}</strong>
      <div class="small">
        Quadrants: ${(p.quadrantsUsed || []).join(", ")}<br/>
        Purpose: ${read.purpose}<br/>
        Stress: ${read.stress}<br/>
        Look for: ${read.lookFor}
      </div>
      <button data-preset="${p.presetId}" class="${state.session.activePresetId === p.presetId ? "active-control" : ""}">
        ${state.session.activePresetId === p.presetId ? "Active" : "Launch"}
      </button>
    </div>
  `;
}).join("")} 
  </div>
</div> 
      </section>
    </section>
  `;

  document.getElementById("back-menu").onclick = renderMenu;

  app.querySelectorAll("[data-stage]").forEach((btn) => {
  btn.onclick = () => {
    sandboxCtx.stageManager.loadStage(btn.dataset.stage);
    sandboxCtx.cameraSystem.setCameraMode(
      sandboxCtx.stageManager.getDefaultCameraForCurrentStage()
    );
    applySandboxQuadrantIdentity(btn.dataset.stage);
    clearSandboxEntityFocus();
    renderSandbox();
  };
});

  app.querySelectorAll("[data-camera]").forEach((btn) => {
    btn.onclick = () => {
      sandboxCtx.cameraSystem.setCameraMode(btn.dataset.camera);
      sandboxCtx.stateManager.setRecommendation(
        "Check whether this camera helps or harms the current quadrant read."
      );
      sandboxCtx.stateManager.updateTestMatrix({
        "Camera usefulness": "active",
      });
      renderSandbox();
    };
  });

  app.querySelectorAll("[data-hud]").forEach((btn) => {
    btn.onclick = () => {
      sandboxCtx.hudSystem.setHUDMode(btn.dataset.hud);
      sandboxCtx.stateManager.setRecommendation(
        "Check whether the chosen HUD mode improves clarity or creates clutter."
      );
      sandboxCtx.stateManager.updateTestMatrix({
        "HUD usefulness": "active",
      });
      renderSandbox();
    };
  });

  app.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.onclick = () => {
      sandboxCtx.scenarioController.launchPreset(btn.dataset.preset);
      renderSandbox();
    };
  });

  app.querySelectorAll("[data-material]").forEach((btn) => {
    btn.onclick = () => {
      const material = materials.find((m) => m.materialId === btn.dataset.material);
      if (!material) return;
      applySandboxMaterialFocus(material);
      renderSandbox();
    };
  });

  app.querySelectorAll("[data-entity]").forEach((btn) => {
  btn.onclick = () => {
    const entity = entities.find((e) => e.entityId === btn.dataset.entity);
    if (!entity) return;
    applySandboxEntityFocus(entity);
    renderSandbox();
  };
});

app.querySelectorAll("[data-clear-entity]").forEach((btn) => {
  btn.onclick = () => {
    clearSandboxEntityFocus();
    renderSandbox();
  };
});

app.querySelectorAll("[data-entity-zone]").forEach((btn) => {
  btn.onclick = () => {
    applySandboxEntityZone(btn.dataset.entityZone);
    renderSandbox();
  };
});

app.querySelectorAll("[data-entity-count]").forEach((btn) => {
  btn.onclick = () => {
    applySandboxEntityCount(Number(btn.dataset.entityCount));
    renderSandbox();
  };
});

app.querySelectorAll("[data-nutrient]").forEach((btn) => {
  btn.onclick = () => {
    const nutrient = nutrients.find((n) => n.nutrientId === btn.dataset.nutrient);
    if (!nutrient) return;
    applySandboxNutrientFocus(nutrient);
    renderSandbox();
  };
});

app.querySelectorAll("[data-clear-nutrient]").forEach((btn) => {
  btn.onclick = () => {
    clearSandboxNutrientFocus();
    renderSandbox();
  };
});

app.querySelectorAll("[data-stage-zone]").forEach((btn) => {
  btn.onclick = () => {
    applySandboxEntityZone(btn.dataset.stageZone);
    renderSandbox();
  };
});

app.querySelectorAll("[data-nutrient-zone]").forEach((btn) => {
  btn.onclick = () => {
    applySandboxNutrientStagePlacement(btn.dataset.nutrientZone);
    renderSandbox();
  };
});

app.querySelectorAll("[data-material-zone]").forEach((btn) => {
  btn.onclick = () => {
    applySandboxMaterialStagePlacement(btn.dataset.materialZone);
    renderSandbox();
  };
});

app.querySelectorAll("[data-save-snapshot]").forEach((btn) => {
  btn.onclick = () => {
    saveSandboxSnapshot(btn.dataset.saveSnapshot);
    renderSandbox();
  };
});

app.querySelectorAll("[data-load-snapshot]").forEach((btn) => {
  btn.onclick = () => {
    loadSandboxSnapshot(btn.dataset.loadSnapshot);
    renderSandbox();
  };
});

app.querySelectorAll("[data-clear-snapshot]").forEach((btn) => {
  btn.onclick = () => {
    clearSandboxSnapshot(btn.dataset.clearSnapshot);
    renderSandbox();
  };
});


  app.querySelectorAll("[data-devtool]").forEach((btn) => {
    btn.onclick = () => {
      const toolId = btn.dataset.devtool;

      if (toolId === "DEV-008") {
        const results = sandboxCtx.validators.runValidation();
        const fails = results.filter((r) => r.status === "fail");
        sandboxCtx.stateManager.getState().debug.lastValidationSummary =
          fails.length ? `${fails.length} issue(s)` : "All validation checks passed.";
        if (!fails.length) {
          sandboxCtx.stateManager.pushWarning("Validation passed.");
          sandboxCtx.stateManager.updateTestMatrix({
            "Stage readability": "pass",
            "Material clarity": "pass",
            "HUD usefulness": "pass",
            "Camera usefulness": "pass",
            "Preset effect clarity": "pass",
          });
        }
      } else if (toolId === "DEV-006") {
        if (sandboxCtx.timeController.paused) {
          sandboxCtx.timeController.resume();
        } else {
          sandboxCtx.timeController.pause();
        }
      }

      sandboxCtx.devPanel.executeTool(toolId);
      renderSandbox();
    };
  });
}

renderMenu();
