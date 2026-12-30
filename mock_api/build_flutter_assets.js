'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const { createInitialData } = require('./data/seed');

const demoRoot = path.resolve(__dirname, '..');
const sharedAssetsRoot = path.resolve(demoRoot, '..', 'packages', 'go_umroh_shared', 'assets');
const imagesOut = path.join(sharedAssetsRoot, 'images');
const dataOut = path.join(sharedAssetsRoot, 'data');
const mockOut = path.join(sharedAssetsRoot, 'mock');

fs.mkdirSync(imagesOut, { recursive: true });
fs.mkdirSync(dataOut, { recursive: true });
fs.mkdirSync(mockOut, { recursive: true });

// 1. Export seed.json (offline fallback for MockOverlayStore)
const db = createInitialData();
fs.writeFileSync(path.join(mockOut, 'seed.json'), JSON.stringify(db, null, 2) + '\n');
console.log('Exported assets/mock/seed.json');

// 2. Export quran_id.json from demo/assets/quran-id.js
const quranJsPath = path.join(demoRoot, 'assets', 'quran-id.js');
const quranJs = fs.readFileSync(quranJsPath, 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(quranJs, sandbox);
if (!sandbox.window.SAFAR_QURAN || !Array.isArray(sandbox.window.SAFAR_QURAN.surahs)) {
  throw new Error('Failed to parse window.SAFAR_QURAN from quran-id.js');
}
fs.writeFileSync(path.join(dataOut, 'quran_id.json'), JSON.stringify(sandbox.window.SAFAR_QURAN));
fs.copyFileSync(
  path.join(demoRoot, 'assets', 'QURANJSON-LICENSE.txt'),
  path.join(dataOut, 'QURANJSON-LICENSE.txt')
);
console.log(`Exported assets/data/quran_id.json (${sandbox.window.SAFAR_QURAN.surahs.length} surahs)`);

// 3. Convert photos to WebP (fallback to JPG if cwebp unavailable)
let hasCwebp = false;
try {
  execFileSync('cwebp', ['-version'], { stdio: 'ignore' });
  hasCwebp = true;
} catch (_) {
  hasCwebp = false;
}

const photoNames = ['makkah', 'madinah', 'mina'];
photoNames.forEach((name) => {
  const src = path.join(demoRoot, 'assets', `${name}.jpg`);
  if (!fs.existsSync(src)) return;
  if (hasCwebp) {
    const dest = path.join(imagesOut, `${name}.webp`);
    execFileSync('cwebp', ['-q', '82', src, '-o', dest], { stdio: 'ignore' });
    const srcKb = Math.round(fs.statSync(src).size / 1024);
    const dstKb = Math.round(fs.statSync(dest).size / 1024);
    console.log(`Converted ${name}.jpg (${srcKb}KB) -> ${name}.webp (${dstKb}KB)`);
  } else {
    const dest = path.join(imagesOut, `${name}.jpg`);
    fs.copyFileSync(src, dest);
    console.log(`Copied ${name}.jpg (cwebp unavailable)`);
  }
});

console.log('Flutter shared assets ready in packages/go_umroh_shared/assets/');
