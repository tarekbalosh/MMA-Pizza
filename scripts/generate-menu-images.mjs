/**
 * Generates one photorealistic .webp photo per menu item into public/images/menu/.
 *
 *   node scripts/generate-menu-images.mjs                       # free, no key
 *   GEMINI_API_KEY=... node scripts/generate-menu-images.mjs --provider=gemini
 *
 * Flags:
 *   --provider=pollinations|gemini   image backend (default: pollinations, free)
 *   --force            regenerate items whose .webp already exists (default: skip)
 *   --only=id1,id2     generate only these MenuItem ids (e.g. --only=cs-1,ad-2)
 *   --model=<name>     gemini only: override the model
 *   --seed=<n>         pollinations only: base seed, shifts all images (default 1)
 *
 * Providers return PNG/JPEG; sharp converts every file to WebP so no PNG/JPG
 * ever lands in public/images/menu/.
 */

import { mkdir, writeFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PROMPTS, STYLE } from './menu-image-prompts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public/images/menu');

// Menu cards render the photo in a 4:3-ish box at ~290-380 CSS px wide.
// 800x600 covers 2x displays with room to spare.
const WIDTH = 800;
const HEIGHT = 600;
const WEBP_QUALITY = 82;

// pollinations' free tier allows exactly one in-flight request per IP
// ("Queue full ... max: 1"), so it must run strictly serially.
const MAX_ATTEMPTS = 5;

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const hit = args.find(a => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const force = args.includes('--force');
const PROVIDER = flag('provider', 'pollinations');
const MODEL = flag('model', 'gemini-2.5-flash-image');
const SEED = Number(flag('seed', '1'));
const onlyArg = flag('only', null);
const only = onlyArg ? new Set(onlyArg.split(',').map(s => s.trim())) : null;

if (!['pollinations', 'gemini'].includes(PROVIDER)) {
  console.error(`Unknown --provider=${PROVIDER}. Use "pollinations" (free) or "gemini".`);
  process.exit(1);
}

const API_KEY = process.env.GEMINI_API_KEY;
if (PROVIDER === 'gemini' && (!API_KEY || API_KEY === 'MY_GEMINI_API_KEY')) {
  console.error('GEMINI_API_KEY is not set. Run: GEMINI_API_KEY=<key> node scripts/generate-menu-images.mjs --provider=gemini');
  process.exit(1);
}

const exists = async p => access(p).then(() => true, () => false);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/**
 * Free backend: pollinations.ai. No API key, no billing.
 * `nologo=true` suppresses their watermark. Seed keeps reruns reproducible.
 */
async function requestPollinations(prompt, seed) {
  const url =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(`${prompt}\n\n${STYLE}`)}` +
    `?width=${WIDTH}&height=${HEIGHT}&nologo=true&seed=${seed}`;

  const res = await fetch(url, { signal: AbortSignal.timeout(180_000) });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 200);
    throw Object.assign(new Error(`HTTP ${res.status}: ${detail}`), {
      retryable: res.status === 429 || res.status >= 500
    });
  }

  const buf = Buffer.from(await res.arrayBuffer());
  // A JSON error body can still arrive with a 200.
  if (buf.length < 5000) {
    throw Object.assign(new Error(`suspiciously small response (${buf.length}b)`), { retryable: true });
  }
  return buf;
}

/** Ask the model for one image; returns raw bytes (PNG or JPEG). */
async function requestImage(prompt, withAspectRatio) {
  const body = {
    contents: [{ parts: [{ text: `${prompt}\n\n${STYLE}` }] }],
    generationConfig: withAspectRatio
      ? { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '4:3' } }
      : { responseModalities: ['IMAGE'] }
  };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': API_KEY },
      body: JSON.stringify(body)
    }
  );

  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}: ${text.slice(0, 400)}`);
    // Older API revisions reject imageConfig; caller retries without it.
    err.badRequest = res.status === 400;
    err.retryable = res.status === 429 || res.status >= 500;
    throw err;
  }

  const json = JSON.parse(text);
  const parts = json.candidates?.[0]?.content?.parts ?? [];
  const image = parts.find(p => p.inlineData?.data);
  if (!image) {
    const reason = json.candidates?.[0]?.finishReason ?? 'no inlineData in response';
    throw Object.assign(new Error(`no image returned (${reason})`), { retryable: true });
  }
  return Buffer.from(image.inlineData.data, 'base64');
}

async function generate(item) {
  const outPath = join(OUT_DIR, item.file);

  if (!force && (await exists(outPath))) {
    return { ...item, status: 'skipped', note: 'already exists' };
  }

  let aspectRatioSupported = true;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const raw =
        PROVIDER === 'pollinations'
          ? // Vary the seed per retry so a bad generation isn't reproduced verbatim.
            await requestPollinations(item.prompt, SEED + PROMPTS.indexOf(item) * 100 + attempt)
          : await requestImage(item.prompt, aspectRatioSupported);
      await sharp(raw)
        .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
        .webp({ quality: WEBP_QUALITY, effort: 5 })
        .toFile(outPath);
      console.log(`  ok    ${item.file}  (${item.label})`);
      if (PROVIDER === 'pollinations') await sleep(2000); // let the free queue drain
      return { ...item, status: 'ok' };
    } catch (err) {
      if (err.badRequest && aspectRatioSupported) {
        aspectRatioSupported = false; // retry without imageConfig, doesn't burn an attempt
        attempt--;
        continue;
      }
      if (attempt === MAX_ATTEMPTS || (!err.retryable && !err.badRequest)) {
        console.error(`  FAIL  ${item.file}: ${err.message.slice(0, 120)}`);
        return { ...item, status: 'failed', note: err.message.slice(0, 200) };
      }
      // Free-tier 429s clear slowly; back off hard rather than hammering.
      const wait = /429/.test(err.message) ? 10_000 * attempt : 1500 * attempt;
      console.log(`  retry ${item.file} in ${wait / 1000}s (attempt ${attempt}/${MAX_ATTEMPTS})`);
      await sleep(wait);
    }
  }
}

async function runPool(items, worker, limit) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await worker(items[i]);
      }
    })
  );
  return results;
}

const queue = only ? PROMPTS.filter(p => only.has(p.id)) : PROMPTS;
if (queue.length === 0) {
  console.error('No matching items for --only filter.');
  process.exit(1);
}

await mkdir(OUT_DIR, { recursive: true });
console.log(
  `Generating ${queue.length} image(s) via ${PROVIDER}` +
    `${PROVIDER === 'gemini' ? ` (${MODEL})` : ' (free)'} -> public/images/menu/\n`
);

const results = await runPool(queue, generate, PROVIDER === 'pollinations' ? 1 : 3);

const by = s => results.filter(r => r.status === s);
console.log(`\nok: ${by('ok').length}   skipped: ${by('skipped').length}   failed: ${by('failed').length}`);
for (const f of by('failed')) console.log(`  - ${f.id} ${f.file}: ${f.note}`);
process.exit(by('failed').length > 0 ? 1 : 0);
