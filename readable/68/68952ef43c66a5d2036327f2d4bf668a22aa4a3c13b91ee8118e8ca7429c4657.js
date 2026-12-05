import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class LightingBlendSystem {
  constructor(scene, sandboxState) {
    this.scene = scene;
    this.state = sandboxState;
    this.ambient = new THREE.AmbientLight(0xffffff, 0.8);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.1);
    this.sun.position.set(28, 40, 18);
    scene.add(this.ambient, this.sun);
    scene.fog = new THREE.Fog(0x081321, 120, 260);
  }

  apply(weights, quadrants) {
    let ambient = 0.6;
    let fog = 0.1;
    let color = { r: 8, g: 19, b: 33 };

    for (const quad of quadrants) {
      const light = this.state.data.index.lightingById[quad.lightingId];
      const w = weights[quad.id] || 0;
      if (!light) continue;
      ambient += (light.ambient || 0) * w * 0.6;
      fog += (light.fog || 0) * w * 0.4;
      const c = hexToRgb(light.colorHex || "#081321");
      color.r += c.r * w * 0.45;
      color.g += c.g * w * 0.45;
      color.b += c.b * w * 0.45;
    }

    this.ambient.intensity = ambient;
    const fogHex = rgbToHex(color.r, color.g, color.b);
    this.scene.background = new THREE.Color(fogHex);
    this.scene.fog.color = new THREE.Color(fogHex);
    this.scene.fog.near = 100;
    this.scene.fog.far = 230 - fog * 60;
  }
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) };
}
function rgbToHex(r,g,b) {
  return `#${[r,g,b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2,"0")).join("")}`;
}
