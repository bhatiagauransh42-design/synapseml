"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshReflectorMaterial, OrbitControls, useTexture } from "@react-three/drei";
import * as THREE from "three";

interface RealTreeReflection3DProps {
  mode: "natural" | "cosmic";
}

const LivingTreeShader = {
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    uniform vec2 uMouse;
    uniform sampler2D uDepthA;
    uniform sampler2D uDepthB;
    uniform float uDepthDisplacement;
    uniform float uParallaxStrength;

    varying vec2 vUv;
    varying float vDepth;

    void main() {
      vUv = uv;

      float depthA = texture2D(uDepthA, uv).r;
      float depthB = texture2D(uDepthB, uv).r;
      float depth = mix(depthA, depthB, uProgress);
      vDepth = depth;

      vec3 pos = position;
      pos.z += (depth - 0.45) * uDepthDisplacement;
      pos.x += uMouse.x * (depth - 0.5) * uParallaxStrength;
      pos.y += uMouse.y * (depth - 0.5) * uParallaxStrength;

      float windMask = smoothstep(0.12, 0.65, depth) * (1.0 - smoothstep(0.85, 1.0, depth));
      float sway = sin(uTime * 1.4 + pos.y * 2.5 + pos.x * 1.8) * windMask * 0.035;
      pos.x += sway;
      pos.y += cos(uTime * 1.1 + pos.x * 2.0) * windMask * 0.015;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTextureA;
    uniform sampler2D uTextureB;
    uniform float uProgress;
    uniform float uTime;
    uniform vec2 uMouse;

    varying vec2 vUv;
    varying float vDepth;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    void main() {
      vec2 uv = vUv;
      vec2 parallaxUV = clamp(uv - uMouse * (vDepth - 0.5) * 0.02, 0.001, 0.999);

      vec4 colA = texture2D(uTextureA, parallaxUV);
      vec4 colB = texture2D(uTextureB, parallaxUV);

      float n = noise(uv * 6.0 + uTime * 0.12) * 0.55
              + noise(uv * 14.0 - uTime * 0.18) * 0.30
              + noise(uv * 28.0 + uTime * 0.25) * 0.15;

      float transitionMask = smoothstep(uProgress - 0.08, uProgress + 0.08, n);
      vec4 blended = mix(colB, colA, transitionMask);

      float edgeDist = abs(n - uProgress);
      float filamentGlow = smoothstep(0.06, 0.0, edgeDist);
      vec3 emeraldVein = vec3(0.0, 0.95, 0.46) * filamentGlow * 3.2;
      vec3 electricGreen = vec3(0.22, 1.0, 0.55) * pow(filamentGlow, 2.0) * 1.8;

      if (uProgress > 0.01 && uProgress < 0.99) {
        blended.rgb += (emeraldVein + electricGreen);
      }

      if (uProgress > 0.4) {
        float cosmicPulse = sin(uTime * 2.5 + uv.y * 5.0) * 0.5 + 0.5;
        blended.rgb += colB.rgb * vec3(0.0, 0.35, 0.18) * (uProgress - 0.4) * cosmicPulse;
      }

      // Soft edge vignette so the plane blends seamlessly into the sanctum void & water
      float edgeX = smoothstep(0.0, 0.09, uv.x) * smoothstep(1.0, 0.91, uv.x);
      float edgeY = smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);
      float alpha = edgeX * edgeY;

      gl_FragColor = vec4(blended.rgb, alpha);
    }
  `,
};

function Floating3DPetals({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const count = 90;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (((i * 73) % 100) / 100 - 0.5) * 5.2,
        y: (((i * 37) % 100) / 100 - 0.2) * 5.6,
        z: ((i * 19) % 100) / 100 * 1.6 + 0.25,
        speedY: 0.16 + ((i * 11) % 25) / 100,
        rotSpeed: (((i * 29) % 100) / 100 - 0.5) * 1.4,
        scale: 0.024 + ((i * 17) % 20) / 1000,
        rot: ((i * 41) % 628) / 100,
      })),
    []
  );

  const naturalColor = useMemo(() => new THREE.Color("#9D65D8"), []);
  const cosmicColor = useMemo(() => new THREE.Color("#39FF88"), []);
  const currentColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    currentColor.lerpColors(naturalColor, cosmicColor, progressRef.current);

    particles.forEach((p, i) => {
      p.y -= p.speedY * delta;
      p.x += Math.sin(t * 1.2 + i) * 0.005;
      p.rot += p.rotSpeed * delta;
      if (p.y < -1.3) {
        p.y = 4.2;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rot, p.rot * 0.7, p.rot * 0.5);
      dummy.scale.set(p.scale, p.scale * 1.4, p.scale * 0.3);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, currentColor);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial transparent opacity={0.78} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

function PhotorealisticJacarandaTree({ mode }: { mode: "natural" | "cosmic" }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { pointer } = useThree();
  const smoothMouse = useRef(new THREE.Vector2(0, 0));
  const smoothProgress = useRef(mode === "cosmic" ? 1 : 0);

  const [textureA, textureB, depthA, depthB] = useTexture([
    "/temple/sanctum/jacaranda.jpg",
    "/temple/sanctum/cosmic-tree.jpg",
    "/temple/sanctum/jacaranda_depth.png",
    "/temple/sanctum/cosmic_depth.png",
  ]);

  useEffect(() => {
    [textureA, textureB, depthA, depthB].forEach((tex) => {
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
    });
  }, [textureA, textureB, depthA, depthB]);

  const uniforms = useMemo(
    () => ({
      uTextureA: { value: textureA },
      uTextureB: { value: textureB },
      uDepthA: { value: depthA },
      uDepthB: { value: depthB },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uDepthDisplacement: { value: 0.95 },
      uParallaxStrength: { value: 0.28 },
    }),
    [textureA, textureB, depthA, depthB]
  );

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const targetProgress = mode === "cosmic" ? 1 : 0;
    smoothProgress.current = THREE.MathUtils.damp(smoothProgress.current, targetProgress, 2.2, delta);
    smoothMouse.current.x = THREE.MathUtils.damp(smoothMouse.current.x, pointer.x, 3.5, delta);
    smoothMouse.current.y = THREE.MathUtils.damp(smoothMouse.current.y, pointer.y, 3.5, delta);

    if (materialRef.current) {
      materialRef.current.uniforms.uProgress.value = smoothProgress.current;
      materialRef.current.uniforms.uTime.value = time;
      materialRef.current.uniforms.uMouse.value.copy(smoothMouse.current);
    }

    if (meshRef.current) {
      meshRef.current.rotation.y = smoothMouse.current.x * 0.055;
      meshRef.current.rotation.x = -smoothMouse.current.y * 0.045;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} position={[0, 1.38, 0]} scale={[0.58, 0.58, 0.58]}>
        <planeGeometry args={[7.2, 9.6, 256, 256]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={LivingTreeShader.vertexShader}
          fragmentShader={LivingTreeShader.fragmentShader}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
      <Floating3DPetals progressRef={smoothProgress} />
    </group>
  );
}

function WaterPondReflection() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]} receiveShadow>
      <circleGeometry args={[14, 64]} />
      <MeshReflectorMaterial
        blur={[140, 36]}
        resolution={1024}
        mixBlur={0.5}
        mixStrength={70}
        roughness={0.14}
        depthScale={1.0}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#0b0d14"
        metalness={0.82}
        mirror={0.94}
      />
    </mesh>
  );
}

export function RealTreeReflection3D({ mode }: RealTreeReflection3DProps) {
  return (
    <div className="h-full w-full bg-[#070609]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 7.6], fov: 46, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <color attach="background" args={[mode === "cosmic" ? "#05070e" : "#08060a"]} />
        <fog attach="fog" args={[mode === "cosmic" ? "#05070e" : "#08060a", 12, 26]} />

        <Suspense fallback={null}>
          <PhotorealisticJacarandaTree mode={mode} />
          <WaterPondReflection />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          minDistance={4.8}
          maxDistance={11.5}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI * 0.485}
          minAzimuthAngle={-Math.PI / 5}
          maxAzimuthAngle={Math.PI / 5}
          target={[0, 0.35, 0]}
        />
      </Canvas>
    </div>
  );
}
