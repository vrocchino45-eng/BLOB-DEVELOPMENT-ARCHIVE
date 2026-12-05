export class RenderSystem {
  constructor(scene, renderer, camera) {
    this.scene = scene;
    this.renderer = renderer;
    this.camera = camera;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
