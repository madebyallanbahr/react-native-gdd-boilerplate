import * as THREE from 'three';

/** Soft contact shadow, drawn once as a small gradient. */
export function shade(
  width: number,
  depth: number,
  strength: number,
  solid = 0.35,
) {
  const n = 32;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [u, v] = [(x / (n - 1)) * 2 - 1, (y / (n - 1)) * 2 - 1];
      const r = (Math.abs(u) ** 3 + Math.abs(v) ** 3) ** (1 / 3);
      const a = 1 - Math.min(1, Math.max(0, (r - solid) / (1 - solid)));
      data.set(
        [24, 12, 6, a * a * (3 - 2 * a) * strength * 255],
        (y * n + x) * 4,
      );
    }
  const map = new THREE.DataTexture(data, n, n);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  return mesh;
}

/** Warm light added over what is behind it. */
export function glow(width: number, depth: number) {
  const n = 48;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [u, v] = [(x / (n - 1)) * 2 - 1, (y / (n - 1)) * 2 - 1];
      const k = Math.max(0, 1 - Math.hypot(u, v)) ** 1.8;
      data.set([255 * k, 176 * k, 88 * k, 255], (y * n + x) * 4);
    }
  const map = new THREE.DataTexture(data, n, n);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
}
