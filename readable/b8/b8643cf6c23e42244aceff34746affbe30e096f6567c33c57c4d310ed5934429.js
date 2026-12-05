import { SandboxApp } from "./SandboxApp.js";

const root = document.querySelector("#app");

if (!root) {
  throw new Error("Missing #app mount element");
}

const app = new SandboxApp(root);
app.init();