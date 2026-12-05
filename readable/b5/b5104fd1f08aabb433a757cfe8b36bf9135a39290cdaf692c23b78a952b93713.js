import { loadSandboxData } from "./sandbox/SandboxLoader.js";
import { SandboxState } from "./sandbox/SandboxState.js";
import { SandboxApp } from "./sandbox/SandboxApp.js";

const data = await loadSandboxData();
const state = new SandboxState(data);

const app = new SandboxApp(
  document.getElementById("world-root"),
  document.getElementById("builder-root"),
  document.getElementById("hud-root"),
  state
);

app.init();