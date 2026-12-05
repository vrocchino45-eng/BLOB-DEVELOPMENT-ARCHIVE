import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class MaterialBlendSystem {
  constructor(sandboxState) {
    this.state = sandboxState;
  }

  getRegionColor(materialId, regionId = null) {
    const data = this.state.data;
    const material = data.index.materialsById?.[materialId] || null;
    const region = regionId ? data.index.regionsById?.[regionId] || null : null;

    const colorHex = material?.colorHex || region?.colorHex || "#5f86b3";
    return new THREE.Color(colorHex);
  }

  blend(weights, quadrants) {
    const blendedGround = new THREE.Color(0x22374a);
    const blendedFog = new THREE.Color(0x081321);

    let total = 0;

    quadrants.forEach((quad) => {
      const weight = weights[quad.id] ?? 0;
      if (weight <= 0) return;

      const regionColor = this.getRegionColor(quad.materialId, quad.regionId);
      const intensity = Math.max(0.1, Number(quad.visualIntensity ?? 1));

      blendedGround.lerp(regionColor, clamp(weight * 0.62 * intensity, 0, 1));
      blendedFog.lerp(regionColor, clamp(weight * 0.18 * intensity, 0, 1));
      total += weight;
    });

    if (total <= 0) {
      return {
        groundColor: new THREE.Color(0x22374a),
        fogColor: new THREE.Color(0x081321)
      };
    }

    return {
      groundColor: blendedGround,
      fogColor: blendedFog
    };
  }

  getTerrainPixelColor(weights, quadrants) {
    const out = new THREE.Color(0x18283a);

    quadrants.forEach((quad) => {
      const weight = weights[quad.id] ?? 0;
      if (weight <= 0) return;

      const intensity = Math.max(0.1, Number(quad.visualIntensity ?? 1));
      const c = this.getRegionColor(quad.materialId, quad.regionId);
      out.r += c.r * weight * 0.88 * intensity;
      out.g += c.g * weight * 0.88 * intensity;
      out.b += c.b * weight * 0.88 * intensity;
    });

    out.r = clamp(out.r, 0, 1);
    out.g = clamp(out.g, 0, 1);
    out.b = clamp(out.b, 0, 1);

    return out;
  }
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}