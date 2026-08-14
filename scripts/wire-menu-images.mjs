/**
 * Points every item in lib/menuData.ts at its generated /images/menu/*.webp file
 * and drops the now-unused IMG placeholder table.
 *
 *   node scripts/wire-menu-images.mjs          # refuses if any .webp is missing
 *   node scripts/wire-menu-images.mjs --allow-missing
 *
 * Only the `image:` field is touched — ids, names, prices and categories are
 * left exactly as they are.
 */

import { readFile, writeFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROMPTS } from './menu-image-prompts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'lib/menuData.ts');
const allowMissing = process.argv.includes('--allow-missing');

const missing = [];
for (const p of PROMPTS) {
  const abs = join(ROOT, 'public/images/menu', p.file);
  if (!(await access(abs).then(() => true, () => false))) missing.push(p.file);
}
if (missing.length && !allowMissing) {
  console.error(`Refusing to wire — ${missing.length} image(s) not generated yet:`);
  for (const m of missing) console.error(`  ${m}`);
  console.error('\nRun scripts/generate-menu-images.mjs first, or pass --allow-missing.');
  process.exit(1);
}

let src = await readFile(DATA, 'utf8');
const before = src;
const notFound = [];

for (const { id, file } of PROMPTS) {
  // Match the `image:` line inside the object literal that starts with this id.
  const re = new RegExp(`(id: '${id}',[\\s\\S]*?\\n    image: )[^\\n]*`, 'm');
  if (!re.test(src)) {
    notFound.push(id);
    continue;
  }
  src = src.replace(re, `$1'/images/menu/${file}',`);
}

if (notFound.length) {
  console.error(`Could not locate these ids in lib/menuData.ts: ${notFound.join(', ')}`);
  process.exit(1);
}

// Remove the placeholder photo table — every item now has its own file.
src = src.replace(/\/\*\* Photos are decorative only[\s\S]*?\n\};\n\n/, '');

if (src === before) {
  console.log('No changes — menuData.ts already wired.');
  process.exit(0);
}

await writeFile(DATA, src);
console.log(`Wired ${PROMPTS.length} items in lib/menuData.ts to /images/menu/*.webp`);
if (missing.length) console.log(`(${missing.length} file(s) still missing — run the audit after generating them.)`);
