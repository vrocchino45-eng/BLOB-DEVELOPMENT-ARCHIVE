import * as THREE from "three";
import { Time } from "./Time.js";

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.time = new Time();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050b12);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      5000
    );
    this.camera.position.set(0, 120, 220);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.updateFn = null;
    this.renderFn = null;

    window.addEventListener("resize", () => this.resize());
    this.resize();
  }

  setUpdate(fn) {
    this.updateFn = fn;
  }

  setRender(fn) {
    this.renderFn = fn;
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  start() {
    const tick = () => {
      const { dt, elapsed } = this.time.tick();

      if (this.updateFn) this.updateFn(dt, elapsed);
      if (this.renderFn) this.renderFn();

      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }
}
