import type { Locale } from '@/i18n/routing';
import rawMenuJson from '@/data/menu.json';

/** A string localized in both site languages (Arabic & English). */
export interface Localized {
  ar: string;
  en: string;
}

/** Reads a localized field, falling back to English or Arabic if blank. */
export function getLocalized(field: Localized, locale: Locale): string {
  const value = field[locale];
  return value && value.trim() ? value : (field.en || field.ar);
}

/**
 * Returns primary (active locale) and secondary (other locale) strings for
 * bilingual cards.
 */
export function displayNames(name: Localized, locale: Locale): {
  primary: string;
  secondary: string;
} {
  return locale === 'ar'
    ? { primary: name.ar, secondary: name.en }
    : { primary: name.en, secondary: name.ar };
}

export type PizzaSize = 'S' | 'M' | 'L';
export type StarTier = 3 | 4 | 5;
export type CategoryId = string;

export const PIZZA_SIZES: PizzaSize[] = ['S', 'M', 'L'];
export const STAR_TIERS: StarTier[] = [3, 4, 5];

export const PIZZA_SIZE_LABELS: Record<PizzaSize, Localized> = {
  S: { ar: 'صغير S', en: 'Small (S)' },
  M: { ar: 'وسط M', en: 'Medium (M)' },
  L: { ar: 'كبير L', en: 'Large (L)' }
};

export interface MenuSettings {
  pizzaTierPrices: Record<'3' | '4' | '5', Record<PizzaSize, number>>;
  cheeseAddonPrice: number;
  rotiSinglePrice: number;
  rotiBundleSize: number;
  rotiBundlePrice: number;
}

export interface MenuItem {
  id: string;
  name: Localized;
  ingredients?: Localized;
  /** Optional short note shown on cards (e.g. "serves 5"). */
  notes?: Localized;
  category: CategoryId;
  /** Default/starting price in RM (Small price for tiered pizzas). */
  price: number;
  /** Star tier for tiered pizzas (3, 4, or 5). */
  stars?: StarTier;
  /** Explicit S / M / L prices for tiered pizzas. */
  sizePrices?: Record<PizzaSize, number>;
  /** Optional cheese add-on price in RM (+RM2 on Shawarma). */
  cheeseAddonPrice?: number;
  /** Spicy indicator. */
  spicy?: boolean;
  /** Eligible for the mix-and-match Roti bundle (e.g. any 6 pcs = RM10). */
  isRoti?: boolean;
  /** Highlighted in the home page featured dishes slider. */
  featured?: boolean;
  /** Hidden from public menu, home page, JSON-LD, and cart. */
  hidden?: boolean;
  /** Shown as sold out on menu and dropped from cart. */
  soldOut?: boolean;
  image: string;
}

export interface CategoryMeta {
  id: CategoryId;
  name: Localized;
  subtitle?: Localized;
  hidden?: boolean;
}

export interface MenuDocument {
  version: number;
  updatedAt: string;
  settings: MenuSettings;
  categories: CategoryMeta[];
  items: MenuItem[];
}

export const defaultMenuDocument: MenuDocument = rawMenuJson as MenuDocument;

// Backwards-compatible default exports from data/menu.json
export const PIZZA_TIER_PRICES: Record<StarTier, Record<PizzaSize, number>> = {
  3: defaultMenuDocument.settings.pizzaTierPrices['3'],
  4: defaultMenuDocument.settings.pizzaTierPrices['4'],
  5: defaultMenuDocument.settings.pizzaTierPrices['5']
};
export const CHEESE_ADDON_PRICE = defaultMenuDocument.settings.cheeseAddonPrice;
export const ROTI_SINGLE_PRICE = defaultMenuDocument.settings.rotiSinglePrice;
export const ROTI_BUNDLE_SIZE = defaultMenuDocument.settings.rotiBundleSize;
export const ROTI_BUNDLE_PRICE = defaultMenuDocument.settings.rotiBundlePrice;
export const categories: CategoryMeta[] = defaultMenuDocument.categories;
export const menuItems: MenuItem[] = defaultMenuDocument.items;

const VARIANT_SUFFIX = {
  S: { ar: 'حجم صغير S', en: 'Size S' },
  M: { ar: 'حجم وسط M', en: 'Size M' },
  L: { ar: 'حجم كبير L', en: 'Size L' },
  cheese: { ar: '+ جبن', en: '+ Cheese' }
} as const;

function suffixed(name: Localized, suffix: Localized): Localized {
  return {
    ar: `${name.ar} (${suffix.ar})`,
    en: `${name.en} (${suffix.en})`
  };
}

/** Returns visible (non-hidden) categories in display order. */
export function getVisibleCategories(doc: MenuDocument = defaultMenuDocument): CategoryMeta[] {
  return doc.categories.filter(cat => !cat.hidden);
}

/**
 * Returns items visible on the public menu (item not hidden, category not hidden).
 * Note: soldOut items stay visible on the menu with a "Sold Out" badge.
 */
export function getVisibleItems(doc: MenuDocument = defaultMenuDocument): MenuItem[] {
  const hiddenCats = new Set(doc.categories.filter(c => c.hidden).map(c => c.id));
  return doc.items.filter(item => !item.hidden && !hiddenCats.has(item.category));
}

/** Returns true if an item can currently be ordered (not hidden, not sold out, category visible). */
export function isItemOrderable(item: MenuItem, doc: MenuDocument = defaultMenuDocument): boolean {
  if (item.hidden || item.soldOut) return false;
  const cat = doc.categories.find(c => c.id === item.category);
  return Boolean(cat && !cat.hidden);
}

/** Price of a tiered pizza for the selected size (or item's flat price). */
export function getItemPrice(
  item: MenuItem,
  options?: { size?: PizzaSize; cheese?: boolean }
): number {
  let total =
    item.sizePrices && options?.size
      ? item.sizePrices[options.size]
      : item.price;

  if (options?.cheese && item.cheeseAddonPrice) {
    total += item.cheeseAddonPrice;
  }
  return total;
}

/** Formats star tier string (`★★★`, `★★★★`, `★★★★★`). */
export function formatStars(stars?: StarTier): string {
  return stars ? '★'.repeat(stars) : '';
}

/* ------------------------------------------------------------------ *
 * Cart entries & Mix-and-Match Roti Bundle Pricing
 * ------------------------------------------------------------------ */

export interface CartEntry {
  baseId: string;
  size?: PizzaSize;
  cheese?: boolean;
  quantity: number;
}

export type CartOptions = Omit<CartEntry, 'quantity'>;

/** Stable key for a cart line: same dish + same options = same line. */
export function entryKey(entry: Pick<CartEntry, 'baseId' | 'size' | 'cheese'>): string {
  return [
    entry.baseId,
    entry.size ?? '',
    entry.cheese ? 'cheese' : ''
  ]
    .filter(Boolean)
    .join('-');
}

/**
 * Rebuilds the full resolved dish (localized variant name, current unit price, image)
 * from stored cart options. Drops lines whose baseId is deleted, hidden, or sold out.
 */
export function resolveEntry(
  entry: CartOptions,
  doc: MenuDocument = defaultMenuDocument
): MenuItem | null {
  const base = doc.items.find(item => item.id === entry.baseId);
  if (!base || !isItemOrderable(base, doc)) return null;

  let name = base.name;
  let id = base.id;

  const chosenSize: PizzaSize | undefined = base.sizePrices
    ? (entry.size ?? 'S')
    : undefined;

  if (chosenSize) {
    name = suffixed(name, VARIANT_SUFFIX[chosenSize]);
    id = `${id}-${chosenSize}`;
  }

  const hasCheese = Boolean(entry.cheese && base.cheeseAddonPrice);
  if (hasCheese) {
    name = suffixed(name, VARIANT_SUFFIX.cheese);
    id = `${id}-cheese`;
  }

  const unitPrice = getItemPrice(base, {
    size: chosenSize,
    cheese: hasCheese
  });

  return {
    ...base,
    id,
    name,
    price: unitPrice
  };
}

/**
 * Computes mix-and-match Roti pricing across all Roti lines in the cart
 * using the current MenuSettings.
 */
export function calculateRotiBundle(
  totalRotiQty: number,
  settings: MenuSettings = defaultMenuDocument.settings
): {
  bundles: number;
  remainder: number;
  regularTotal: number;
  bundleTotal: number;
  discount: number;
} {
  if (totalRotiQty <= 0) {
    return { bundles: 0, remainder: 0, regularTotal: 0, bundleTotal: 0, discount: 0 };
  }
  const bundleSize = Math.max(1, Math.floor(settings.rotiBundleSize || 6));
  const singlePrice = Math.max(0, settings.rotiSinglePrice);
  const bundlePrice = Math.max(0, settings.rotiBundlePrice);

  const bundles = Math.floor(totalRotiQty / bundleSize);
  const remainder = totalRotiQty % bundleSize;
  const regularTotal = totalRotiQty * singlePrice;
  const bundleTotal = bundles * bundlePrice + remainder * singlePrice;
  const discount = Math.max(0, regularTotal - bundleTotal);
  return { bundles, remainder, regularTotal, bundleTotal, discount };
}
