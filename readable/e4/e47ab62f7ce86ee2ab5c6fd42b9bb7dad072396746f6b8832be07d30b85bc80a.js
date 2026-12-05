import { SandboxCameraRegistry } from "../../authored/registries/SandboxCameraRegistry.js";

export class SandboxCameraSystem {
  constructor({ stateManager } = {}) {
    this.stateManager = stateManager;
    this.activeCameraId = "CAM-002";
  }

  setCameraMode(cameraId) {
    this.activeCameraId = cameraId;
    if (this.stateManager) this.stateManager.getState().session.cameraModeId = cameraId;
    return this.getActiveCamera();
  }

  getActiveCamera() {
    return SandboxCameraRegistry.find(c => c.cameraId === this.activeCameraId) ?? null;
  }
}
