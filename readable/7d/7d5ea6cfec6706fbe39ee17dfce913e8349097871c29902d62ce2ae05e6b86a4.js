import { ChamberRegistry } from "../authored/registries/ChamberRegistry.js";
import { ChamberRulesRegistry } from "../authored/registries/ChamberRulesRegistry.js";
import { RouteRegistry } from "../authored/registries/RouteRegistry.js";
import { BuildMatrixRegistry } from "../authored/registries/BuildMatrixRegistry.js";
import { ChapterBeatRegistry } from "../authored/registries/ChapterBeatRegistry.js";
import { CinematicTriggerRegistry } from "../authored/registries/CinematicTriggerRegistry.js";

function assert(condition, message) {
  if (!condition) throw new Error(`[ProjectIntegrity] ${message}`);
}

function validateChambers() {
  for (const [id, chamber] of Object.entries(ChamberRegistry)) {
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
      assert(!!ChamberRegistry[exit.targetStageId], `${id} exit points to unknown chamber ${exit.targetStageId}`);
    }
  }
}
function validateRules() { for (const id of Object.keys(ChamberRegistry)) assert(!!ChamberRulesRegistry[id], `Missing chamber rule entry for ${id}`); }
function validateRoutes() { for (const [routeId, route] of Object.entries(RouteRegistry)) { assert(Array.isArray(route), `Route ${routeId} must be an array`); route.forEach((id)=>assert(!!ChamberRegistry[id], `Route ${routeId} references unknown chamber ${id}`)); } }
function validateBuildMatrix() { for (const [versionId, version] of Object.entries(BuildMatrixRegistry)) { for (const [actId, route] of Object.entries(version)) { assert(Array.isArray(route), `${versionId}.${actId} must be an array`); route.forEach((id)=>assert(!!ChamberRegistry[id], `${versionId}.${actId} references unknown chamber ${id}`)); } } }
function validateBeats() { for (const [id, beats] of Object.entries(ChapterBeatRegistry)) { assert(!!ChamberRegistry[id], `ChapterBeatRegistry references unknown chamber ${id}`); assert(Array.isArray(beats), `${id} beats must be an array`);} }
function validateCinematics() { for (const [id, triggers] of Object.entries(CinematicTriggerRegistry)) { assert(!!ChamberRegistry[id], `CinematicTriggerRegistry references unknown chamber ${id}`); assert(Array.isArray(triggers), `${id} cinematic triggers must be an array`);} }

export function validateProjectIntegrity() {
  validateChambers(); validateRules(); validateRoutes(); validateBuildMatrix(); validateBeats(); validateCinematics();
  return true;
}
