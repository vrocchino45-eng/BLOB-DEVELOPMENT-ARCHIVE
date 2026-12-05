import { StoryStageManager } from "./stage/StoryStageManager.js";
import { StoryTraversalManager } from "./stage/StoryTraversalManager.js";
import { StoryObjectiveSystem } from "./objectives/StoryObjectiveSystem.js";
import { StoryExitSystem } from "./exits/StoryExitSystem.js";
import { StoryCameraSystem } from "./camera/StoryCameraSystem.js";

let storyCtx = null;

function createInitialSession() {
  return {
    chamberId: "CH-A1-001",
    visitedChambers: ["CH-A1-001"],
    collectedNutrients: [],
    interactedEntities: [],
    completedObjectives: [],
    arrivalState: "You awaken inside the first protected chamber. Read the space as safe, intimate, and foundational.",
    lastMessage: "Story initialized at Surface Wake.",
    traversal: {
      activeChamberId: null,
      byChamber: {},
    },
  };
}

function buildStoryContext(session = createInitialSession()) {
  const ctx = {
    session,
    stageManager: new StoryStageManager(),
    traversalManager: new StoryTraversalManager(),
    objectiveSystem: new StoryObjectiveSystem(),
    exitSystem: new StoryExitSystem(),
    cameraSystem: new StoryCameraSystem(),
  };

  ctx.stageManager.loadChamber(ctx.session.chamberId);
  ctx.traversalManager.ensureTraversalState(ctx.session, ctx.session.chamberId);

  return ctx;
}

export function initStory() {
  storyCtx = buildStoryContext();
  return storyCtx;
}

export function getStoryContext() {
  return storyCtx;
}

export function resetStory() {
  storyCtx = buildStoryContext();
  return storyCtx;
}

export function transitionStoryChamber(nextChamberId) {
  if (!storyCtx) return null;

  const nextChamber = storyCtx.stageManager.getChamber(nextChamberId);
  if (!nextChamber) {
    storyCtx.session.lastMessage = `Invalid chamber transition attempted: ${nextChamberId}`;
    return null;
  }

  storyCtx.session.chamberId = nextChamberId;

  if (!storyCtx.session.visitedChambers.includes(nextChamberId)) {
    storyCtx.session.visitedChambers.push(nextChamberId);
  }

  storyCtx.stageManager.loadChamber(nextChamberId);
  storyCtx.traversalManager.ensureTraversalState(
    storyCtx.session,
    storyCtx.session.chamberId
  );

  storyCtx.session.arrivalState =
    nextChamber.arrivalRead ||
    `Entered ${nextChamber.chamberName}.`;

  storyCtx.session.lastMessage = `Transitioned to ${nextChamber.chamberName}.`;

  syncStoryObjectives();
  return nextChamber;
}

export function collectStoryNutrient(nutrientId) {
  if (!storyCtx) return false;

  const nutrients = storyCtx.stageManager.getNutrients(storyCtx.session.chamberId);
  const nutrient = nutrients.find((item) => item.nutrientId === nutrientId);

  if (!nutrient) {
    storyCtx.session.lastMessage = `Nutrient not found in current chamber: ${nutrientId}`;
    return false;
  }

  if (!storyCtx.session.collectedNutrients.includes(nutrientId)) {
    storyCtx.session.collectedNutrients.push(nutrientId);
    storyCtx.session.lastMessage = `Collected nutrient: ${nutrient.nutrientType}.`;
  } else {
    storyCtx.session.lastMessage = `Nutrient already collected: ${nutrient.nutrientType}.`;
  }

  syncStoryObjectives();
  return true;
}

export function interactStoryEntity(entityId) {
  if (!storyCtx) return false;

  const entities = storyCtx.stageManager.getEntities(storyCtx.session.chamberId);
  const entity = entities.find((item) => item.entityId === entityId);

  if (!entity) {
    storyCtx.session.lastMessage = `Entity not found in current chamber: ${entityId}`;
    return false;
  }

  if (!storyCtx.session.interactedEntities.includes(entityId)) {
    storyCtx.session.interactedEntities.push(entityId);
    storyCtx.session.lastMessage = `Interacted with entity: ${entity.entityType}.`;
  } else {
    storyCtx.session.lastMessage = `Entity already interacted with: ${entity.entityType}.`;
  }

  syncStoryObjectives();
  return true;
}

export function triggerStoryPulse() {
  if (!storyCtx?.traversalManager) return null;

  const chamberId = storyCtx.session.chamberId;
  const result = storyCtx.traversalManager.triggerPulse(storyCtx.session, chamberId);

  if (!result) {
    storyCtx.session.lastMessage = "Pulse failed: no active traversal chamber.";
    return null;
  }

  const parts = [];

  if (result.hitGate) {
    parts.push("Pulse struck the chamber gate.");
  }

  if (result.hitEntityIds.length) {
    parts.push(`Pulse touched entity ${result.hitEntityIds.join(", ")}.`);
  }

  if (result.hitNutrientIds.length) {
    parts.push(`Pulse touched nutrient ${result.hitNutrientIds.join(", ")}.`);
  }

  if (!parts.length) {
    parts.push("Pulse moved through the chamber, but found no immediate response.");
  }

  storyCtx.session.lastMessage = parts.join(" ");
  storyCtx.session.lastPulse = result;

  return result;
}


export function syncStoryObjectives() {
  if (!storyCtx) return [];

  const chamberId = storyCtx.session.chamberId;
  const completedForChamber =
    storyCtx.objectiveSystem.getCompletedObjectivesForChamber(
      chamberId,
      storyCtx.session
    );

  completedForChamber.forEach((objectiveId) => {
    if (!storyCtx.session.completedObjectives.includes(objectiveId)) {
      storyCtx.session.completedObjectives.push(objectiveId);
    }
  });

  return storyCtx.session.completedObjectives;
}