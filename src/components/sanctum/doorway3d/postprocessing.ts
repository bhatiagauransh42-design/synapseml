import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { QualityPreset } from "./types";

const CinematicFinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uChromatic: { value: 0.0012 },
    uVignette: { value: 0.36 },
    uGrain: { value: 0.025 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uChromatic;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);
      vec2 offset = dir * uChromatic * dist;

      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = vec3(r, g, b);

      // Subtle vignette
      float vig = smoothstep(0.92, 0.25, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);

      // Subtle film grain
      float noise = (rand(vUv + fract(uTime)) - 0.5) * uGrain;
      col += noise;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export interface PostPipelineHandles {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass;
  bokehPass: BokehPass;
  finishPass: ShaderPass;
  resize: (w: number, h: number) => void;
  applyPreset: (preset: QualityPreset) => void;
  setFocus: (focusDist: number) => void;
  render: (time: number) => void;
  dispose: () => void;
}

export function createPostPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  preset: QualityPreset
): PostPipelineHandles {
  const composer = new EffectComposer(renderer);
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.26,
    0.45,
    0.92
  );
  bloomPass.enabled = preset.enableBloom;
  composer.addPass(bloomPass);

  const bokehPass = new BokehPass(scene, camera, {
    focus: 8.6,
    aperture: 0.00018,
    maxblur: 0.006,
  });
  bokehPass.enabled = preset.enableBokeh;
  composer.addPass(bokehPass);

  const finishPass = new ShaderPass(CinematicFinishShader);
  composer.addPass(finishPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const applyPreset = (next: QualityPreset) => {
    bloomPass.enabled = next.enableBloom;
    bokehPass.enabled = next.enableBokeh;
  };

  const setFocus = (focusDist: number) => {
    const uniforms = bokehPass.uniforms as Record<string, { value: number }>;
    if (uniforms.focus) uniforms.focus.value = focusDist;
  };

  const resize = (w: number, h: number) => {
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  };

  const render = (time: number) => {
    finishPass.uniforms.uTime.value = time;
    composer.render();
  };

  const dispose = () => {
    bloomPass.dispose();
    bokehPass.dispose();
    finishPass.dispose();
    outputPass.dispose();
    composer.dispose();
  };

  return {
    composer,
    bloomPass,
    bokehPass,
    finishPass,
    resize,
    applyPreset,
    setFocus,
    render,
    dispose,
  };
}
