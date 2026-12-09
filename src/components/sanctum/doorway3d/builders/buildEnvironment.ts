import * as THREE from "three";
import type { DisposableRegistry } from "../types";

export interface EnvironmentHandles {
  root: THREE.Group;
  skyMat: THREE.ShaderMaterial;
  godRayMeshes: THREE.Mesh[];
  godRayMat: THREE.ShaderMaterial;
  petalsMesh: THREE.InstancedMesh;
  embersMesh: THREE.InstancedMesh;
  smokeMesh: THREE.InstancedMesh;
  sparksMesh: THREE.InstancedMesh;
  shockwaveMesh: THREE.Mesh;
  shockwaveMat: THREE.MeshBasicMaterial;
  envMap: THREE.Texture;
  update: (
    time: number,
    delta: number,
    opts: { doorOpen: number; sparkIntensity: number; shockwaveT: number; steamJetIntensity?: number; cosmic: number }
  ) => void;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  vRot: number;
  scale: number;
}

function makeParticles(count: number, bounds: [number, number, number], yMin: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    x: (((i * 73) % 100) / 100 - 0.5) * bounds[0],
    y: yMin + (((i * 37) % 100) / 100) * bounds[1],
    z: (((i * 19) % 100) / 100 - 0.5) * bounds[2],
    vx: (((i * 29) % 100) / 100 - 0.5) * 0.25,
    vy: 0.15 + (((i * 17) % 100) / 100) * 0.35,
    vz: (((i * 41) % 100) / 100 - 0.5) * 0.25,
    rot: ((i * 53) % 628) / 100,
    vRot: (((i * 61) % 100) / 100 - 0.5) * 2.2,
    scale: 0.03 + (((i * 13) % 100) / 100) * 0.04,
  }));
}

export function buildProceduralEnvironment(
  renderer: THREE.WebGLRenderer,
  registry: DisposableRegistry,
  particleDensity: number
): EnvironmentHandles {
  const root = new THREE.Group();

  // 1. Pre-dawn blue-violet sky fading to warm horizon gold
  const skyGeo = new THREE.SphereGeometry(48, 32, 24);
  registry.geometries.push(skyGeo);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uCosmic: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uCosmic;
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 zenithNatural = vec3(0.055, 0.075, 0.145);
        vec3 midNatural = vec3(0.11, 0.13, 0.22);
        vec3 horizonNatural = vec3(0.19, 0.17, 0.24);

        vec3 zenithCosmic = vec3(0.015, 0.03, 0.06);
        vec3 horizonCosmic = vec3(0.05, 0.26, 0.2);

        vec3 skyNat = mix(horizonNatural, mix(midNatural, zenithNatural, smoothstep(0.45, 0.85, h)), smoothstep(0.32, 0.68, h));
        vec3 skyCos = mix(horizonCosmic, zenithCosmic, smoothstep(0.35, 0.85, h));
        vec3 col = mix(skyNat, skyCos, uCosmic);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  registry.materials.push(skyMat);
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  root.add(skyDome);

  // Bake procedural PMREM environment map from sky dome + warm lantern highlights
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(skyGeo, skyMat));
  const envWarmLight = new THREE.Mesh(
    new THREE.SphereGeometry(2, 8, 8),
    new THREE.MeshBasicMaterial({ color: "#ffb85c" })
  );
  envWarmLight.position.set(0, 3, -6);
  envScene.add(envWarmLight);
  const envTarget = pmrem.fromScene(envScene, 0.04);
  const envMap = envTarget.texture;
  registry.textures.push(envMap);
  pmrem.dispose();
  envWarmLight.geometry.dispose();
  (envWarmLight.material as THREE.Material).dispose();

  // 2. Volumetric Light Shafts (God Rays) pouring through parting doorway
  const rayGeo = new THREE.ConeGeometry(2.2, 11, 24, 1, true);
  registry.geometries.push(rayGeo);
  const godRayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uIntensity: { value: 0 },
      uColor: { value: new THREE.Color("#ffd488") },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uIntensity;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float edge = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 2.4);
        float fade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.2, vUv.y);
        float alpha = edge * fade * uIntensity * 0.11;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
  registry.materials.push(godRayMat);
  const godRayMeshes: THREE.Mesh[] = [];
  for (const [rx, ry, rz, rotX, rotZ] of [
    [0, 2.7, 1.8, Math.PI / 2.35, 0],
    [-0.7, 2.4, 1.9, Math.PI / 2.3, 0.14],
    [0.7, 2.4, 1.9, Math.PI / 2.3, -0.14],
  ] as const) {
    const ray = new THREE.Mesh(rayGeo, godRayMat);
    ray.position.set(rx, ry, rz);
    ray.rotation.set(rotX, 0, rotZ);
    root.add(ray);
    godRayMeshes.push(ray);
  }

  // 3. GPU-Instanced Sakura Petals, Floating Embers, Incense Smoke & Katana Sparks
  const petalCount = Math.max(24, Math.round(110 * particleDensity));
  const emberCount = Math.max(20, Math.round(80 * particleDensity));
  const smokeCount = Math.max(12, Math.round(35 * particleDensity));
  const sparkCount = 48;

  // Curved, notched Sakura petal geometry (not flat squares)
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.55);
  petalShape.quadraticCurveTo(0.52, -0.1, 0.36, 0.48);
  petalShape.lineTo(0, 0.28);
  petalShape.lineTo(-0.36, 0.48);
  petalShape.quadraticCurveTo(-0.52, -0.1, 0, -0.55);
  const petalGeo = new THREE.ShapeGeometry(petalShape, 4);
  const pPos = petalGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i);
    const py = pPos.getY(i);
    pPos.setZ(i, (px * px + py * py) * 0.28);
  }
  petalGeo.computeVertexNormals();
  const emberGeo = new THREE.OctahedronGeometry(0.5, 0);
  const smokeGeo = new THREE.PlaneGeometry(1.4, 1.4);
  const sparkGeo = new THREE.BoxGeometry(0.03, 0.18, 0.03);
  registry.geometries.push(petalGeo, emberGeo, smokeGeo, sparkGeo);

  const petalMat = new THREE.MeshBasicMaterial({
    color: "#e6b8d8",
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const emberMat = new THREE.MeshBasicMaterial({
    color: "#ff9b3d",
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });
  // Soft radial puff texture for incense smoke (no hard quad edges)
  const smokeCanvas = document.createElement("canvas");
  smokeCanvas.width = 128;
  smokeCanvas.height = 128;
  const sCtx = smokeCanvas.getContext("2d");
  if (sCtx) {
    const grad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(195,202,222,0.42)");
    grad.addColorStop(0.45, "rgba(160,168,192,0.16)");
    grad.addColorStop(1, "rgba(140,148,170,0.0)");
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
  }
  const smokeTex = new THREE.CanvasTexture(smokeCanvas);
  registry.textures.push(smokeTex);

  const smokeMat = new THREE.MeshBasicMaterial({
    map: smokeTex,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
  });
  const sparkMat = new THREE.MeshBasicMaterial({
    color: "#ffdd77",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  registry.materials.push(petalMat, emberMat, smokeMat, sparkMat);

  const petalsMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  const embersMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  const smokeMesh = new THREE.InstancedMesh(smokeGeo, smokeMat, smokeCount);
  const sparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);

  // 8 radial steam jet puffs around the circular vault perimeter (like ref_f3/ref_f4)
  const jetCount = 48;
  const jetMat = new THREE.MeshBasicMaterial({
    map: smokeTex,
    color: "#fff3db",
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  registry.materials.push(jetMat);
  const steamJetsMesh = new THREE.InstancedMesh(smokeGeo, jetMat, jetCount);
  root.add(petalsMesh, embersMesh, smokeMesh, sparksMesh, steamJetsMesh);

  const petals = makeParticles(petalCount, [12, 7.5, 9], 0.2);
  const embers = makeParticles(emberCount, [8, 6.5, 6], 0.1);
  const smokes = makeParticles(smokeCount, [6, 4.5, 3], 0.2);
  const sparks = Array.from({ length: sparkCount }, (_, i) => {
    const a = (i / sparkCount) * Math.PI * 2;
    const sp = 1.4 + ((i * 19) % 100) / 45;
    return {
      vx: Math.cos(a) * sp,
      vy: (Math.sin(i * 1.7) * 0.5 + 0.4) * sp,
      vz: Math.sin(a) * sp + 0.8,
    };
  });

  // 4. Floor Shockwave Ripple Ring (on Katana seat)
  const shockGeo = new THREE.RingGeometry(0.15, 0.26, 48);
  registry.geometries.push(shockGeo);
  const shockwaveMat = new THREE.MeshBasicMaterial({
    color: "#ff4838",
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  registry.materials.push(shockwaveMat);
  const shockwaveMesh = new THREE.Mesh(shockGeo, shockwaveMat);
  shockwaveMesh.rotation.x = -Math.PI / 2;
  shockwaveMesh.position.set(0, 0.04, 0.35);
  root.add(shockwaveMesh);

  const dummy = new THREE.Object3D();

  const update = (
    time: number,
    delta: number,
    opts: { doorOpen: number; sparkIntensity: number; shockwaveT: number; steamJetIntensity?: number; cosmic: number }
  ) => {
    skyMat.uniforms.uTime.value = time;
    skyMat.uniforms.uCosmic.value = opts.cosmic;
    godRayMat.uniforms.uIntensity.value = opts.doorOpen;
    godRayMat.uniforms.uColor.value.set(opts.cosmic > 0.5 ? "#54f5a8" : "#ffd488");

    // Sakura petals falling
    petals.forEach((p, i) => {
      p.y -= p.vy * delta * 0.7;
      p.x += Math.sin(time * 0.9 + i) * 0.28 * delta;
      p.rot += p.vRot * delta;
      if (p.y < 0.05) p.y = 7.2;
      dummy.position.set(p.x, p.y, p.z + 2.0);
      dummy.rotation.set(p.rot, p.rot * 0.6, p.rot * 0.4);
      dummy.scale.set(p.scale, p.scale * 1.4, p.scale);
      dummy.updateMatrix();
      petalsMesh.setMatrixAt(i, dummy.matrix);
    });
    petalsMesh.instanceMatrix.needsUpdate = true;

    // Rising embers
    embers.forEach((e, i) => {
      e.y += e.vy * delta * 0.65;
      e.x += Math.cos(time * 1.3 + i) * 0.14 * delta;
      if (e.y > 6.6) e.y = 0.2;
      dummy.position.set(e.x, e.y, e.z + 1.5);
      dummy.rotation.set(0, time + i, 0);
      dummy.scale.setScalar(e.scale * 0.65);
      dummy.updateMatrix();
      embersMesh.setMatrixAt(i, dummy.matrix);
    });
    embersMesh.instanceMatrix.needsUpdate = true;

    // Low-lying incense mist near stone floor (keeps vault crisp)
    smokes.forEach((s, i) => {
      s.y += s.vy * delta * 0.25;
      s.x += Math.sin(time * 0.4 + i) * 0.08 * delta;
      if (s.y > 1.45) s.y = 0.12;
      dummy.position.set(s.x * 1.4, s.y, s.z + 1.4);
      dummy.rotation.set(0, 0, s.rot + time * 0.08);
      dummy.scale.setScalar(1.1 + s.y * 0.35);
      dummy.updateMatrix();
      smokeMesh.setMatrixAt(i, dummy.matrix);
    });
    smokeMesh.instanceMatrix.needsUpdate = true;

    // Metal-on-lacquer sparks burst at Katana slot (0, 2.45, 0.22)
    sparkMat.opacity = opts.sparkIntensity;
    if (opts.sparkIntensity > 0.01) {
      const age = 1.0 - opts.sparkIntensity;
      sparks.forEach((sp, i) => {
        dummy.position.set(
          sp.vx * age * 0.85,
          2.45 + sp.vy * age * 0.7 - age * age * 1.1,
          0.25 + sp.vz * age * 0.6
        );
        dummy.rotation.set(sp.vy, sp.vx, age * 4);
        dummy.scale.setScalar(opts.sparkIntensity);
        dummy.updateMatrix();
        sparksMesh.setMatrixAt(i, dummy.matrix);
      });
      sparksMesh.instanceMatrix.needsUpdate = true;
    }

    // Radial steam jets around the circular vault rim (R ~ 2.02 around (0, 2.55))
    const jetInt = opts.steamJetIntensity ?? 0;
    jetMat.opacity = jetInt * 0.42;
    if (jetInt > 0.01) {
      const jetAngles = [0.55, 1.05, 2.09, 2.59, 3.69, 4.19, 5.23, 5.73];
      for (let i = 0; i < jetCount; i++) {
        const ang = jetAngles[i % jetAngles.length];
        const phase = ((time * 1.45 + (i / jetCount)) % 1.0);
        const rad = 1.92 + phase * 1.45;
        dummy.position.set(
          Math.cos(ang) * rad,
          2.55 + Math.sin(ang) * rad,
          0.35 + phase * 0.4
        );
        dummy.rotation.set(0, 0, ang + phase * 2.0);
        dummy.scale.setScalar((0.35 + phase * 0.85) * jetInt);
        dummy.updateMatrix();
        steamJetsMesh.setMatrixAt(i, dummy.matrix);
      }
      steamJetsMesh.instanceMatrix.needsUpdate = true;
    }

    // Shockwave ring across stone steps
    if (opts.shockwaveT > 0 && opts.shockwaveT < 1) {
      const s = 1 + opts.shockwaveT * 22;
      shockwaveMesh.scale.set(s, s, 1);
      shockwaveMat.opacity = (1 - opts.shockwaveT) * 0.85;
    } else {
      shockwaveMat.opacity = 0;
    }
  };

  return {
    root,
    skyMat,
    godRayMeshes,
    godRayMat,
    petalsMesh,
    embersMesh,
    smokeMesh,
    sparksMesh,
    shockwaveMesh,
    shockwaveMat,
    envMap,
    update,
  };
}
