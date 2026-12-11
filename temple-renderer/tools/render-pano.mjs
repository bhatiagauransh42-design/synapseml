// Renders 6 overscanned cubemap faces for a station via tools/snap.mjs,
// crops the center square with ffmpeg, stitches a seam-test image, and tiles to WebP.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT_ROOT = path.resolve(ROOT, '..');

const args = process.argv.slice(2);
const opt = {
  station: 'chumon',
  cam: '10,1.7,50',
  shadow: '10,2,30,65',
  crop: 2048,
  overscan: 2452,
  spp: 8,
  q: 'final',
  exp: 1.0,
  tileGrid: 4, // 4x4 (512px tiles at 2048px, 1024px tiles at 4096px)
  skipSnap: 0,
};

for (let i = 0; i < args.length; i++) {
  const k = args[i].replace(/^--/, '');
  if (k in opt) opt[k] = typeof opt[k] === 'number' ? +args[++i] : args[++i];
}

const [cx, cy, cz] = opt.cam.split(',').map(Number);
const focal = ((18 * opt.crop) / opt.overscan).toFixed(6);

// Photo Sphere Viewer CubemapAdapter face directions
const FACES = [
  { name: 'front', look: `${cx},${cy},${cz - 10}` },
  { name: 'right', look: `${cx + 10},${cy},${cz}` },
  { name: 'back', look: `${cx},${cy},${cz + 10}` },
  { name: 'left', look: `${cx - 10},${cy},${cz}` },
  { name: 'top', look: `${cx},${cy + 10},${cz - 0.001}` },
  { name: 'bottom', look: `${cx},${cy - 10},${cz + 0.001}` },
];

const masterRawDir = path.join(PROJECT_ROOT, 'masters', 'panos', opt.station, 'raw');
const masterFaceDir = path.join(PROJECT_ROOT, 'masters', 'panos', opt.station, 'faces');
const webDir = path.join(PROJECT_ROOT, 'public', 'temple', 'panos', opt.station);
fs.mkdirSync(masterRawDir, { recursive: true });
fs.mkdirSync(masterFaceDir, { recursive: true });
fs.mkdirSync(webDir, { recursive: true });

// Resolve ffmpeg (supports fresh winget install before terminal restart)
function findFfmpeg() {
  const exact = path.join(
    process.env.LOCALAPPDATA || '',
    'Microsoft', 'WinGet', 'Packages',
    'Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe',
    'ffmpeg-9.1-full_build', 'bin', 'ffmpeg.exe'
  );
  if (fs.existsSync(exact)) return exact;
  const winGetLink = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe');
  if (fs.existsSync(winGetLink)) return winGetLink;
  return 'ffmpeg';
}
const FFMPEG = findFfmpeg();

if (!opt.skipSnap) {
  const baseQuery = `q=${opt.q}&w=${opt.overscan}&h=${opt.overscan}&spp=${opt.spp}&dof=0&vignette=0&chromAb=0&flare=0&grain=0&clarity=0.12&exp=${opt.exp}&shadow=${opt.shadow}`;
  const snapArgs = [path.join(ROOT, 'tools', 'snap.mjs'), baseQuery];

  for (const f of FACES) {
    const viewQ = `cam=${opt.cam}&look=${f.look}&focal=${focal}`;
    snapArgs.push('--view', viewQ, path.join(masterRawDir, `${f.name}.png`));
  }

  console.log(`[render-pano] Rendering ${opt.station} (${opt.overscan}px overscan -> ${opt.crop}px crop, focal=${focal}mm, spp=${opt.spp}, q=${opt.q})`);
  const snapRes = spawnSync(process.execPath, snapArgs, { cwd: ROOT, stdio: 'inherit' });
  if (snapRes.status !== 0) process.exit(snapRes.status || 1);
}

// 1. Crop center crop x crop from overscan PNGs
for (const f of FACES) {
  const src = path.join(masterRawDir, `${f.name}.png`);
  const dst = path.join(masterFaceDir, `${f.name}.png`);
  const r = spawnSync(FFMPEG, [
    '-y', '-loglevel', 'error', '-i', src,
    '-vf', `crop=${opt.crop}:${opt.crop}`,
    dst,
  ], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
}

// 2. Stitch seam-test horizontal strip (left | front | right | back) + equirectangular projection
const seamStrip = path.join(masterFaceDir, 'seam_strip_4faces.jpg');
spawnSync(FFMPEG, [
  '-y', '-loglevel', 'error',
  '-i', path.join(masterFaceDir, 'left.png'),
  '-i', path.join(masterFaceDir, 'front.png'),
  '-i', path.join(masterFaceDir, 'right.png'),
  '-i', path.join(masterFaceDir, 'back.png'),
  '-filter_complex', 'hstack=inputs=4,scale=2048:-1',
  '-q:v', '2',
  seamStrip,
], { stdio: 'inherit' });

const seamEquirect = path.join(masterFaceDir, 'seam_equirect.jpg');
spawnSync(FFMPEG, [
  '-y', '-loglevel', 'error',
  '-i', path.join(masterFaceDir, 'right.png'),
  '-i', path.join(masterFaceDir, 'left.png'),
  '-i', path.join(masterFaceDir, 'top.png'),
  '-i', path.join(masterFaceDir, 'bottom.png'),
  '-i', path.join(masterFaceDir, 'front.png'),
  '-i', path.join(masterFaceDir, 'back.png'),
  '-filter_complex', '[0:v][1:v][2:v][3:v][4:v][5:v]hstack=inputs=6,v360=c6x1:equirect:w=2048:h=1024',
  '-q:v', '2',
  seamEquirect,
], { stdio: 'inherit' });

// 3. Generate web base (512px) + tiled 10-bit AVIF & WebP fallback faces for desktop & mobile
const baseDir = path.join(webDir, 'base');
fs.mkdirSync(baseDir, { recursive: true });
function encodeBoth(srcPng, vfFilter, outBaseNoExt, webpQ = '92', avifCrf = '20') {
  spawnSync(FFMPEG, [
    '-y', '-loglevel', 'error', '-i', srcPng,
    '-vf', vfFilter, '-c:v', 'libwebp', '-quality', webpQ,
    `${outBaseNoExt}.webp`,
  ], { stdio: 'inherit' });
  spawnSync(FFMPEG, [
    '-y', '-loglevel', 'error', '-i', srcPng,
    '-vf', vfFilter, '-c:v', 'libaom-av1', '-still-picture', '1',
    '-pix_fmt', 'yuv420p10le', '-crf', avifCrf, '-cpu-used', '6',
    `${outBaseNoExt}.avif`,
  ], { stdio: 'inherit' });
}

for (const f of FACES) {
  const src = path.join(masterFaceDir, `${f.name}.png`);
  encodeBoth(src, 'scale=512:512:flags=lanczos', path.join(baseDir, f.name), '88', '24');
}

// Tile helper for Photo Sphere Viewer CubemapTilesAdapter
function generateTiles(tierName, faceSize, grid) {
  const tileSize = Math.round(faceSize / grid);
  const tierDir = path.join(webDir, tierName);
  fs.mkdirSync(tierDir, { recursive: true });
  for (const f of FACES) {
    const src = path.join(masterFaceDir, `${f.name}.png`);
    for (let row = 0; row < grid; row++) {
      for (let col = 0; col < grid; col++) {
        const outBase = path.join(tierDir, `${f.name}_${col}_${row}`);
        const vf = `scale=${faceSize}:${faceSize}:flags=lanczos,crop=${tileSize}:${tileSize}:${col * tileSize}:${row * tileSize}`;
        encodeBoth(src, vf, outBase, '92', '20');
      }
    }
  }
}

generateTiles('desktop', opt.crop, opt.tileGrid);
generateTiles('mobile', Math.min(2048, opt.crop), opt.tileGrid);

console.log(`[render-pano] Done! Seam strip: ${seamStrip}`);
console.log(`[render-pano] Seam equirect: ${seamEquirect}`);
console.log(`[render-pano] Web tiles written to: ${webDir}`);
