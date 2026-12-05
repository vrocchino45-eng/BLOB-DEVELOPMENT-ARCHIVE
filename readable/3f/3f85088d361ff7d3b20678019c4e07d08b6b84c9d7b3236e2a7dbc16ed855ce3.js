export class ChapterBeatSystem {
  constructor(app) {
    this.app = app;
  }

  onStageLoaded(stageId) {
    const beats = this.app.versionResolver?.getChapterBeats(stageId) || [];

    for (const beat of beats) {
      const beatKey = `${stageId}:${beat.id}`;
      if (this.app.progressionSystem.hasSeenBeat(beatKey)) continue;

      this.app.progressionSystem.markBeatSeen(beatKey);
      this.app.memoryLogSystem.pushEntry(beat.title, beat.text);
    }
  }
}
