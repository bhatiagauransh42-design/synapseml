"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

interface RealTreeReflection3DProps {
  mode: "natural" | "cosmic";
}

const MODEL_PATH = "/temple/models/photorealistic_jacaranda.glb";
useGLTF.preload(MODEL_PATH);

function JacarandaModel({ mode }: { mode: "natural" | "cosmic" }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(MODEL_PATH);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  const partsRef = useRef<{
    trunk?: THREE.Mesh;
    branches?: THREE.Mesh;
    blossoms: THREE.Mesh[];
    leaves?: THREE.Mesh;
  }>({ blossoms: [] });

  // Center and scale tree meshes cleanly above pond surface (excluding Courtyard_Tiles / Courtyard_Beams)
  const { scale, offsetX, offsetY, offsetZ } = useMemo(() => {
    const box = new THREE.Box3();
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const name = mesh.name || "";
        if (!name.includes("Courtyard")) {
          mesh.updateWorldMatrix(true, false);
          box.expandByObject(mesh);
        }
      }
    });
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetScale = 5.8 / maxDim;
    return {
      scale: targetScale,
      offsetX: -center.x * targetScale,
      offsetY: -box.min.y * targetScale - 1.35,
      offsetZ: -center.z * targetScale,
    };
  }, [cloned]);

  useEffect(() => {
    partsRef.current.blossoms = [];
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const name = mesh.name || "";
        const hasVertexColors = Boolean(mesh.geometry?.attributes?.color);
        if (name.includes("Courtyard")) {
          mesh.visible = false;
          return;
        }
        if (name.includes("Trunk")) {
          partsRef.current.trunk = mesh;
          mesh.material = new THREE.MeshStandardMaterial({
            vertexColors: hasVertexColors,
            color: "#5c4033",
            roughness: 0.9,
            metalness: 0.04,
          });
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        } else if (name.includes("Branches")) {
          partsRef.current.branches = mesh;
          mesh.material = new THREE.MeshStandardMaterial({
            vertexColors: hasVertexColors,
            color: "#6b4c3b",
            roughness: 0.84,
            metalness: 0.06,
          });
          mesh.castShadow = true;
        } else if (name.includes("Blossoms")) {
          partsRef.current.blossoms.push(mesh);
          const fallbackColor = name.includes("Violet")
            ? "#7c3aed"
            : name.includes("Lilac")
            ? "#c084fc"
            : "#9333ea";
          mesh.material = new THREE.MeshStandardMaterial({
            vertexColors: hasVertexColors,
            color: fallbackColor,
            roughness: 0.58,
            metalness: 0.02,
            side: THREE.DoubleSide,
          });
        } else if (name.includes("Leaves")) {
          partsRef.current.leaves = mesh;
          mesh.material = new THREE.MeshStandardMaterial({
            vertexColors: hasVertexColors,
            color: "#2f5e41",
            roughness: 0.65,
            metalness: 0.02,
            side: THREE.DoubleSide,
          });
        }
      }
    });
  }, [cloned, mode]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const isCosmic = mode === "cosmic";
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.28) * 0.018;
    }
    if (partsRef.current.trunk) {
      const m = partsRef.current.trunk.material as THREE.MeshStandardMaterial;
      m.emissive = new THREE.Color("#00E676");
      m.emissiveIntensity = isCosmic ? 0.25 + 0.1 * Math.sin(t * 2.2) : 0;
    }
    for (const blossom of partsRef.current.blossoms) {
      const m = blossom.material as THREE.MeshStandardMaterial;
      m.emissive = new THREE.Color(isCosmic ? "#39FF88" : "#9333ea");
      m.emissiveIntensity = isCosmic ? 0.55 : 0.08;
    }
    if (partsRef.current.branches) {
      const m = partsRef.current.branches.material as THREE.MeshStandardMaterial;
      m.emissive = new THREE.Color("#39FF88");
      m.emissiveIntensity = isCosmic ? 0.32 : 0;
    }
  });

  return (
    <group ref={groupRef} position={[offsetX, offsetY, offsetZ]} scale={[scale, scale, scale]}>
      <primitive object={cloned} />
    </group>
  );
}

function WaterPondReflection() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]} receiveShadow>
      <circleGeometry args={[14, 64]} />
      <MeshReflectorMaterial
        blur={[160, 40]}
        resolution={1024}
        mixBlur={0.55}
        mixStrength={65}
        roughness={0.14}
        depthScale={1.0}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#0a0e16"
        metalness={0.78}
        mirror={0.92}
      />
    </mesh>
  );
}

export function RealTreeReflection3D({ mode }: RealTreeReflection3DProps) {
  return (
    <div className="h-full w-full bg-[#09080a]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 6.8], fov: 46, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[mode === "cosmic" ? "#05070e" : "#0b090c"]} />
        <fog attach="fog" args={[mode === "cosmic" ? "#05070e" : "#0b090c", 12, 28]} />

        <ambientLight intensity={mode === "cosmic" ? 0.35 : 0.45} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={mode === "cosmic" ? 0.9 : 1.05}
          color={mode === "cosmic" ? "#a78bfa" : "#ffdfba"}
          castShadow
        />
        <pointLight
          position={[-4, 3, -3]}
          intensity={mode === "cosmic" ? 2.2 : 0.9}
          color={mode === "cosmic" ? "#34d399" : "#c084fc"}
        />

        <Suspense fallback={null}>
          <JacarandaModel mode={mode} />
          <WaterPondReflection />
        </Suspense>

        <OrbitControls
          enablePan={false}
          minDistance={4.2}
          maxDistance={11.5}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI * 0.48}
          target={[0, 0.05, 0]}
        />
      </Canvas>
    </div>
  );
}
