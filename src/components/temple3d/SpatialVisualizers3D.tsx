"use client";

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import type { Visualizer3DType } from "@/data/templeModules";

/** Physical 3D Wooden/Stone Dial that rotates when clicked to cycle parameter values */
function StoneDial3D({
  position,
  label,
  valueText,
  rotationAngle,
  onClick,
}: {
  position: [number, number, number];
  label: string;
  valueText: string;
  rotationAngle: number;
  onClick: () => void;
}) {
  const invalidate = useThree((s) => s.invalidate);
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
        invalidate();
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Stone Pedestal */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.42, 0.6, 12]} />
        <meshStandardMaterial color="#292524" roughness={0.9} />
      </mesh>
      {/* Rotating Carved Wooden Dial */}
      <group rotation={[0, rotationAngle, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.16, 16]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.1, 0.16]}>
          <boxGeometry args={[0.06, 0.08, 0.22]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>
      <Html position={[0, 0.45, 0]} center distanceFactor={10}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-black/80 border border-amber-500/40 px-2 py-0.5 text-[10px] font-mono text-amber-200">
          {label}: <span className="text-amber-400 font-bold">{valueText}</span>
        </div>
      </Html>
    </group>
  );
}

/** 3D Neural Network with real-time weight updates & physical 3D dials */
function NeuralNetwork3D() {
  const layers = useMemo(() => [3, 4, 3, 1], []);
  const lrOptions = [0.05, 0.15, 0.3];
  const [lrIdx, setLrIdx] = useState(1);
  const [isTraining, setIsTraining] = useState(true);
  const [epoch, setEpoch] = useState(0);

  const lr = lrOptions[lrIdx];

  const nodePositions = useMemo(() => {
    const pts: Array<Array<[number, number, number]>> = [];
    layers.forEach((count, lIdx) => {
      const col: Array<[number, number, number]> = [];
      const x = (lIdx - 1.5) * 1.45;
      for (let i = 0; i < count; i++) {
        const y = (i - (count - 1) / 2) * 0.85 + 1.2;
        col.push([x, y, 0]);
      }
      pts.push(col);
    });
    return pts;
  }, [layers]);

  const edges = useMemo(() => {
    const list: Array<{
      from: [number, number, number];
      to: [number, number, number];
      seed: number;
    }> = [];
    for (let l = 0; l < nodePositions.length - 1; l++) {
      for (let i = 0; i < nodePositions[l].length; i++) {
        for (let j = 0; j < nodePositions[l + 1].length; j++) {
          list.push({
            from: nodePositions[l][i],
            to: nodePositions[l + 1][j],
            seed: (l + 1) * 7 + (i + 1) * 13 + (j + 1) * 3,
          });
        }
      }
    }
    return list;
  }, [nodePositions]);

  const groupRef = useRef<THREE.Group>(null);
  const tickRef = useRef(0);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
    if (isTraining) {
      tickRef.current += delta;
      if (tickRef.current > 0.35) {
        tickRef.current = 0;
        setEpoch((e) => (e + 1) % 100);
      }
    }
  });

  return (
    <group>
      {/* Tatami / Stone Altar Base */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[6.0, 0.3, 3.2]} />
        <meshStandardMaterial color="#1f1916" roughness={0.85} />
      </mesh>

      {/* Rotating 3D Neural Network Graph */}
      <group ref={groupRef}>
        {edges.map((e, idx) => {
          const weight = Math.sin(epoch * lr * 0.8 + e.seed);
          const color = weight >= 0 ? "#34d399" : "#f43f5e";
          return (
            <Line
              key={idx}
              points={[e.from, e.to]}
              color={color}
              lineWidth={1.2 + Math.abs(weight) * 2.5}
              transparent
              opacity={0.78}
            />
          );
        })}

        {nodePositions.map((col, lIdx) =>
          col.map((pos, nIdx) => (
            <mesh key={`${lIdx}-${nIdx}`} position={pos}>
              <sphereGeometry args={[0.17, 16, 16]} />
              <meshStandardMaterial
                color="#fde68a"
                emissive={isTraining ? "#f59e0b" : "#6366f1"}
                emissiveIntensity={1.6}
              />
            </mesh>
          ))
        )}
      </group>

      {/* Physical 3D Stone/Wood Controls */}
      <StoneDial3D
        position={[-1.4, 0, 1.15]}
        label="LR Dial"
        valueText={lr.toFixed(2)}
        rotationAngle={lrIdx * 1.1}
        onClick={() => setLrIdx((i) => (i + 1) % lrOptions.length)}
      />
      <StoneDial3D
        position={[1.4, 0, 1.15]}
        label="Train Lever"
        valueText={isTraining ? `ON (Ep ${epoch})` : "PAUSED"}
        rotationAngle={isTraining ? 0.6 : -0.6}
        onClick={() => setIsTraining((t) => !t)}
      />
    </group>
  );
}

/** 3D Gradient Descent Loss Bowl with rolling golden orb & 3D stone dial */
function GradientDescent3D() {
  const lrOptions = [0.06, 0.13, 0.23];
  const [lrIdx, setLrIdx] = useState(1);
  const lr = lrOptions[lrIdx];

  const ballRef = useRef<THREE.Mesh>(null);
  const stateRef = useRef({ w1: -1.8, w2: 1.2, stepTimer: 0 });

  // Build wireframe grid lines for L(w1, w2) = 0.25*w1^2 + 1.2*w2^2
  const gridLines = useMemo(() => {
    const lines: Array<Array<[number, number, number]>> = [];
    const steps = 10;
    const range = 2.0;
    for (let i = -steps; i <= steps; i += 2) {
      const u = (i / steps) * range;
      const row: Array<[number, number, number]> = [];
      const col: Array<[number, number, number]> = [];
      for (let j = -steps; j <= steps; j++) {
        const v = (j / steps) * range;
        row.push([u, 0.22 * u * u + 0.55 * v * v, v]);
        col.push([v, 0.22 * v * v + 0.55 * u * u, u]);
      }
      lines.push(row, col);
    }
    return lines;
  }, []);

  useFrame((_, delta) => {
    const st = stateRef.current;
    st.stepTimer += delta;
    if (st.stepTimer > 0.14) {
      st.stepTimer = 0;
      const dw1 = 0.44 * st.w1;
      const dw2 = 4.4 * st.w2;
      st.w1 = st.w1 - lr * dw1;
      st.w2 = st.w2 - lr * dw2;
      if (
        Math.abs(st.w1) + Math.abs(st.w2) < 0.04 ||
        Math.abs(st.w2) > 2.2
      ) {
        st.w1 = -1.8;
        st.w2 = 1.2;
      }
    }
    if (ballRef.current) {
      const y = 0.22 * st.w1 * st.w1 + 0.55 * st.w2 * st.w2 + 0.18;
      ballRef.current.position.set(st.w1, y, st.w2);
    }
  });

  return (
    <group>
      <mesh position={[0, -0.4, 0]} receiveShadow>
        <boxGeometry args={[5.2, 0.3, 4.8]} />
        <meshStandardMaterial color="#1f1916" roughness={0.85} />
      </mesh>

      {gridLines.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#f59e0b"
          lineWidth={1.1}
          transparent
          opacity={0.45}
        />
      ))}

      {/* Rolling Golden Loss Orb */}
      <mesh ref={ballRef} position={[-1.8, 1.5, 1.2]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#ef4444"
          emissiveIntensity={2.0}
        />
      </mesh>

      <StoneDial3D
        position={[0, 0, 2.0]}
        label="Step η Dial"
        valueText={
          lr > 0.2 ? `${lr} (Oscillate!)` : `${lr} (Converge)`
        }
        rotationAngle={lrIdx * 1.1}
        onClick={() => setLrIdx((i) => (i + 1) % lrOptions.length)}
      />
    </group>
  );
}

/** 3D System Design Monoliths connected by flowing data pipeline streams */
function SystemMonoliths3D() {
  const nodes = useMemo(
    () => [
      { id: "Gateway", pos: [-2.4, 0.8, 0.8] as [number, number, number], sla: "<8ms", color: "#38bdf8" },
      { id: "Feature Store", pos: [-0.8, 1.1, -0.8] as [number, number, number], sla: "<10ms", color: "#10b981" },
      { id: "Vector DB", pos: [0.8, 1.0, 0.8] as [number, number, number], sla: "<18ms", color: "#f59e0b" },
      { id: "Heavy Ranker", pos: [2.4, 1.2, -0.4] as [number, number, number], sla: "<45ms", color: "#ec4899" },
    ],
    []
  );
  const [selected, setSelected] = useState(0);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const t = (clock.getElapsedTime() * 0.6) % 3;
    const idx = Math.floor(t);
    const frac = t - idx;
    const a = nodes[idx].pos;
    const b = nodes[idx + 1].pos;
    pulseRef.current.position.set(
      THREE.MathUtils.lerp(a[0], b[0], frac),
      THREE.MathUtils.lerp(a[1], b[1], frac),
      THREE.MathUtils.lerp(a[2], b[2], frac)
    );
  });

  return (
    <group>
      <mesh position={[0, -0.3, 0]} receiveShadow>
        <boxGeometry args={[6.6, 0.3, 3.4]} />
        <meshStandardMaterial color="#1c1917" roughness={0.85} />
      </mesh>

      {nodes.slice(0, -1).map((n, i) => (
        <Line
          key={n.id}
          points={[n.pos, nodes[i + 1].pos]}
          color="#38bdf8"
          lineWidth={2.5}
          transparent
          opacity={0.75}
        />
      ))}

      {/* Flowing Data Packet Light */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#38bdf8"
          emissiveIntensity={2.5}
        />
      </mesh>

      {nodes.map((n, i) => (
        <group
          key={n.id}
          position={n.pos}
          onClick={(e) => {
            e.stopPropagation();
            setSelected(i);
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.55, 1.6, 0.55]} />
            <meshStandardMaterial
              color="#1e293b"
              emissive={n.color}
              emissiveIntensity={selected === i ? 1.4 : 0.45}
              roughness={0.3}
              metalness={0.6}
            />
          </mesh>
          <Html position={[0, 1.1, 0]} center distanceFactor={11}>
            <div className="pointer-events-none whitespace-nowrap rounded bg-black/85 border border-sky-500/40 px-2 py-0.5 text-[10px] font-mono text-sky-200">
              {n.id} ({n.sla})
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

/** 3D ReAct Agent Orbit (Thought -> Action -> Observation -> Answer) */
function AgentOrbit3D() {
  const orbitRef = useRef<THREE.Group>(null);
  const stages = [
    { label: "1. Thought", color: "#a78bfa", angle: 0 },
    { label: "2. Action (Tool)", color: "#fbbf24", angle: Math.PI / 2 },
    { label: "3. Observation", color: "#38bdf8", angle: Math.PI },
    { label: "4. Answer", color: "#34d399", angle: (3 * Math.PI) / 2 },
  ];

  useFrame((_, delta) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group>
      <mesh position={[0, -0.3, 0]} receiveShadow>
        <cylinderGeometry args={[2.6, 2.8, 0.3, 24]} />
        <meshStandardMaterial color="#1f1916" roughness={0.85} />
      </mesh>
      <group ref={orbitRef} position={[0, 1.2, 0]}>
        {stages.map((s) => {
          const x = Math.cos(s.angle) * 1.6;
          const z = Math.sin(s.angle) * 1.6;
          return (
            <group key={s.label} position={[x, 0, z]}>
              <mesh>
                <octahedronGeometry args={[0.32, 0]} />
                <meshStandardMaterial
                  color={s.color}
                  emissive={s.color}
                  emissiveIntensity={1.4}
                />
              </mesh>
              <Html position={[0, 0.55, 0]} center distanceFactor={10}>
                <div className="pointer-events-none whitespace-nowrap rounded bg-black/85 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-mono text-emerald-200">
                  {s.label}
                </div>
              </Html>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function SpatialVisualizer3D({
  type,
  position,
}: {
  type: Visualizer3DType;
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      {type === "neural-network" && <NeuralNetwork3D />}
      {type === "gradient-descent" && <GradientDescent3D />}
      {type === "system-monoliths" && <SystemMonoliths3D />}
      {type === "agent-orbit" && <AgentOrbit3D />}
    </group>
  );
}
