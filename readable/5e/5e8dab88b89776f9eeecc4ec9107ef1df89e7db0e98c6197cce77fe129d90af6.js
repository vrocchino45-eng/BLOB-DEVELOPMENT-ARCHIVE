export class OrbiterNarrativeSystem {
  constructor(app) { this.app = app; }

  update() {
    const a = this.app;
    if (!a.stage || !a.nearestEntity) return;
    if (a.progressionSystem.hasSeenOrbiterPresence()) return;
    const eligible = a.stage.id === "hub_chamber" || a.stage.id === "aperture_fields";
    if (!eligible) return;
    if (a.nearestEntity.distance < 180) {
      a.progressionSystem.setOrbiterPresenceSeen();
      a.memoryLogSystem.pushEntry("Orbiter Presence", "A nearby organism does not read as local chamber debris. Something more persistent is beginning to witness you.");
    }
  }
}
