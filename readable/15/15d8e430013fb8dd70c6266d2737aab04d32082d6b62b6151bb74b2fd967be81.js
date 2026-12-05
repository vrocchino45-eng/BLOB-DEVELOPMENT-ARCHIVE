import * as THREE from "three";

export class SurfaceArena {
  build() {
    const objects = [];

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(420, 80),
      new THREE.MeshStandardMaterial({
        color: 0x152533,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    objects.push(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(300, 8, 12, 80),
      new THREE.MeshStandardMaterial({
        color: 0x2a4559,
        emissive: 0x163447,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.45
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 4;
    objects.push(ring);

    const hemi = new THREE.HemisphereLight(0xaedfff, 0x071019, 1.2);
    objects.push(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(180, 220, 140);
    objects.push(dir);

    return objects;
  }
}
