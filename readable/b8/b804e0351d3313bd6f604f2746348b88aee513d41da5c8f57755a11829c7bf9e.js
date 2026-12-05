import { IntroFallState } from "./IntroFallState.js";
import { TitleScreen } from "../ui/TitleScreen.js";
import { StartupFlowRegistry } from "../authored/flow/StartupFlowRegistry.js";
import { StartupCameraRegistry } from "../authored/camera/StartupCameraRegistry.js";

export class TitleState {
  constructor(game) {
    this.game = game;
    this.screen = new TitleScreen();
  }

  enter() {
    const titleData = StartupFlowRegistry.title;
    const cam = StartupCameraRegistry.title;

    this.game.camera.position.set(
      cam.position.x,
      cam.position.y,
      cam.position.z
    );
    this.game.camera.lookAt(
      cam.lookAt.x,
      cam.lookAt.y,
      cam.lookAt.z
    );

    this.screen.show(titleData.title, titleData.subtitle);
    this.game.hud.setStage(titleData.title, titleData.subtitle);
  }

  exit() {
    this.screen.hide();
  }

  update() {
    if (this.game.input.wasPressed("Enter")) {
      this.game.stateManager.change(new IntroFallState(this.game));
    }
  }
}
