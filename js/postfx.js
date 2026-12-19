// Post-processing chain: RenderPass -> (UnrealBloom on High) -> OutputPass (tone map + sRGB) -> Vision/Sniffer grade.
// Low quality skips the composer entirely and renders straight to the screen.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { VisionGradeShader } from './shaders.js';

export function createPostFX(renderer, scene, camera) {
  let composer = null;
  let bloom = null;
  let grade = null;
  let enabled = false;
  let renderPass = null;
  let current = scene; // the outdoor scene, or an interior while the player is inside
  const fx = { vision: 0, sniffer: 0, flash: 0 };

  function build(q) {
    if (composer) {
      composer.dispose();
      composer = null;
    }
    enabled = !!q.postFx;
    if (!enabled) return;
    // HalfFloat targets keep bloom smooth; fall back to 8-bit where the GPU can't render to half floats.
    const half = renderer.capabilities.isWebGL2 || renderer.extensions.has('EXT_color_buffer_half_float');
    const rt = new THREE.WebGLRenderTarget(window.innerWidth * renderer.getPixelRatio(), window.innerHeight * renderer.getPixelRatio(), {
      type: half ? THREE.HalfFloatType : THREE.UnsignedByteType
    });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(window.innerWidth, window.innerHeight);
    renderPass = new RenderPass(current, camera);
    composer.addPass(renderPass);
    if (q.bloom) {
      bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.38, 0.55, 0.86);
      composer.addPass(bloom);
    } else bloom = null;
    composer.addPass(new OutputPass());
    grade = new ShaderPass(VisionGradeShader);
    composer.addPass(grade);
  }

  return {
    fx,
    configure(q) {
      build(q);
      document.body.classList.toggle('postfx-on', enabled);
    },
    resize() {
      if (!composer) return;
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(window.innerWidth, window.innerHeight);
    },
    setScene(s) {
      current = s;
      if (renderPass) renderPass.scene = s;
    },
    // Night makes lamps and windows bloom a little more.
    setBloom(strength) {
      if (bloom) bloom.strength = strength;
    },
    render(dt, elapsed) {
      if (!enabled || !composer) {
        renderer.render(current, camera);
        return;
      }
      const u = grade.uniforms;
      u.uVision.value = fx.vision;
      u.uSniffer.value = fx.sniffer;
      u.uFlash.value = fx.flash;
      u.uTime.value = elapsed;
      u.uAspect.value = window.innerWidth / Math.max(1, window.innerHeight);
      composer.render(dt);
    },
    get enabled() {
      return enabled;
    }
  };
}
