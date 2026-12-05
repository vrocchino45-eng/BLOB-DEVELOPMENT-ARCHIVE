import { SandboxGameplayInputRegistry } from "../../authored/registries/SandboxGameplayInputRegistry.js";

export class SandboxInputRouter {
  getGameplayLegend() {
    return SandboxGameplayInputRegistry.map(i => `${i.defaultInput}: ${i.actionName}`).join(" · ");
  }
}
