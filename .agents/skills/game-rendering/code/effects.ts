import * as THREE from 'three';

// Effects on the model itself. Each one costs a material or one more draw of
// the piece, never a pass over the whole screen, which phones pay dearly.

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0];
/** Adds code to a material of three, and lets many patches live together. */
function patch(
  material: THREE.Material,
  name: string,
  uniforms: Record<string, { value: unknown }>,
  edit: (shader: Shader) => void,
) {
  const before = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    edit(shader);
  };
  // Without this, three would reuse the program of the plain material.
  material.customProgramCacheKey = () => `${key}|${name}`;
  material.needsUpdate = true;
}
const swap = (code: string, mark: string, extra: string) => {
  if (!code.includes(mark)) throw Error(`Trecho ausente no three: ${mark}`);
  return code.replace(mark, `${mark}\n${extra}`);
};
const each = (root: THREE.Object3D, use: (mesh: THREE.Mesh) => void) => {
  const all: THREE.Mesh[] = [];
  root.traverse((item) => {
    if (item instanceof THREE.Mesh && !item.userData.effect) all.push(item);
  });
  all.forEach(use);
};

/** One direction for each place, even where a hard edge has many normals.
 * Without it the outline opens at every corner. */
function soften(geometry: THREE.BufferGeometry) {
  if (geometry.hasAttribute('outward')) return;
  const { position, normal } = geometry.attributes;
  const sums = new Map<string, THREE.Vector3>();
  const keys: string[] = [];
  const at = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    at.fromBufferAttribute(position, i);
    keys[i] = at
      .toArray()
      .map((n) => Math.round(n * 1e4))
      .join();
    const sum = sums.get(keys[i]) ?? new THREE.Vector3();
    sums.set(keys[i], sum.add(at.fromBufferAttribute(normal, i)));
  }
  const out = new Float32Array(position.count * 3);
  keys.forEach((key, i) =>
    at
      .copy(sums.get(key)!)
      .normalize()
      .toArray(out, i * 3),
  );
  geometry.setAttribute('outward', new THREE.BufferAttribute(out, 3));
}

export type Outline = {
  /** From 0, hidden, to 1. Animate this one, not the visibility. */
  set: (amount: number) => void;
  dispose: () => void;
};
/** A line of even width around a piece: what can be touched or collected.
 * `width` is in pixels of the drawing. `height` is the drawing's height. */
export function outline(
  root: THREE.Object3D,
  color: THREE.ColorRepresentation,
  width: number,
  height: number,
): Outline {
  const amount = { value: 1 };
  const material = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
  patch(
    material,
    'outline',
    { amount, reach: { value: (2 * width) / height } },
    (shader) => {
      shader.vertexShader = swap(
        `attribute vec3 outward;\nuniform float amount, reach;\n${shader.vertexShader}`,
        '#include <project_vertex>',
        `vec4 tip = projectionMatrix * modelViewMatrix * vec4(position + outward * 0.001, 1.0);
        vec2 way = tip.xy / tip.w - gl_Position.xy / gl_Position.w;
        way.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
        way = normalize(way + vec2(1e-7));
        way.x *= projectionMatrix[0][0] / projectionMatrix[1][1];
        gl_Position.xy += way * reach * amount * gl_Position.w;`,
      );
    },
  );
  const shells: THREE.Mesh[] = [];
  each(root, (mesh) => {
    soften(mesh.geometry);
    const shell = new THREE.Mesh(mesh.geometry, material);
    shell.userData.effect = true;
    mesh.add(shell);
    shells.push(shell);
  });
  return {
    set(value) {
      amount.value = value;
      for (const shell of shells) shell.visible = value > 0;
    },
    dispose() {
      for (const shell of shells) shell.removeFromParent();
      material.dispose();
    },
  };
}

/** Light in steps, for cartoon. Two or three tones read best on a phone. */
export function toon(root: THREE.Object3D, tones = [0.45, 0.75, 1]) {
  const steps = new THREE.DataTexture(
    new Uint8Array(tones.map((tone) => tone * 255)),
    tones.length,
    1,
    THREE.RedFormat,
  );
  steps.minFilter = steps.magFilter = THREE.NearestFilter;
  steps.needsUpdate = true;
  const made = new Map<THREE.Material, THREE.Material>();
  each(root, (mesh) => {
    const old = mesh.material as THREE.MeshStandardMaterial;
    const next =
      made.get(old) ??
      new THREE.MeshToonMaterial({
        map: old.map,
        color: old.color,
        gradientMap: steps,
      });
    made.set(old, next);
    next.name = old.name;
    mesh.material = next;
  });
  for (const old of made.keys()) old.dispose();
  return steps;
}

/** One flat tone for each face: the low poly look, with no new normals. */
export function facets(root: THREE.Object3D) {
  each(root, (mesh) => {
    const material = mesh.material as THREE.MeshStandardMaterial;
    material.flatShading = true;
    material.needsUpdate = true;
  });
}

/** Light on the edge of the shape, as from a window behind it. */
export function rim(
  root: THREE.Object3D,
  color: THREE.ColorRepresentation,
  strength = 0.8,
) {
  const amount = { value: strength };
  const seen = new Set<THREE.Material>();
  each(root, (mesh) => {
    const material = mesh.material as THREE.Material;
    if (seen.has(material)) return;
    seen.add(material);
    patch(
      material,
      'rim',
      { rimAmount: amount, rimColor: { value: new THREE.Color(color) } },
      (shader) => {
        shader.fragmentShader = swap(
          `uniform float rimAmount;\nuniform vec3 rimColor;\n${shader.fragmentShader}`,
          '#include <emissivemap_fragment>',
          `totalEmissiveRadiance += rimColor * rimAmount *
            pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);`,
        );
      },
    );
  });
  return amount;
}

/** The piece leaves or arrives grain by grain, with a warm edge. `value` goes
 * from 0, whole, to 1, gone. `grain` is the size of a grain in meters. */
export function dissolve(
  root: THREE.Object3D,
  edge: THREE.ColorRepresentation,
  grain = 0.008,
) {
  const amount = { value: 0 };
  const seen = new Set<THREE.Material>();
  each(root, (mesh) => {
    const material = mesh.material as THREE.Material;
    if (seen.has(material)) return;
    seen.add(material);
    patch(
      material,
      'dissolve',
      {
        gone: amount,
        grain: { value: grain },
        edgeColor: { value: new THREE.Color(edge) },
      },
      (shader) => {
        shader.vertexShader = swap(
          `varying vec3 vPlace;\n${shader.vertexShader}`,
          '#include <begin_vertex>',
          'vPlace = position;',
        );
        shader.fragmentShader = swap(
          `varying vec3 vPlace;\nuniform float gone, grain;\nuniform vec3 edgeColor;\n${shader.fragmentShader}`,
          '#include <map_fragment>',
          `vec3 cell = mod(floor(vPlace / grain), 61.0);
          float left = fract(sin(dot(cell, vec3(12.99, 78.23, 37.72))) * 437.58) - gone * 1.001;
          if (left < 0.0) discard;
          diffuseColor.rgb = mix(diffuseColor.rgb, edgeColor, step(left, 0.12) * step(0.001, gone));`,
        );
      },
    );
  });
  return amount;
}

/** A handful of grains that jump once. `value` goes from 0 to 1. The places
 * come from the index, so the same event always looks the same. */
export function burst(
  color: THREE.ColorRepresentation,
  reach: number,
  count = 24,
) {
  const amount = { value: 0 };
  const ways = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const turn = i * 2.39996;
    const up = 1 - (1.4 * (i + 0.5)) / count;
    const flat = Math.sqrt(Math.max(0, 1 - up * up));
    const far = 0.6 + 0.4 * ((i * 7) % 5) * 0.25;
    ways.set(
      [Math.cos(turn) * flat * far, up * far, Math.sin(turn) * flat * far],
      i * 3,
    );
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(ways, 3));
  const material = new THREE.PointsMaterial({
    color,
    size: reach * 0.12,
    transparent: true,
    depthWrite: false,
  });
  patch(material, 'burst', { amount, spread: { value: reach } }, (shader) => {
    shader.vertexShader = swap(
      `uniform float amount, spread;\n${shader.vertexShader}`,
      '#include <begin_vertex>',
      `transformed *= spread * (1.0 - pow(1.0 - amount, 3.0));
        transformed.y -= spread * 0.5 * amount * amount;`,
    );
    shader.fragmentShader = swap(
      `uniform float amount;\n${shader.fragmentShader}`,
      '#include <color_fragment>',
      `vec2 from = gl_PointCoord - 0.5;
        if (dot(from, from) > 0.25) discard;
        diffuseColor.a *= amount > 0.0 ? 1.0 - amount * amount : 0.0;`,
    );
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, amount };
}
