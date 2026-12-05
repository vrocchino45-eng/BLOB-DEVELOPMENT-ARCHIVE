export class AbilitySystem {
  constructor(app) { this.app = app; }

  update(dt) {
    const a = this.app;
    a.abilityState.pulseCooldown = Math.max(0, a.abilityState.pulseCooldown - dt);
    a.abilityState.bladeCooldown = Math.max(0, a.abilityState.bladeCooldown - dt);

    const pulsePressed = a.justPressed.has("Digit5") || a.gamepadPulsePressed;
    const bladePressed = a.justPressed.has("Digit4") || a.gamepadBladePressed;

    if (pulsePressed && a.abilityState.pulseCooldown <= 0) {
      a.abilityState.pulseCooldown = 1.2;
      a.vfxSystem.spawnPulse();
    }

    if (bladePressed && a.abilityState.bladeCooldown <= 0) {
      a.abilityState.bladeCooldown = 0.45;
      a.vfxSystem.spawnBlade();
    }
  }
}
