import * as THREE from 'three';
import { readModel } from './glb';

type Gl = WebGL2RenderingContext & { endFrameEXP?: () => void };
export type Size = { width: number; height: number };
/** What the graphics level of src/lib/graphics.ts sets on the scene. */
export type Look = { anisotropy: number; reflections: boolean };
/** Roughness and metalness of each material name of the models. */
export type Surfaces = Record<string, [roughness: number, metalness: number]>;

/** The base of a scene: context, light, models, frames and cleaning. A game
 * extends it, places things in `update` and never keeps rules here. */
export abstract class Stage {
  protected renderer: THREE.WebGLRenderer;
  protected scene = new THREE.Scene();
  protected camera = new THREE.PerspectiveCamera(44, 1, 0.1, 12);
  private frame = 0;
  private last = 0;
  private live = true;
  private awake = true;

  constructor(
    private gl: Gl,
    size: Size,
    pixels: number,
    protected look: Look,
    private onError: (error: unknown) => void,
  ) {
    const native = typeof gl.endFrameEXP === 'function' && !gl.canvas;
    this.renderer = new THREE.WebGLRenderer({
      context: gl,
      antialias: true,
      // expo-gl has no canvas element. three only needs its shape.
      canvas: native
        ? ({
            width: gl.drawingBufferWidth,
            height: gl.drawingBufferHeight,
            style: {},
            addEventListener() {},
            removeEventListener() {},
          } as unknown as HTMLCanvasElement)
        : (gl.canvas as HTMLCanvasElement),
    });
    // Reading shader logs stops the phone at each new material.
    this.renderer.debug.checkShaderErrors = !native;
    this.renderer.setPixelRatio(pixels);
    this.resize(size);
  }

  /** Moves everything one step. Returns whether another frame is needed. */
  protected abstract update(step: number): boolean;

  protected texture(image: unknown) {
    const texture = new THREE.Texture(image as never);
    texture.colorSpace = THREE.SRGBColorSpace;
    // Models count rows from the top of the picture.
    texture.flipY = false;
    texture.anisotropy = this.look.anisotropy;
    texture.needsUpdate = true;
    return texture;
  }

  /** The atlas light.mjs wrote: ready reflections, with no work at start. */
  protected reflect(image: unknown, strength = 1) {
    const map = this.texture(image);
    map.mapping = THREE.CubeUVReflectionMapping;
    // Mipmaps would mix the levels of roughness the atlas keeps apart.
    map.generateMipmaps = false;
    map.minFilter = map.magFilter = THREE.LinearFilter;
    this.scene.environment = map;
    this.scene.environmentIntensity = strength;
  }

  /** Without `surfaces` the light is already in the picture. With it, the
   * model moves and is lit live, one material for each name. */
  protected model(bytes: Uint8Array, image: unknown, surfaces?: Surfaces) {
    const map = this.texture(image);
    const known = new Map<string, THREE.Material>();
    const root = readModel(bytes, (name) => {
      const key = surfaces ? name : '';
      let material = known.get(key);
      if (!material) {
        const [roughness, metalness] = surfaces?.[name] ?? [0.6, 0];
        material = surfaces
          ? new THREE.MeshStandardMaterial({
              map,
              roughness,
              metalness: this.look.reflections ? metalness : 0,
            })
          : new THREE.MeshBasicMaterial({ map });
        material.name = name;
        known.set(key, material);
      }
      return material;
    });
    this.scene.add(root);
    return root;
  }

  /** Frees a part of the scene, but not what `kept` still uses. */
  protected drop(root: THREE.Object3D, kept = new Set<unknown>()) {
    root.traverse((item) => {
      if (!(item instanceof THREE.Mesh)) return;
      const material = item.material as THREE.MeshBasicMaterial;
      for (const thing of [item.geometry, material.map, material])
        if (thing && !kept.has(thing)) thing.dispose();
    });
    root.removeFromParent();
  }

  resize({ width, height }: Size) {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.wake();
  }
  /** Call with false in the background and under another screen. */
  setAwake(awake: boolean) {
    this.awake = awake;
    this.last = 0;
    if (awake) return this.wake();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
  dispose() {
    this.live = false;
    cancelAnimationFrame(this.frame);
    this.scene.environment?.dispose();
    this.drop(this.scene);
    this.renderer.dispose();
  }

  /** Asks for a frame. A scene at rest draws nothing and spends nothing. */
  protected wake() {
    if (!this.frame && this.live && this.awake)
      this.frame = requestAnimationFrame(this.tick);
  }
  private tick = (time: number) => {
    this.frame = 0;
    if (!this.live || !this.awake) return;
    // A long pause must not make the scene jump ahead.
    const step = Math.min(0.05, this.last ? (time - this.last) / 1000 : 0);
    this.last = time;
    try {
      const moving = this.update(step);
      this.renderer.render(this.scene, this.camera);
      this.gl.endFrameEXP?.();
      if (moving) this.wake();
      else this.last = 0;
    } catch (error) {
      this.live = false;
      this.onError(error);
    }
  };
}
