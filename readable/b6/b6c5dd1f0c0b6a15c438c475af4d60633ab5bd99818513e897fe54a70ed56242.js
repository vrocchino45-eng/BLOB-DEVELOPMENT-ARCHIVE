import { GameApp } from "../orchestration/GameApp.js";

const canvas = document.getElementById("gameCanvas");

const app = new GameApp({
  canvas,
  ui: {
    stageNameEl: document.getElementById("stageName"),
    objectiveTextEl: document.getElementById("objectiveText"),
    hintTextEl: document.getElementById("hintText")
  }
});

app.start();
window.__BLOB_APP__ = app;
