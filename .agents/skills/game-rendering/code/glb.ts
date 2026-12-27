import * as THREE from 'three';

type Gltf = {
  accessors: {
    bufferView: number;
    byteOffset?: number;
    count: number;
    componentType: number;
    type: string;
  }[];
  bufferViews: { byteOffset?: number; byteStride?: number }[];
  materials?: { name: string }[];
  meshes: {
    primitives: {
      attributes: Record<string, number>;
      indices: number;
      material?: number;
    }[];
  }[];
  nodes: { name: string; mesh?: number; translation?: number[] }[];
};
const widths: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3 };

/**
 * Reads the models scripts/art/kit.py writes: flat nodes, one binary
 * chunk and no textures inside. Materials arrive only as names.
 */
export function readModel(
  bytes: Uint8Array,
  materialFor: (name: string) => THREE.Material,
): THREE.Group {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 0x46546c67) throw Error('GLB inválido');
  const size = view.getUint32(12, true);
  const gltf: Gltf = JSON.parse(
    new TextDecoder().decode(bytes.subarray(20, 20 + size)),
  );
  const start = 28 + size;
  const read = (index: number) => {
    const accessor = gltf.accessors[index];
    const buffer = gltf.bufferViews[accessor.bufferView];
    const width = widths[accessor.type];
    const at = start + (buffer.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    const count = accessor.count * width;
    const [Kind, bytesEach] = (
      {
        5121: [Uint8Array, 1],
        5123: [Uint16Array, 2],
        5125: [Uint32Array, 4],
        5126: [Float32Array, 4],
      } as const
    )[accessor.componentType as 5121 | 5123 | 5125 | 5126];
    if (buffer.byteStride && buffer.byteStride !== width * bytesEach)
      throw Error('GLB intercalado');
    // The file may sit anywhere in memory, and typed arrays need alignment.
    const copy = bytes.slice(at, at + count * bytesEach);
    return new THREE.BufferAttribute(new Kind(copy.buffer), width);
  };
  const root = new THREE.Group();
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue;
    const item = new THREE.Group();
    item.name = node.name;
    if (node.translation)
      item.position.fromArray(node.translation as [number, number, number]);
    for (const primitive of gltf.meshes[node.mesh].primitives) {
      const geometry = new THREE.BufferGeometry();
      const { POSITION, NORMAL, TEXCOORD_0 } = primitive.attributes;
      geometry.setAttribute('position', read(POSITION));
      geometry.setAttribute('normal', read(NORMAL));
      geometry.setAttribute('uv', read(TEXCOORD_0));
      geometry.setIndex(read(primitive.indices));
      const name = gltf.materials?.[primitive.material ?? -1]?.name ?? '';
      item.add(new THREE.Mesh(geometry, materialFor(name)));
    }
    root.add(item);
  }
  return root;
}
