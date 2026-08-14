/**
 * Replaces generated menu photos with real ones you shot yourself.
 *
 *   node scripts/import-menu-photos.mjs            # reads ./menu-photos
 *   node scripts/import-menu-photos.mjs --dir=~/Desktop/shots
 *
 * Drop your photos into the input folder named after either the target file or
 * the item id — extension and letter case don't matter:
 *
 *   shawarma-sandwich.jpg   ->  public/images/menu/shawarma-sandwich.webp
 *   cs-1.HEIC               ->  public/images/menu/shawarma-sandwich.webp
 *
 * Accepts jpg / jpeg / png / heic / heif / tif / webp (iPhone HEIC works).
 * Every photo is centre-cropped to 800x600 and written as WebP q82, matching
 * the generated set exactly, so the menu cards stay visually consistent.
 *
 * Only the items you supply are replaced — the rest are left alone.
 */

import { readdir, mkdir } from 'node:fs/promises';
import { join, extname, basename, resolve } from 'node:path';
import { homedir } from 'node:os';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PROMPTS } from './menu-image-prompts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public/images/menu');

const WIDTH = 800;
const HEIGHT = 600;
const WEBP_QUALITY = 82;
const ACCEPTED = new Set(['.jpg', '.jpeg', '.png', '.heic', '.heif', '.tif', '.tiff', '.webp']);

const dirArg = process.argv.find(a => a.startsWith('--dir='));
const IN_DIR = resolve(
  (dirArg ? dirArg.slice('--dir='.length) : join(ROOT, 'menu-photos')).replace(/^~/, homedir())
);

await mkdir(IN_DIR, { recursive: true });
await mkdir(OUT_DIR, { recursive: true });

// Both the output basename and the menu item id are valid photo names.
const target = new Map();
for (const p of PROMPTS) {
  const stem = basename(p.file, '.webp');
  target.set(stem, p);
  target.set(p.id, p);
}

const entries = (await readdir(IN_DIR)).filter(f => !f.startsWith('.'));
if (entries.length === 0) {
  console.log(`No photos in ${IN_DIR}`);
  console.log('\nName each photo after its item, e.g.:\n');
  for (const p of PROMPTS) console.log(`  ${basename(p.file, '.webp').padEnd(30)}  ${p.label}`);
  process.exit(0);
}

const done = [];
const skipped = [];

for (const entry of entries) {
  const ext = extname(entry).toLowerCase();
  if (!ACCEPTED.has(ext)) {
    skipped.push(`${entry} — unsupported extension`);
    continue;
  }

  const item = target.get(basename(entry, ext).toLowerCase().trim());
  if (!item) {
    skipped.push(`${entry} — name matches no menu item`);
    continue;
  }

  try {
    const { width, height } = await sharp(join(IN_DIR, entry)).metadata();
    if (width < WIDTH || height < HEIGHT) {
      console.log(`  warn  ${entry} is ${width}x${height}, smaller than ${WIDTH}x${HEIGHT} — will upscale`);
    }
    await sharp(join(IN_DIR, entry))
      .rotate() // honour EXIF orientation from phone cameras
      .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
      .webp({ quality: WEBP_QUALITY, effort: 5 })
      .toFile(join(OUT_DIR, item.file));
    console.log(`  ok    ${entry}  ->  ${item.file}  (${item.label})`);
    done.push(item.id);
  } catch (e) {
    skipped.push(`${entry} — ${e.message}`);
  }
}

const remaining = PROMPTS.filter(p => !done.includes(p.id));

console.log(`\nimported: ${done.length}   skipped: ${skipped.length}   still generated: ${remaining.length}`);
for (const s of skipped) console.log(`  SKIP  ${s}`);
if (remaining.length) {
  console.log('\nStill using a generated photo:');
  for (const p of remaining) console.log(`  ${basename(p.file, '.webp').padEnd(30)}  ${p.label}`);
}
console.log('\nNext: npm run menu:audit');
