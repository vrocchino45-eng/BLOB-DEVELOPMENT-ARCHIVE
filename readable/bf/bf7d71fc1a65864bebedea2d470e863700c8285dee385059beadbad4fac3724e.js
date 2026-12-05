import { ChamberRegistry } from "../authored/registries/ChamberRegistry.js";

export function validateAuthoredContent() {
  for (const [id, chamber] of Object.entries(ChamberRegistry)) {
    if (!chamber.id) throw new Error(`Chamber ${id} missing id`);
    if (!chamber.world) throw new Error(`Chamber ${id} missing world`);
    if (!chamber.playerSpawn) throw new Error(`Chamber ${id} missing playerSpawn`);
    if (!Array.isArray(chamber.exits)) throw new Error(`Chamber ${id} exits must be array`);
  }
}
