/**
 * convert-menu-images.mjs
 *
 * Converts source images from assets/images/ (Arabic-named JPG/PNG) to
 * optimized WebP files in public/images/menu/.
 *
 * Uses sharp for high-quality resizing and WebP conversion.
 * Max width: 800px, preserves aspect ratio, WebP quality: 80.
 */

import sharp from 'sharp';
import { readdir, stat, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = join(ROOT, 'assets/images');
const OUT_DIR = join(ROOT, 'public/images/menu');
const MAX_WIDTH = 800;
const WEBP_QUALITY = 80;

await mkdir(OUT_DIR, { recursive: true });

// ============================================================
// MAPPING: Arabic source filename -> WebP output filename
// Each entry: [sourceFileName, outputWebpName]
// ============================================================
const MAPPINGS = [
  // --- Salads & Appetizers ---
  ['سلطة عربية.jpg', 'arabic-salad.webp'],
  ['فتوش.jpg', 'fattoush.webp'],
  ['صحن بطاطا.jpg', 'french-fries-plate.webp'],
  ['صحن بطاطا بروستد.png', 'fried-potatos-plate.webp'],
  ['حمص.jpg', 'hummus.webp'],
  ['حمص ب شاورما الدجاج.png', 'chicken-shawarma-hummus.webp'],
  ['حمص ب شاورما اللحم.jpg', 'beef-shawarma-hummus.webp'],

  // --- Chicken Shawarma ---
  ['شاورما دجاج ساندويتش.jpg', 'shawarma-sandwich.webp'],
  ['ساندويتش صمون دجاج.jpg', 'sandwich-berkat-madinah.webp'],
  ['عربي جمبو دجاج.jpg', 'arabi-jumbo.webp'],
  ['عربي صمون.jpg', 'arabi-berkat-madinah.webp'],
  ['شاورما دجاج عربي دبل.jpg', 'double-arabi.webp'],
  ['شرائح شاورما دجاج مع أرز.jpg', 'slices-rice-fries.webp'],

  // --- Shawarma by Dozen ---
  ['شاورما دجاج نصف درزن.jpg', 'half-dozen.webp'],
  ['شاورما دجاج درزن.jpg', 'one-dozen.webp'],

  // --- Meat Shawarma ---
  ['ساندويتش شاورما لحم.jpg', 'meat-shawarma-sandwich.webp'],
  ['ساندويتش صمون لحم.jpg', 'meat-sandwich-berkat-madinah.webp'],
  ['عربي صمون لحم.jpg', 'meat-arabi-berkat-madinah.webp'],
  ['عربي لحم دبل.jpg', 'meat-double-arabi.webp'],
  ['عربي جمبو لحم.jpg', 'meat-arabi-jumbo.webp'],
  ['شرائح شاورما لحم مع أرز.jpg', 'meat-slices-rice-fries.webp'],
  ['ساندويتش صمون لحم (1).jpg', 'meat-large-sandwich.webp'],
  ['عربي جمبو لحم (1).jpg', 'meat-arabi.webp'],
  ['شرائح شاورما لحم مع بطاطا.jpg', 'meat-slices-250g.webp'],
  ['شرائح شاورما لحم مع بطاطا (1).jpg', 'meat-slices-500g.webp'],
  ['شرائح شاورما لحم مع بطاطا (2).jpg', 'meat-slices-1kg.webp'],

  // --- Chicken Shawarma by Weight ---
  ['عربي جمبو (1).jpg', 'arabi.webp'],
  ['شرائح شاورما دجاج مع بطاطا.jpg', 'slices-250g.webp'],
  ['شرائح شاورما دجاج مع بطاطا (1).jpg', 'slices-500g.webp'],
  ['شرائح شاورما دجاج مع أرز (1).jpg', 'slices-1kg.webp'],

  // --- Roasted Chicken ---
  ['ربع دجاج مع بطاطا.jpg', 'quarter-chicken-fries-rice.webp'],
  ['نصف دجاج مع بطاطا.jpg', 'half-chicken-fries-rice.webp'],
  ['دجاج مشوي مع بطاطا.jpg', 'whole-chicken-fries-rice.webp'],
  ['مشوي سادة.jpg', 'half-roasted.webp'],
  ['سادة كامل.jpg', 'whole-roasted.webp'],

  // --- Fried Chicken ---
  ['نصف دجاج بروستد مع بطاطا.jpg', 'fried-half-chicken-fries.webp'],
  ['دجاج بروستد مع بطاطا.jpg', 'fried-whole-chicken-fries.webp'],

  // --- Crispy Chicken ---
  ['ساندويتش كريسبي.jpg', 'crispy-sandwich.webp'],
  ['كريسبي ساندويتش وجبة.jpg', 'crispy-sandwich-meal.webp'],
  ['كريسبي وجبة.jpg', 'crispy-meal.webp'],
  ['ساندويتش بطاطا.jpg', 'french-fries-sandwich.webp'],

  // --- Pizza ---
  ['بيتزا فصول أربعة.jpg', 'pizza-four-seasons.webp'],
  ['بيتزا بيبروني.jpg', 'pizza-pepperoni.webp'],
  ['بيتزا مارغريتا.jpg', 'pizza-margarita.webp'],
  ['بيتزا شاورما دجاج.jpg', 'pizza-chicken-shawarma.webp'],
  ['بيتزا شاورما لحم.jpg', 'pizza-beef-shawarma.webp'],
  ['بيتزا خضار.jpg', 'pizza-vegetables.webp'],

  // --- Turkish Fatayer ---
  ['تركي مشكل.jpg', 'turkish-mixed.webp'],
  ['تركي جبن.jpg', 'turkish-cheese.webp'],
  ['تركي لحم وجبن.jpg', 'turkish-cheesy-beef.webp'],
  ['تركي لحم.jpg', 'turkish-beef.webp'],
  ['تركي لبنة وزعتر.jpg', 'turkish-labneh-thyme.webp'],

  // --- Syrian Fatayer ---
  ['تركي جبن (2)_1.jpg', 'syrian-cheese.webp'],
  ['فطاير زعتر.jpg', 'syrian-thyme.webp'],
  ['محمرة بالجبن.jpg', 'syrian-muhammara-cheese.webp'],
  ['محمرة.jpg', 'syrian-muhammara.webp'],
  ['لبنة.jpg', 'syrian-labneh.webp'],
  ['صفيحة_لحم_3.jpg', 'syrian-safeeha-beef.webp'],

  // --- Bread ---
  ['خبز حوراني.jpg', 'horani-bread.webp'],
  ['خبز عربي.jpg', 'arabic-bread.webp'],

  // --- Drinks ---
  ['Ayran.JPG', 'ayran.webp'],
];

let converted = 0;
let skipped = 0;
let failed = 0;
let totalSrcBytes = 0;
let totalOutBytes = 0;

console.log('=== Converting Menu Images to WebP ===');
console.log(`Source: ${SRC_DIR}`);
console.log(`Output: ${OUT_DIR}`);
console.log(`Max width: ${MAX_WIDTH}px, WebP quality: ${WEBP_QUALITY}`);
console.log('');

for (const [srcName, outName] of MAPPINGS) {
  const srcPath = join(SRC_DIR, srcName);
  const outPath = join(OUT_DIR, outName);

  try {
    const srcStat = await stat(srcPath);
    const srcBytes = srcStat.size;
    totalSrcBytes += srcBytes;

    const info = await sharp(srcPath)
      .rotate() // honour EXIF orientation
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 5 })
      .toFile(outPath);

    const outStat = await stat(outPath);
    const outBytes = outStat.size;
    totalOutBytes += outBytes;

    const savings = Math.round(((srcBytes - outBytes) / srcBytes) * 100);
    console.log(`  OK    ${srcName} -> ${outName} (${info.width}x${info.height}, ${outBytes} bytes, -${savings}%)`);
    converted++;
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.log(`  MISS  Source not found: ${srcName} -> ${outName}`);
      skipped++;
    } else {
      console.log(`  FAIL  ${srcName} -> ${outName}: ${err.message}`);
      failed++;
    }
  }
}

console.log('');
console.log('=== Summary ===');
console.log(`Converted: ${converted}`);
console.log(`Skipped (no source): ${skipped}`);
console.log(`Failed: ${failed}`);
console.log(`Source bytes processed: ${totalSrcBytes} (${(totalSrcBytes / 1024 / 1024).toFixed(1)} MB)`);
console.log(`Output bytes total: ${totalOutBytes} (${(totalOutBytes / 1024 / 1024).toFixed(1)} MB)`);
if (totalSrcBytes > 0) {
  const savings = Math.round(((totalSrcBytes - totalOutBytes) / totalSrcBytes) * 100);
  console.log(`Savings: ${savings}%`);
}
console.log('');
console.log('Done!');
