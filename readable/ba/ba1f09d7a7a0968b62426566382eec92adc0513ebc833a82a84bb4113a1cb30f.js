import { SandboxApp } from "./sandbox/SandboxApp.js";

const mount = document.getElementById("app");
const app = new SandboxApp(mount);
app.init();
window.__BLOB_SANDBOX__ = app;
