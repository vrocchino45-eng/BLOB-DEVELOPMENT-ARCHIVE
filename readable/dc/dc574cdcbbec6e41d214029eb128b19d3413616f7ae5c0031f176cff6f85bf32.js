
import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";
export class LightingBlendSystem {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.ambient = new THREE.AmbientLight(0x88aaff, 1.1);
    this.key = new THREE.DirectionalLight(0xbfe4ff, 1.25);
    this.key.position.set(16, 22, 10);
    this.rim = new THREE.DirectionalLight(0x9ffff2, 0.5);
    this.rim.position.set(-10, 8, -16);
    scene.add(this.ambient, this.key, this.rim);
  }
  apply(weights, zones) {
    const dominantId = Object.entries(weights || {}).sort((a,b)=>b[1]-a[1])[0]?.[0];
    const zone = (zones || []).find((z)=>z.id===dominantId) || zones?.[0];
    if (!zone) return;
    const c = zone.visualIntensity || 1;
    this.ambient.intensity = 0.85 + c * 0.25;
    this.key.intensity = 1.0 + c * 0.25;
    this.rim.intensity = 0.35 + c * 0.18;
  }
}
