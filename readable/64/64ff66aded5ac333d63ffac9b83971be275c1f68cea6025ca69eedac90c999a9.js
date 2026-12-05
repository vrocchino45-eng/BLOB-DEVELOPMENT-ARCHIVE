import { V2ChamberRegistry } from "../authored/variants/V2/chambers/V2ChamberRegistry.js";
import { V2ChamberRulesRegistry } from "../authored/variants/V2/rules/V2ChamberRulesRegistry.js";
import { V2RouteRegistry } from "../authored/variants/V2/routes/V2RouteRegistry.js";
import { V2ChapterBeatRegistry } from "../authored/variants/V2/beats/V2ChapterBeatRegistry.js";
import { V2CinematicTriggerRegistry } from "../authored/variants/V2/cinematics/V2CinematicTriggerRegistry.js";
import { ChamberRegistry } from "../authored/registries/ChamberRegistry.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[V2Integrity] ${message}`);
  }
}

function validateV2Chambers() {
  for (const [id, chamber] of Object.entries(V2ChamberRegistry)) {
    assert(chamber.id === id, `Chamber id mismatch for ${id}`);
    assert(chamber.world && typeof chamber.world.width === "number" && typeof chamber.world.height === "number", `${id} missing valid world`);
    assert(chamber.playerSpawn && typeof chamber.playerSpawn.x === "number" && typeof chamber.playerSpawn.y === "number", `${id} missing valid playerSpawn`);
    assert(chamber.objective && typeof chamber.objective.text === "string", `${id} missing objective text`);
    assert(Array.isArray(chamber.exits), `${id} exits must be an array`);
    assert(Array.isArray(chamber.nutrients), `${id} nutrients must be an array`);
    assert(Array.isArray(chamber.entities), `${id} entities must be an array`);
    assert(Array.isArray(chamber.relics || []), `${id} relics must be an array if present`);

    for (const exit of chamber.exits) {
      assert(typeof exit.targetStageId === "string", `${id} has exit missing targetStageId`);
      const knownTarget = !!V2ChamberRegistry[exit.targetStageId] || !!ChamberRegistry[exit.targetStageId];
      assert(knownTarget, `${id} exit points to unknown chamber ${exit.targetStageId}`);
    }
  }
}

function validateV2Rules() {
  for (const chamberId of Object.keys(V2ChamberRegistry)) {
    assert(!!V2ChamberRulesRegistry[chamberId], `Missing V2 rule entry for ${chamberId}`);
  }
}

function validateV2Routes() {
  for (const [routeId, route] of Object.entries(V2RouteRegistry)) {
    assert(Array.isArray(route), `Route ${routeId} must be an array`);
    for (const chamberId of route) {
      const known = !!V2ChamberRegistry[chamberId] || !!ChamberRegistry[chamberId];
      assert(known, `Route ${routeId} references unknown chamber ${chamberId}`);
    }
  }
}

function validateV2Beats() {
  for (const [chamberId, beats] of Object.entries(V2ChapterBeatRegistry)) {
    assert(!!V2ChamberRegistry[chamberId], `V2 beats reference unknown V2 chamber ${chamberId}`);
    assert(Array.isArray(beats), `${chamberId} beats must be an array`);

    for (const beat of beats) {
      assert(typeof beat.id === "string", `${chamberId} beat missing id`);
      assert(typeof beat.title === "string", `${chamberId} beat missing title`);
      assert(typeof beat.text === "string", `${chamberId} beat missing text`);
    }
  }
}

function validateV2Cinematics() {
  for (const [chamberId, triggers] of Object.entries(V2CinematicTriggerRegistry)) {
    assert(!!V2ChamberRegistry[chamberId], `V2 cinematics reference unknown V2 chamber ${chamberId}`);
    assert(Array.isArray(triggers), `${chamberId} cinematic triggers must be an array`);

    for (const trigger of triggers) {
      assert(typeof trigger.id === "string", `${chamberId} cinematic trigger missing id`);
      assert(typeof trigger.type === "string", `${chamberId} cinematic trigger missing type`);
      assert(typeof trigger.title === "string", `${chamberId} cinematic trigger missing title`);
      assert(typeof trigger.text === "string", `${chamberId} cinematic trigger missing text`);
    }
  }
}

export function validateV2Content() {
  validateV2Chambers();
  validateV2Rules();
  validateV2Routes();
  validateV2Beats();
  validateV2Cinematics();
  return true;
}
