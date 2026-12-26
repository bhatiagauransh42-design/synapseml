import * as THREE from "three";
import type { DisposableRegistry } from "./types";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not allocate 2D canvas context for procedural texture");
  }
  return [canvas, ctx];
}

function seededNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function toTexture(
  canvas: HTMLCanvasElement,
  registry: DisposableRegistry,
  opts: { srgb?: boolean; repeatX?: number; repeatY?: number } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  tex.colorSpace = opts.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  registry.textures.push(tex);
  return tex;
}

export interface ProceduralTextureSet {
  hinokiMap: THREE.CanvasTexture;
  hinokiBump: THREE.CanvasTexture;
  lacquerRedMap: THREE.CanvasTexture;
  lacquerBlackMap: THREE.CanvasTexture;
  goldInlayBump: THREE.CanvasTexture;
  karakusaBump: THREE.CanvasTexture;
  hadaSteelMap: THREE.CanvasTexture;
  hamonAlphaMap: THREE.CanvasTexture;
  samegawaBump: THREE.CanvasTexture;
  itoBraidMap: THREE.CanvasTexture;
  karesansuiBump: THREE.CanvasTexture;
  wetStoneRoughness: THREE.CanvasTexture;
  washiPaperMap: THREE.CanvasTexture;
  metalRoughnessMap: THREE.CanvasTexture;
  runeEmissiveMap: THREE.CanvasTexture;
  lanternEmissiveMap: THREE.CanvasTexture;
}

export function createProceduralTextures(registry: DisposableRegistry): ProceduralTextureSet {
  const rand = seededNoise(40602026);

  // 1. Hinoki wood albedo & bump
  const [hinokiC, hCtx] = makeCanvas(512, 512);
  const [hinokiBC, hbCtx] = makeCanvas(512, 512);
  hCtx.fillStyle = "#261a12";
  hCtx.fillRect(0, 0, 512, 512);
  hbCtx.fillStyle = "#808080";
  hbCtx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x++) {
    const wave = Math.sin(x * 0.08) * 10 + Math.cos(x * 0.23) * 4;
    const tone = Math.floor(24 + 14 * Math.sin(x * 0.14 + wave * 0.1) + rand() * 8);
    hCtx.fillStyle = `rgb(${tone + 14}, ${tone + 4}, ${Math.max(8, tone - 4)})`;
    hCtx.fillRect(x, 0, 1, 512);

    const bump = Math.floor(115 + 32 * Math.sin(x * 0.19) + rand() * 14);
    hbCtx.fillStyle = `rgb(${bump}, ${bump}, ${bump})`;
    hbCtx.fillRect(x, 0, 1, 512);
  }
  // Plank seams & aged patina streaks
  for (let p = 0; p < 5; p++) {
    const px = p * 102;
    hCtx.fillStyle = "rgba(8,5,3,0.75)";
    hCtx.fillRect(px, 0, 3, 512);
    hbCtx.fillStyle = "#202020";
    hbCtx.fillRect(px, 0, 3, 512);
  }
  for (let i = 0; i < 160; i++) {
    hCtx.fillStyle = "rgba(12,8,5,0.22)";
    hCtx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 2, 18 + rand() * 55);
  }

  // 2. Vermilion shu-iro lacquer with subtle gold-leaf flake
  const [redC, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = "#8f1d1b";
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 380; i++) {
    rCtx.fillStyle = i % 9 === 0 ? "rgba(218,178,92,0.24)" : "rgba(50,8,7,0.16)";
    rCtx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2, 1 + rand() * 2);
  }

  // 3. Black urushi lacquer with subtle gold flake
  const [blkC, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = "#100e0d";
  bCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    bCtx.fillStyle = i % 10 === 0 ? "rgba(201,162,77,0.28)" : "rgba(28,24,22,0.3)";
    bCtx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2, 1 + rand() * 2);
  }

  // 4. Gold inlay flake bump
  const [goldBC, gbCtx] = makeCanvas(256, 256);
  gbCtx.fillStyle = "#808080";
  gbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const v = Math.floor(95 + rand() * 75);
    gbCtx.fillStyle = `rgb(${v},${v},${v})`;
    gbCtx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }

  // 5. Tomoe / Karakusa engraved metal fitting bump map
  const [karaC, kCtx] = makeCanvas(512, 512);
  kCtx.fillStyle = "#707070";
  kCtx.fillRect(0, 0, 512, 512);
  kCtx.strokeStyle = "#dcdcdc";
  kCtx.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) {
    for (let x = 64; x < 512; x += 128) {
      kCtx.beginPath();
      kCtx.arc(x, y, 36, 0, Math.PI * 2);
      kCtx.stroke();
      for (let t = 0; t < 3; t++) {
        const a = (t * Math.PI * 2) / 3;
        kCtx.beginPath();
        kCtx.arc(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 11, a, a + Math.PI * 1.45);
        kCtx.stroke();
      }
    }
  }

  // 6. Folded steel (hada) grain for katana blade
  const [hadaC, haCtx] = makeCanvas(256, 512);
  haCtx.fillStyle = "#b8c0cc";
  haCtx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 2) {
    const ripple = Math.sin(y * 0.11) * 12;
    haCtx.strokeStyle = y % 4 === 0 ? "rgba(255,255,255,0.22)" : "rgba(70,80,96,0.18)";
    haCtx.beginPath();
    haCtx.moveTo(0, y);
    haCtx.bezierCurveTo(85, y + ripple, 170, y - ripple, 256, y);
    haCtx.stroke();
  }

  // 7. Hamon temper line mask
  const [hamonC, hmCtx] = makeCanvas(256, 512);
  hmCtx.fillStyle = "#000000";
  hmCtx.fillRect(0, 0, 256, 512);
  hmCtx.fillStyle = "#ffffff";
  hmCtx.beginPath();
  hmCtx.moveTo(0, 0);
  for (let y = 0; y <= 512; y += 16) {
    const x = 135 + Math.sin(y * 0.08) * 16 + Math.cos(y * 0.19) * 8;
    hmCtx.lineTo(x, y);
  }
  hmCtx.lineTo(0, 512);
  hmCtx.closePath();
  hmCtx.fill();

  // 8. Samegawa (ray-skin) bump
  const [sameC, sCtx] = makeCanvas(256, 256);
  sCtx.fillStyle = "#303030";
  sCtx.fillRect(0, 0, 256, 256);
  for (let y = 8; y < 256; y += 12) {
    for (let x = (y % 24 === 0 ? 6 : 12); x < 256; x += 12) {
      const grad = sCtx.createRadialGradient(x, y, 0.5, x, y, 5);
      grad.addColorStop(0, "#f5f5f5");
      grad.addColorStop(1, "#303030");
      sCtx.fillStyle = grad;
      sCtx.beginPath();
      sCtx.arc(x, y, 5, 0, Math.PI * 2);
      sCtx.fill();
    }
  }

  // 9. Ito diamond braid
  const [itoC, iCtx] = makeCanvas(256, 256);
  iCtx.fillStyle = "#181412";
  iCtx.fillRect(0, 0, 256, 256);
  iCtx.strokeStyle = "#2d241e";
  iCtx.lineWidth = 10;
  for (let k = -256; k < 512; k += 32) {
    iCtx.beginPath();
    iCtx.moveTo(k, 0);
    iCtx.lineTo(k + 256, 256);
    iCtx.stroke();
    iCtx.beginPath();
    iCtx.moveTo(k + 256, 0);
    iCtx.lineTo(k, 256);
    iCtx.stroke();
  }

  // 10. Raked karesansui gravel wave bump
  const [gravelC, gCtx] = makeCanvas(512, 512);
  gCtx.fillStyle = "#808080";
  gCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const ridge = Math.floor(128 + 90 * Math.sin(y * 0.28));
    gCtx.fillStyle = `rgb(${ridge},${ridge},${ridge})`;
    gCtx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 4000; i++) {
    const v = Math.floor(70 + rand() * 120);
    gCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    gCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // 11. Wet stone floor roughness map
  const [wetC, wCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = "#484848";
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const pr = 24 + rand() * 70;
    const g = wCtx.createRadialGradient(px, py, 2, px, py, pr);
    g.addColorStop(0, "rgba(18,18,18,0.65)");
    g.addColorStop(1, "rgba(110,110,110,0)");
    wCtx.fillStyle = g;
    wCtx.beginPath();
    wCtx.arc(px, py, pr, 0, Math.PI * 2);
    wCtx.fill();
  }

  // 12. Washi lantern paper fibers
  const [washiC, waCtx] = makeCanvas(256, 256);
  waCtx.fillStyle = "#f4e6cc";
  waCtx.fillRect(0, 0, 256, 256);
  waCtx.strokeStyle = "rgba(180,140,88,0.22)";
  waCtx.lineWidth = 1;
  for (let i = 0; i < 240; i++) {
    waCtx.beginPath();
    const sx = rand() * 256;
    const sy = rand() * 256;
    waCtx.moveTo(sx, sy);
    waCtx.lineTo(sx + (rand() - 0.5) * 32, sy + (rand() - 0.5) * 32);
    waCtx.stroke();
  }

  // 13. Brushed metal & weathered patina roughness map
  const [mRoughC, mrCtx] = makeCanvas(512, 512);
  mrCtx.fillStyle = "#525252";
  mrCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const v = Math.floor(62 + Math.sin(y * 0.35) * 18 + rand() * 24);
    mrCtx.fillStyle = `rgb(${v},${v},${v})`;
    mrCtx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 180; i++) {
    const v = Math.floor(110 + rand() * 90);
    mrCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    mrCtx.beginPath();
    mrCtx.arc(rand() * 512, rand() * 512, 6 + rand() * 22, 0, Math.PI * 2);
    mrCtx.fill();
  }

  // 14. Engraved rune & gear-channel emissive map
  const [runeEmC, reCtx] = makeCanvas(512, 512);
  reCtx.fillStyle = "#000000";
  reCtx.fillRect(0, 0, 512, 512);
  reCtx.strokeStyle = "#ffffff";
  reCtx.lineWidth = 4;
  for (const r of [110, 175, 225]) {
    reCtx.beginPath();
    reCtx.arc(256, 256, r, 0, Math.PI * 2);
    reCtx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    reCtx.beginPath();
    reCtx.moveTo(256 + Math.cos(a) * 110, 256 + Math.sin(a) * 110);
    reCtx.lineTo(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225);
    reCtx.stroke();
  }

  // 15. Warm lantern candle-core emissive map
  const [lanEmC, leCtx] = makeCanvas(256, 256);
  const lg = leCtx.createRadialGradient(128, 128, 12, 128, 128, 128);
  lg.addColorStop(0, "#ffffff");
  lg.addColorStop(0.55, "#ffb454");
  lg.addColorStop(1, "#2a1204");
  leCtx.fillStyle = lg;
  leCtx.fillRect(0, 0, 256, 256);

  return {
    hinokiMap: toTexture(hinokiC, registry, { srgb: true, repeatX: 2, repeatY: 2 }),
    hinokiBump: toTexture(hinokiBC, registry, { repeatX: 2, repeatY: 2 }),
    lacquerRedMap: toTexture(redC, registry, { srgb: true, repeatX: 2, repeatY: 4 }),
    lacquerBlackMap: toTexture(blkC, registry, { srgb: true, repeatX: 2, repeatY: 2 }),
    goldInlayBump: toTexture(goldBC, registry, { repeatX: 4, repeatY: 4 }),
    karakusaBump: toTexture(karaC, registry, { repeatX: 2, repeatY: 2 }),
    hadaSteelMap: toTexture(hadaC, registry, { srgb: true, repeatX: 1, repeatY: 3 }),
    hamonAlphaMap: toTexture(hamonC, registry, { repeatX: 1, repeatY: 2 }),
    samegawaBump: toTexture(sameC, registry, { repeatX: 2, repeatY: 6 }),
    itoBraidMap: toTexture(itoC, registry, { srgb: true, repeatX: 1, repeatY: 4 }),
    karesansuiBump: toTexture(gravelC, registry, { repeatX: 4, repeatY: 4 }),
    wetStoneRoughness: toTexture(wetC, registry, { repeatX: 3, repeatY: 3 }),
    washiPaperMap: toTexture(washiC, registry, { srgb: true }),
    metalRoughnessMap: toTexture(mRoughC, registry, { repeatX: 2, repeatY: 2 }),
    runeEmissiveMap: toTexture(runeEmC, registry, { repeatX: 1, repeatY: 1 }),
    lanternEmissiveMap: toTexture(lanEmC, registry, { srgb: true }),
  };
}
