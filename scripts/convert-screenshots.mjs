import sharp from 'sharp';
import { readdir, stat, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = join(ROOT, 'assets/images');
const OUT_DIR = join(ROOT, 'public/images/menu');
const MAX_WIDTH = 800;
const WEBP_QUALITY = 80;

const MAPPINGS = [
  ['Screenshot 2026-06-16 155219.png', 'juice-pineapple.webp'],
  ['Screenshot 2026-06-19 094641.png', 'juice-watermelon.webp'],
  ['Screenshot 2026-06-19 100728.png', 'juice-carrot.webp'],
  ['Screenshot 2026-06-19 100933.png', 'juice-orange-carrot.webp'],
  ['Screenshot 2026-06-19 101152.png', 'juice-lemon.webp'],
  ['Screenshot 2026-06-19 101350.png', 'juice-lemon-mint.webp'],
  ['Screenshot 2026-06-19 101542.png', 'juice-apple.webp'],
  ['Screenshot 2026-06-19 101746.png', 'juice-mango.webp'],
  ['Screenshot 2026-06-19 101958.png', 'ice-lemon-tea.webp'],
  ['Screenshot 2026-06-19 102156.png', 'barbican.webp'],
  ['Screenshot 2026-06-19 102324.png', 'mineral-water.webp'],
  ['Screenshot 2026-06-19 102551.png', 'cheese-kunafa.webp'],
  ['Screenshot 2026-06-19 102738.png', 'basbosa.webp'],
  ['Screenshot 2026-06-19 102936.png', 'turkish-coffee.webp'],
  ['Screenshot 2026-06-19 103711.png', 'tea.webp'],
  ['Screenshot 2026-06-19 103844.png', 'adani-tea.webp'],
  ['Screenshot 2026-06-19 104812.png', 'hot-chocolate.webp'],
  ['Screenshot 2026-06-19 104951.png', 'honey-ginger.webp'],
  ['Screenshot 2026-06-19 105155.png', 'honey-lemon.webp'],
];

async function run() {
  console.log('Converting screenshots...');
  for (const [srcName, outName] of MAPPINGS) {
    const srcPath = join(SRC_DIR, srcName);
    const outPath = join(OUT_DIR, outName);
    try {
      await sharp(srcPath)
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY, effort: 5 })
        .toFile(outPath);
      console.log(`OK: ${outName}`);
    } catch (err) {
      console.log(`FAIL: ${outName} - ${err.message}`);
    }
  }
}

run();
