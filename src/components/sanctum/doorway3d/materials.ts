import * as THREE from "three";
import type { ProceduralTextureSet } from "./textures";
import type { DisposableRegistry } from "./types";

export interface SanctumMaterialLibrary {
  hinokiWood: THREE.MeshPhysicalMaterial;
  vermilionLacquer: THREE.MeshPhysicalMaterial;
  blackLacquer: THREE.MeshPhysicalMaterial;
  agedGold: THREE.MeshPhysicalMaterial;
  karakusaGold: THREE.MeshPhysicalMaterial;
  ironStud: THREE.MeshStandardMaterial;
  kawaraTile: THREE.MeshStandardMaterial;
  stoneToroo: THREE.MeshStandardMaterial;
  wetStoneFloor: THREE.MeshPhysicalMaterial;
  karesansuiGravel: THREE.MeshStandardMaterial;
  mossPatch: THREE.MeshStandardMaterial;
  shimenawaRope: THREE.MeshPhysicalMaterial;
  shidePaper: THREE.MeshPhysicalMaterial;
  washiLantern: THREE.MeshPhysicalMaterial;
  katanaSteel: THREE.MeshPhysicalMaterial;
  katanaHamonEdge: THREE.MeshStandardMaterial;
  tsukaSamegawa: THREE.MeshStandardMaterial;
  tsukaIto: THREE.MeshPhysicalMaterial;
  redSlotGlow: THREE.MeshStandardMaterial;
  gearGold: THREE.MeshPhysicalMaterial;
  gearRed: THREE.MeshPhysicalMaterial;
  gearBronze: THREE.MeshPhysicalMaterial;
  gearTeal: THREE.MeshPhysicalMaterial;
}

function track<T extends THREE.Material>(mat: T, registry: DisposableRegistry): T {
  registry.materials.push(mat);
  return mat;
}

export function createSanctumMaterials(
  tex: ProceduralTextureSet,
  registry: DisposableRegistry
): SanctumMaterialLibrary {
  return {
    hinokiWood: track(
      new THREE.MeshPhysicalMaterial({
        map: tex.hinokiMap,
        bumpMap: tex.hinokiBump,
        roughnessMap: tex.hinokiBump,
        bumpScale: 0.035,
        roughness: 0.72,
        metalness: 0.06,
        clearcoat: 0.16,
        clearcoatRoughness: 0.5,
      }),
      registry
    ),
    vermilionLacquer: track(
      new THREE.MeshPhysicalMaterial({
        map: tex.lacquerRedMap,
        roughnessMap: tex.metalRoughnessMap,
        roughness: 0.28,
        metalness: 0.08,
        clearcoat: 0.94,
        clearcoatRoughness: 0.12,
      }),
      registry
    ),
    blackLacquer: track(
      new THREE.MeshPhysicalMaterial({
        map: tex.lacquerBlackMap,
        roughnessMap: tex.metalRoughnessMap,
        roughness: 0.24,
        metalness: 0.14,
        clearcoat: 0.96,
        clearcoatRoughness: 0.1,
      }),
      registry
    ),
    agedGold: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#b88d3d"),
        bumpMap: tex.goldInlayBump,
        roughnessMap: tex.metalRoughnessMap,
        bumpScale: 0.018,
        metalness: 0.9,
        roughness: 0.36,
        anisotropy: 0.65,
        clearcoat: 0.18,
      }),
      registry
    ),
    karakusaGold: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#c49642"),
        bumpMap: tex.karakusaBump,
        bumpScale: 0.032,
        metalness: 0.86,
        roughness: 0.36,
        anisotropy: 0.5,
      }),
      registry
    ),
    ironStud: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#25272b"),
        metalness: 0.85,
        roughness: 0.42,
      }),
      registry
    ),
    kawaraTile: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1f2126"),
        roughness: 0.52,
        metalness: 0.18,
      }),
      registry
    ),
    stoneToroo: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#3a3836"),
        bumpMap: tex.goldInlayBump,
        bumpScale: 0.025,
        roughness: 0.88,
        metalness: 0.04,
      }),
      registry
    ),
    wetStoneFloor: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#141518"),
        roughnessMap: tex.wetStoneRoughness,
        roughness: 0.24,
        metalness: 0.18,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
      }),
      registry
    ),
    karesansuiGravel: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#3b3936"),
        bumpMap: tex.karesansuiBump,
        bumpScale: 0.055,
        roughness: 0.94,
        metalness: 0.02,
      }),
      registry
    ),
    mossPatch: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#263b22"),
        roughness: 0.92,
        metalness: 0.0,
      }),
      registry
    ),
    shimenawaRope: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#a88b5a"),
        roughness: 0.86,
        metalness: 0.0,
        sheen: 0.75,
        sheenColor: new THREE.Color("#dfd0b2"),
        sheenRoughness: 0.7,
      }),
      registry
    ),
    shidePaper: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#f0e8da"),
        roughness: 0.72,
        metalness: 0.0,
        sheen: 0.5,
        side: THREE.DoubleSide,
      }),
      registry
    ),
    washiLantern: track(
      new THREE.MeshPhysicalMaterial({
        map: tex.washiPaperMap,
        emissiveMap: tex.lanternEmissiveMap,
        color: new THREE.Color("#ffd99e"),
        emissive: new THREE.Color("#ff9933"),
        emissiveIntensity: 1.75,
        roughness: 0.65,
        transmission: 0.22,
        thickness: 0.3,
      }),
      registry
    ),
    katanaSteel: track(
      new THREE.MeshPhysicalMaterial({
        map: tex.hadaSteelMap,
        roughnessMap: tex.metalRoughnessMap,
        color: new THREE.Color("#dce3ee"),
        metalness: 0.98,
        roughness: 0.16,
        anisotropy: 0.85,
        clearcoat: 0.45,
        clearcoatRoughness: 0.08,
      }),
      registry
    ),
    katanaHamonEdge: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#ffffff"),
        emissive: new THREE.Color("#ffe5b4"),
        emissiveMap: tex.hamonAlphaMap,
        emissiveIntensity: 0.55,
        alphaMap: tex.hamonAlphaMap,
        transparent: true,
        opacity: 0.88,
        metalness: 0.95,
        roughness: 0.08,
      }),
      registry
    ),
    tsukaSamegawa: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#d9d0be"),
        bumpMap: tex.samegawaBump,
        bumpScale: 0.02,
        roughness: 0.65,
        metalness: 0.05,
      }),
      registry
    ),
    tsukaIto: track(
      new THREE.MeshPhysicalMaterial({
        map: tex.itoBraidMap,
        color: new THREE.Color("#1f1612"),
        roughness: 0.75,
        sheen: 0.6,
        sheenColor: new THREE.Color("#6b4c3b"),
      }),
      registry
    ),
    redSlotGlow: track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#070505"),
        emissive: new THREE.Color("#d96b1f"),
        emissiveIntensity: 0.0,
        roughness: 0.8,
        metalness: 0.2,
      }),
      registry
    ),
    gearGold: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#b58a3a"),
        roughnessMap: tex.metalRoughnessMap,
        emissiveMap: tex.runeEmissiveMap,
        emissive: new THREE.Color("#ffb84d"),
        emissiveIntensity: 0.22,
        metalness: 0.9,
        roughness: 0.34,
        anisotropy: 0.7,
      }),
      registry
    ),
    gearRed: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#7d4e24"),
        roughnessMap: tex.metalRoughnessMap,
        emissiveMap: tex.runeEmissiveMap,
        emissive: new THREE.Color("#e04a24"),
        emissiveIntensity: 0.24,
        metalness: 0.84,
        roughness: 0.36,
        clearcoat: 0.35,
      }),
      registry
    ),
    gearBronze: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#6e5226"),
        roughnessMap: tex.metalRoughnessMap,
        emissiveMap: tex.runeEmissiveMap,
        emissive: new THREE.Color("#d99a3b"),
        emissiveIntensity: 0.18,
        metalness: 0.88,
        roughness: 0.38,
        anisotropy: 0.55,
      }),
      registry
    ),
    gearTeal: track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#495d54"),
        roughnessMap: tex.metalRoughnessMap,
        emissiveMap: tex.runeEmissiveMap,
        emissive: new THREE.Color("#5ec9a4"),
        emissiveIntensity: 0.24,
        metalness: 0.85,
        roughness: 0.36,
        anisotropy: 0.55,
      }),
      registry
    ),
  };
}
