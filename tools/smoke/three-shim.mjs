export * from './node_modules/three/build/three.module.js';
import * as T from './node_modules/three/build/three.module.js';
globalThis.__shimStats = { renders: 0 };
export class WebGLRenderer {
  constructor(o = {}) {
    if (process.env.NOGL) throw new Error('Error creating WebGL context.');
    this.domElement = o.canvas || document.createElement('canvas');
    this.shadowMap = { enabled: false, type: 0, autoUpdate: true, needsUpdate: false };
    this.capabilities = { isWebGL2: true, maxTextures: 16, getMaxAnisotropy: () => 4, maxAnisotropy: 4 };
    this.info = { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 }, reset() {} };
    this.outputColorSpace = 'srgb'; this.toneMapping = 0; this.toneMappingExposure = 1;
    this.autoClear = true; this._pr = 1; this._w = 844; this._h = 390; this._rt = null;
    this.xr = { enabled: false, isPresenting: false };
  }
  setPixelRatio(p) { this._pr = p; } getPixelRatio() { return this._pr; }
  setSize(w, h) { this._w = w; this._h = h; } getSize(v) { return (v || new T.Vector2()).set(this._w, this._h); }
  getDrawingBufferSize(v) { return (v || new T.Vector2()).set(this._w * this._pr, this._h * this._pr); }
  setRenderTarget(rt) { this._rt = rt; } getRenderTarget() { return this._rt; }
  render(scene, cam) { globalThis.__shimStats.renders++; if (scene && scene.isScene) scene.updateMatrixWorld(); }
  clear() {} clearDepth() {} setClearColor() {} getClearColor(c) { return c || new T.Color(); } getClearAlpha() { return 1; } setClearAlpha() {}
  compile() {} dispose() {} setAnimationLoop(f) { this._loop = f; } getContext() { return { getExtension: () => null }; }
  readRenderTargetPixels() {} copyFramebufferToTexture() {} initTexture() {} setViewport() {} setScissor() {} setScissorTest() {}
}
