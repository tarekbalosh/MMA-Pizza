/**
 * Verifies every menu item has exactly one working .webp image.
 *
 *   node scripts/audit-menu-images.mjs
 *
 * Checks: item count == image count, all .webp, no PNG/JPG, no missing image,
 * no duplicate image on two items, no orphan file for a deleted item,
 * every path resolves under public/, and every file decodes as real WebP.
 */

import { readFile, readdir, access } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IMG_DIR = join(ROOT, 'public/images/menu');

/** Pull id/name/image out of lib/menuData.ts without a TS toolchain. */
async function readMenuItems() {
  const src = await readFile(join(ROOT, 'lib/menuData.ts'), 'utf8');
  const body = src.slice(src.indexOf('export const menuItems'), src.indexOf('export const categories'));
  const items = [];
  for (const block of body.split(/\n  \{\n/).slice(1)) {
    const field = n => block.match(new RegExp(`${n}:\\s*'([^']*)'`))?.[1];
    // `name` is a localized pair: name: { ar: '...', en: '...' }
    // Either half may be single- or double-quoted (names with an apostrophe).
    const q = "(?:'([^']*)'|\"([^\"]*)\")";
    const name = block.match(new RegExp(`name:\\s*\\{\\s*ar:\\s*${q},\\s*en:\\s*${q}\\s*\\}`));
    const id = field('id');
    if (id) items.push({
      id,
      name: name?.[1] ?? name?.[2],
      englishName: name?.[3] ?? name?.[4],
      image: field('image')
    });
  }
  return items;
}

const fail = [];
const warn = [];

const items = await readMenuItems();
const files = await readdir(IMG_DIR).catch(() => []);

console.log(`menu items: ${items.length}`);
console.log(`files in public/images/menu: ${files.length}\n`);

// --- per-item checks -------------------------------------------------------
const used = new Map();

for (const item of items) {
  const tag = `${item.id} (${item.englishName})`;

  if (!item.image) {
    fail.push(`${tag}: no image`);
    continue;
  }
  if (/^https?:/.test(item.image)) {
    fail.push(`${tag}: still points at a remote URL -> ${item.image}`);
    continue;
  }
  if (!item.image.startsWith('/images/menu/')) {
    fail.push(`${tag}: unexpected path -> ${item.image}`);
    continue;
  }
  if (extname(item.image).toLowerCase() !== '.webp') {
    fail.push(`${tag}: not a .webp -> ${item.image}`);
    continue;
  }

  const abs = join(ROOT, 'public', item.image);
  if (!(await access(abs).then(() => true, () => false))) {
    fail.push(`${tag}: broken path, file missing -> ${item.image}`);
    continue;
  }

  try {
    const meta = await sharp(abs).metadata();
    if (meta.format !== 'webp') fail.push(`${tag}: file is ${meta.format}, not webp -> ${item.image}`);
    else used.set(item.image, [...(used.get(item.image) ?? []), item.id]);
    if (meta.width !== 800 || meta.height !== 600) {
      warn.push(`${tag}: ${meta.width}x${meta.height} (others are 800x600)`);
    }
  } catch (e) {
    fail.push(`${tag}: unreadable image -> ${item.image} (${e.message})`);
  }
}

// --- collection-level checks ----------------------------------------------
for (const [path, ids] of used) {
  if (ids.length > 1) fail.push(`image reused by ${ids.length} items: ${path} <- ${ids.join(', ')}`);
}

const referenced = new Set(items.map(i => i.image?.replace('/images/menu/', '')).filter(Boolean));
for (const f of files) {
  if (f.startsWith('.')) continue;
  if (extname(f).toLowerCase() !== '.webp') fail.push(`non-webp file in image dir: ${f}`);
  else if (!referenced.has(f)) fail.push(`orphan image not used by any item: ${f}`);
}

const webpCount = files.filter(f => extname(f).toLowerCase() === '.webp').length;
if (webpCount !== items.length) {
  fail.push(`count mismatch: ${items.length} menu items but ${webpCount} webp files`);
}

// --- report ----------------------------------------------------------------
for (const w of warn) console.log(`WARN  ${w}`);
for (const f of fail) console.log(`FAIL  ${f}`);

console.log(fail.length === 0 ? '\nPASS — every menu item has one working .webp image.' : `\n${fail.length} problem(s).`);
process.exit(fail.length > 0 ? 1 : 0);
