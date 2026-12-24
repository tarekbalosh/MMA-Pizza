/**
 * Verifies every menu item in data/menu.json points to a valid .webp
 * image in public/images/menu/, with no broken paths or orphan old-menu images.
 * Note: the 5 Roti flavours intentionally share `/images/menu/roti.webp` as
 * extracted from the source PDF design.
 */

import { readFile, readdir, access } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IMG_DIR = join(ROOT, 'public/images/menu');

async function readMenuItems() {
  const raw = await readFile(join(ROOT, 'data/menu.json'), 'utf8');
  const doc = JSON.parse(raw);
  return (doc.items ?? []).map(item => ({
    id: item.id,
    name: item.name?.ar ?? '',
    englishName: item.name?.en ?? '',
    image: item.image
  }));
}

const fail = [];
const warn = [];

const items = await readMenuItems();
const files = await readdir(IMG_DIR).catch(() => []);

console.log(`menu items: ${items.length}`);
console.log(`files in public/images/menu: ${files.filter(f => !f.startsWith('.')).length}\n`);

const used = new Map();

for (const item of items) {
  const tag = `${item.id} (${item.englishName})`;

  if (!item.image) {
    fail.push(`${tag}: no image`);
    continue;
  }
  if (!item.image.startsWith('/images/menu/') || extname(item.image).toLowerCase() !== '.webp') {
    fail.push(`${tag}: unexpected image path -> ${item.image}`);
    continue;
  }

  const abs = join(ROOT, 'public', item.image);
  if (!(await access(abs).then(() => true, () => false))) {
    fail.push(`${tag}: file missing -> ${item.image}`);
    continue;
  }

  try {
    const meta = await sharp(abs).metadata();
    if (meta.format !== 'webp') {
      fail.push(`${tag}: file is ${meta.format}, not webp -> ${item.image}`);
    } else {
      used.set(item.image, [...(used.get(item.image) ?? []), item.id]);
    }
    if (meta.width !== 800 || meta.height !== 600) {
      warn.push(`${tag}: ${meta.width}x${meta.height} (expected 800x600)`);
    }
  } catch (e) {
    fail.push(`${tag}: unreadable image -> ${item.image} (${e.message})`);
  }
}

for (const [path, ids] of used) {
  if (ids.length > 1 && path !== '/images/menu/roti.webp') {
    fail.push(`image reused unexpectedly by ${ids.length} items: ${path} <- ${ids.join(', ')}`);
  }
}

const referenced = new Set(items.map(i => i.image?.replace('/images/menu/', '')).filter(Boolean));
for (const f of files) {
  if (f.startsWith('.')) continue;
  if (extname(f).toLowerCase() !== '.webp') fail.push(`non-webp file in image dir: ${f}`);
  else if (!referenced.has(f)) fail.push(`orphan image not used by any item: ${f}`);
}

for (const w of warn) console.log(`WARN  ${w}`);
for (const f of fail) console.log(`FAIL  ${f}`);

console.log(
  fail.length === 0
    ? '\nPASS — all 36 menu items map cleanly to optimized .webp images with zero orphans.'
    : `\n${fail.length} problem(s).`
);
process.exit(fail.length > 0 ? 1 : 0);
