import type {
  CategoryMeta,
  Localized,
  MenuDocument,
  MenuItem,
  MenuSettings,
  PizzaSize,
  StarTier
} from './menuData';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const IMAGE_PATH_RE = /^\/images\/menu\/[a-z0-9][a-z0-9._-]{0,100}\.webp$/i;

export const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024; // 2.5 MB (well below Vercel's 4.5 MB limit)
export const MAX_CATEGORIES = 40;
export const MAX_ITEMS = 400;

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parseNonNegNumber(v: unknown, label: string, max = 10000): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n) || n < 0 || n > max) {
    throw new Error(`Invalid number for ${label}`);
  }
  return Math.round(n * 100) / 100;
}

function parseLocalizedRequired(v: unknown, label: string, maxLen = 160): Localized {
  if (!isRecord(v)) throw new Error(`Missing localized text for ${label}`);
  const ar = typeof v.ar === 'string' ? v.ar.trim() : '';
  const en = typeof v.en === 'string' ? v.en.trim() : '';
  if (!ar && !en) throw new Error(`${label} requires at least Arabic or English text`);
  if (ar.length > maxLen || en.length > maxLen) {
    throw new Error(`${label} exceeds maximum length (${maxLen})`);
  }
  return { ar: ar || en, en: en || ar };
}

function parseLocalizedOptional(v: unknown, label: string, maxLen = 400): Localized | undefined {
  if (v === undefined || v === null) return undefined;
  if (!isRecord(v)) throw new Error(`Invalid localized field for ${label}`);
  const ar = typeof v.ar === 'string' ? v.ar.trim() : '';
  const en = typeof v.en === 'string' ? v.en.trim() : '';
  if (!ar && !en) return undefined;
  if (ar.length > maxLen || en.length > maxLen) {
    throw new Error(`${label} exceeds maximum length (${maxLen})`);
  }
  return { ar, en };
}

function parseSizePrices(v: unknown, label: string): Record<PizzaSize, number> {
  if (!isRecord(v)) throw new Error(`Invalid size prices for ${label}`);
  return {
    S: parseNonNegNumber(v.S, `${label}.S`),
    M: parseNonNegNumber(v.M, `${label}.M`),
    L: parseNonNegNumber(v.L, `${label}.L`)
  };
}

export function validateMenuDocument(input: unknown): ValidationResult<MenuDocument> {
  try {
    if (!isRecord(input)) {
      return { ok: false, error: 'Menu payload must be a JSON object.' };
    }

    // 1. Settings
    if (!isRecord(input.settings) || !isRecord(input.settings.pizzaTierPrices)) {
      return { ok: false, error: 'Missing menu settings.' };
    }
    const rawSettings = input.settings;
    const rawTiers = rawSettings.pizzaTierPrices as Record<string, unknown>;
    const settings: MenuSettings = {
      pizzaTierPrices: {
        '3': parseSizePrices(rawTiers['3'], 'pizzaTierPrices.3'),
        '4': parseSizePrices(rawTiers['4'], 'pizzaTierPrices.4'),
        '5': parseSizePrices(rawTiers['5'], 'pizzaTierPrices.5')
      },
      cheeseAddonPrice: parseNonNegNumber(rawSettings.cheeseAddonPrice, 'cheeseAddonPrice'),
      rotiSinglePrice: parseNonNegNumber(rawSettings.rotiSinglePrice, 'rotiSinglePrice'),
      rotiBundleSize: Math.max(
        1,
        Math.min(50, Math.floor(parseNonNegNumber(rawSettings.rotiBundleSize, 'rotiBundleSize', 50)))
      ),
      rotiBundlePrice: parseNonNegNumber(rawSettings.rotiBundlePrice, 'rotiBundlePrice')
    };

    // 2. Categories
    if (!Array.isArray(input.categories) || input.categories.length === 0) {
      return { ok: false, error: 'At least one category is required.' };
    }
    if (input.categories.length > MAX_CATEGORIES) {
      return { ok: false, error: `Too many categories (max ${MAX_CATEGORIES}).` };
    }

    const catIds = new Set<string>();
    const categories: CategoryMeta[] = input.categories.map((raw, idx) => {
      if (!isRecord(raw)) throw new Error(`Category #${idx + 1} is invalid`);
      const id = typeof raw.id === 'string' ? raw.id.trim().toLowerCase() : '';
      if (!SLUG_RE.test(id)) {
        throw new Error(`Category ID "${id}" must be lowercase letters, numbers, and hyphens.`);
      }
      if (catIds.has(id)) {
        throw new Error(`Duplicate category ID "${id}".`);
      }
      catIds.add(id);

      const subtitle = parseLocalizedOptional(raw.subtitle, `category[${id}].subtitle`, 200);
      return {
        id,
        name: parseLocalizedRequired(raw.name, `category[${id}].name`, 100),
        ...(subtitle ? { subtitle } : {}),
        hidden: Boolean(raw.hidden)
      };
    });

    // 3. Items
    if (!Array.isArray(input.items)) {
      return { ok: false, error: 'Items must be an array.' };
    }
    if (input.items.length > MAX_ITEMS) {
      return { ok: false, error: `Too many items (max ${MAX_ITEMS}).` };
    }

    const itemIds = new Set<string>();
    const items: MenuItem[] = input.items.map((raw, idx) => {
      if (!isRecord(raw)) throw new Error(`Item #${idx + 1} is invalid`);
      const id = typeof raw.id === 'string' ? raw.id.trim().toLowerCase() : '';
      if (!SLUG_RE.test(id)) {
        throw new Error(`Item ID "${id}" must be lowercase letters, numbers, and hyphens.`);
      }
      if (itemIds.has(id)) {
        throw new Error(`Duplicate item ID "${id}".`);
      }
      itemIds.add(id);

      const category = typeof raw.category === 'string' ? raw.category.trim().toLowerCase() : '';
      if (!catIds.has(category)) {
        throw new Error(`Item "${id}" references unknown category "${category}".`);
      }

      const image = typeof raw.image === 'string' ? raw.image.trim() : '';
      if (!IMAGE_PATH_RE.test(image) || image.includes('..')) {
        throw new Error(`Item "${id}" has an invalid image path "${image}".`);
      }

      const ingredients = parseLocalizedOptional(raw.ingredients, `item[${id}].ingredients`, 400);
      const notes = parseLocalizedOptional(raw.notes, `item[${id}].notes`, 160);

      let stars: StarTier | undefined;
      if (raw.stars !== undefined && raw.stars !== null && raw.stars !== '') {
        const s = Number(raw.stars);
        if (s !== 3 && s !== 4 && s !== 5) {
          throw new Error(`Item "${id}" stars must be 3, 4, or 5.`);
        }
        stars = s;
      }

      const sizePrices =
        raw.sizePrices !== undefined && raw.sizePrices !== null
          ? parseSizePrices(raw.sizePrices, `item[${id}].sizePrices`)
          : undefined;

      const price = sizePrices
        ? sizePrices.S
        : parseNonNegNumber(raw.price, `item[${id}].price`);

      const cheeseAddonPrice =
        raw.cheeseAddonPrice !== undefined &&
        raw.cheeseAddonPrice !== null &&
        raw.cheeseAddonPrice !== ''
          ? parseNonNegNumber(raw.cheeseAddonPrice, `item[${id}].cheeseAddonPrice`)
          : undefined;

      return {
        id,
        name: parseLocalizedRequired(raw.name, `item[${id}].name`, 140),
        ...(ingredients ? { ingredients } : {}),
        ...(notes ? { notes } : {}),
        category,
        price,
        ...(stars ? { stars } : {}),
        ...(sizePrices ? { sizePrices } : {}),
        ...(cheeseAddonPrice !== undefined ? { cheeseAddonPrice } : {}),
        ...(raw.spicy ? { spicy: true } : {}),
        ...(raw.isRoti ? { isRoti: true } : {}),
        ...(raw.featured ? { featured: true } : {}),
        hidden: Boolean(raw.hidden),
        soldOut: Boolean(raw.soldOut),
        image
      };
    });

    const doc: MenuDocument = {
      version: 1,
      updatedAt: new Date().toISOString(),
      settings,
      categories,
      items
    };

    return { ok: true, data: doc };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Validation failed.'
    };
  }
}

/** Detects image format from raw magic bytes (rejects fake extensions/SVG/scripts). */
export function detectImageMagic(buf: Buffer): 'webp' | 'jpeg' | 'png' | null {
  if (buf.length < 12) return null;
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  return null;
}

/** Sanitizes a filename base into a safe URL slug for public/images/menu/<slug>.webp */
export function sanitizeImageSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'dish';
}
