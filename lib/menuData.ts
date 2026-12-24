import type { Locale } from '@/i18n/routing';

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

export type CategoryId =
  | 'pizza'
  | 'family-kids'
  | 'thin-crust'
  | 'rice'
  | 'shawarma'
  | 'sandwiches'
  | 'desserts'
  | 'roti';

export const PIZZA_SIZES: PizzaSize[] = ['S', 'M', 'L'];

export const PIZZA_SIZE_LABELS: Record<PizzaSize, Localized> = {
  S: { ar: 'صغير S', en: 'Small (S)' },
  M: { ar: 'وسط M', en: 'Medium (M)' },
  L: { ar: 'كبير L', en: 'Large (L)' }
};

export const PIZZA_TIER_PRICES: Record<StarTier, Record<PizzaSize, number>> = {
  3: { S: 13, M: 16, L: 20 },
  4: { S: 14, M: 17, L: 22 },
  5: { S: 18, M: 23, L: 28 }
};

export const CHEESE_ADDON_PRICE = 2;
export const ROTI_SINGLE_PRICE = 2;
export const ROTI_BUNDLE_SIZE = 6;
export const ROTI_BUNDLE_PRICE = 10;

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

export interface MenuItem {
  id: string;
  name: Localized;
  ingredients?: Localized;
  category: CategoryId;
  /** Default/starting price in RM (Small price for tiered pizzas). */
  price: number;
  /** Star tier for tiered pizzas (3, 4, or 5). */
  stars?: StarTier;
  /** Explicit S / M / L prices for tiered pizzas. */
  sizePrices?: Record<PizzaSize, number>;
  /** Optional cheese add-on price in RM (+RM2 on Shawarma). */
  cheeseAddonPrice?: number;
  /** Spicy indicator (Mexican Chicken sandwich). */
  spicy?: boolean;
  /** Eligible for the mix-and-match Roti bundle (any 6 pcs = RM10, extras RM2). */
  isRoti?: boolean;
  /** Highlighted in the home page featured dishes slider. */
  featured?: boolean;
  image: string;
}

export interface CategoryMeta {
  id: CategoryId;
  name: Localized;
  subtitle?: Localized;
}

export const categories: CategoryMeta[] = [
  {
    id: 'pizza',
    name: { ar: 'البيتزا', en: 'Pizza' },
    subtitle: {
      ar: 'ثلاث فئات بالنجوم • أحجام S / M / L',
      en: '★★★ · ★★★★ · ★★★★★ | Sizes S · M · L'
    }
  },
  {
    id: 'family-kids',
    name: { ar: 'العائلة والأطفال', en: 'Family & Kids' }
  },
  {
    id: 'thin-crust',
    name: { ar: 'بيتزا رقيقة العجين', en: 'Thin Crust' }
  },
  {
    id: 'rice',
    name: { ar: 'الأرز', en: 'Rice' }
  },
  {
    id: 'shawarma',
    name: { ar: 'الشاورما', en: 'Shawarma' },
    subtitle: {
      ar: 'إضافة اختيارية: جبن +RM2',
      en: 'Optional add-on: Cheese +RM2'
    }
  },
  {
    id: 'sandwiches',
    name: { ar: 'الساندويتشات', en: 'Sandwiches' }
  },
  {
    id: 'desserts',
    name: { ar: 'الحلويات', en: 'Desserts' }
  },
  {
    id: 'roti',
    name: { ar: 'الروتي', en: 'Roti' },
    subtitle: {
      ar: 'قطعة RM2 · 6 قطع RM10 (يمكن خلط النكهات)',
      en: '1 pc RM2 · 6 pcs RM10 (Mix & match flavours)'
    }
  }
];

export const menuItems: MenuItem[] = [
  // =========================================================================
  // 1) PIZZA ★★★ | S RM13 · M RM16 · L RM20 (6 items)
  // =========================================================================
  {
    id: 'pz-vegetable',
    name: { ar: 'خضار', en: 'Vegetable' },
    ingredients: {
      ar: 'صلصة بيتزا، خضار، جبن',
      en: 'Pizza Sauce, Vegetables, Cheese'
    },
    category: 'pizza',
    stars: 3,
    price: 13,
    sizePrices: PIZZA_TIER_PRICES[3],
    image: '/images/menu/pizza-vegetable.webp'
  },
  {
    id: 'pz-mushroom',
    name: { ar: 'فطر', en: 'Mushroom' },
    ingredients: {
      ar: 'صلصة بيتزا، فطر، جبن',
      en: 'Pizza Sauce, Mushroom, Cheese'
    },
    category: 'pizza',
    stars: 3,
    price: 13,
    sizePrices: PIZZA_TIER_PRICES[3],
    image: '/images/menu/pizza-mushroom.webp'
  },
  {
    id: 'pz-hotdog',
    name: { ar: 'هوت دوغ', en: 'Hotdog' },
    ingredients: {
      ar: 'صلصة بيتزا، هوت دوغ، جبن',
      en: 'Pizza Sauce, Hotdog, Cheese'
    },
    category: 'pizza',
    stars: 3,
    price: 13,
    sizePrices: PIZZA_TIER_PRICES[3],
    image: '/images/menu/pizza-hotdog.webp'
  },
  {
    id: 'pz-cheese',
    name: { ar: 'جبن', en: 'Cheese' },
    ingredients: {
      ar: 'صلصة بيتزا، جبن',
      en: 'Pizza Sauce, Cheese'
    },
    category: 'pizza',
    stars: 3,
    price: 13,
    sizePrices: PIZZA_TIER_PRICES[3],
    image: '/images/menu/pizza-cheese.webp'
  },
  {
    id: 'pz-pepperoni-beef',
    name: { ar: 'بيبروني لحم بقري', en: 'Pepperoni Beef' },
    ingredients: {
      ar: 'صلصة بيتزا، بيبروني، جبن',
      en: 'Pizza Sauce, Pepperoni, Cheese'
    },
    category: 'pizza',
    stars: 3,
    price: 13,
    sizePrices: PIZZA_TIER_PRICES[3],
    featured: true,
    image: '/images/menu/pizza-pepperoni-beef.webp'
  },
  {
    id: 'pz-pepperoni-chicken',
    name: { ar: 'بيبروني دجاج', en: 'Pepperoni Chicken' },
    ingredients: {
      ar: 'صلصة بيتزا، بيبروني، جبن',
      en: 'Pizza Sauce, Pepperoni, Cheese'
    },
    category: 'pizza',
    stars: 3,
    price: 13,
    sizePrices: PIZZA_TIER_PRICES[3],
    image: '/images/menu/pizza-pepperoni-chicken.webp'
  },

  // =========================================================================
  // 2) PIZZA ★★★★ | S RM14 · M RM17 · L RM22 (6 items)
  // =========================================================================
  {
    id: 'pz-hawaiian',
    name: { ar: 'هاوايان', en: 'Hawaiian' },
    ingredients: {
      ar: 'صلصة بيتزا، دجاج، أناناس، جبن',
      en: 'Pizza Sauce, Chicken, Pineapple, Cheese'
    },
    category: 'pizza',
    stars: 4,
    price: 14,
    sizePrices: PIZZA_TIER_PRICES[4],
    featured: true,
    image: '/images/menu/pizza-hawaiian.webp'
  },
  {
    id: 'pz-mexican',
    name: { ar: 'مكسيكان', en: 'Mexican' },
    ingredients: {
      ar: 'صلصة بيتزا، دجاج، خضار، جبن',
      en: 'Pizza Sauce, Chicken, Vegetables, Cheese'
    },
    category: 'pizza',
    stars: 4,
    price: 14,
    sizePrices: PIZZA_TIER_PRICES[4],
    image: '/images/menu/pizza-mexican.webp'
  },
  {
    id: 'pz-meat',
    name: { ar: 'لحم', en: 'Meat' },
    ingredients: {
      ar: 'صلصة بيتزا، لحم، جبن',
      en: 'Pizza Sauce, Meat, Cheese'
    },
    category: 'pizza',
    stars: 4,
    price: 14,
    sizePrices: PIZZA_TIER_PRICES[4],
    image: '/images/menu/pizza-meat.webp'
  },
  {
    id: 'pz-cream-mushroom-chicken',
    name: { ar: 'دجاج بالفطر والكريمة', en: 'Cream Mushroom Chicken' },
    ingredients: {
      ar: 'صلصة بيتزا بالكريمة، فطر، دجاج، جبن',
      en: 'Cream Pizza Sauce, Mushroom, Chicken, Cheese'
    },
    category: 'pizza',
    stars: 4,
    price: 14,
    sizePrices: PIZZA_TIER_PRICES[4],
    image: '/images/menu/pizza-cream-mushroom-chicken.webp'
  },
  {
    id: 'pz-chicken',
    name: { ar: 'دجاج', en: 'Chicken' },
    ingredients: {
      ar: 'صلصة بيتزا، دجاج، جبن',
      en: 'Pizza Sauce, Chicken, Cheese'
    },
    category: 'pizza',
    stars: 4,
    price: 14,
    sizePrices: PIZZA_TIER_PRICES[4],
    image: '/images/menu/pizza-chicken.webp'
  },
  {
    id: 'pz-shawarma-chicken',
    name: { ar: 'بيتزا شاورما دجاج', en: 'Pizza Shawarma Chicken' },
    ingredients: {
      ar: 'صلصة بيتزا بالثوم، شاورما دجاج، جبن',
      en: 'Garlic Pizza Sauce, Chicken Shawarma, Cheese'
    },
    category: 'pizza',
    stars: 4,
    price: 14,
    sizePrices: PIZZA_TIER_PRICES[4],
    featured: true,
    image: '/images/menu/pizza-shawarma-chicken.webp'
  },

  // =========================================================================
  // 3) PIZZA ★★★★★ | S RM18 · M RM23 · L RM28 (6 items)
  // =========================================================================
  {
    id: 'pz-tuna',
    name: { ar: 'تونة', en: 'Tuna' },
    ingredients: {
      ar: 'صلصة بيتزا، تونة، خضار، جبن',
      en: 'Pizza Sauce, Tuna, Vegetables, Cheese'
    },
    category: 'pizza',
    stars: 5,
    price: 18,
    sizePrices: PIZZA_TIER_PRICES[5],
    image: '/images/menu/pizza-tuna.webp'
  },
  {
    id: 'pz-tortilla',
    name: { ar: 'تورتيلا', en: 'Tortilla' },
    ingredients: {
      ar: 'صلصة بيتزا، دجاج، بيبروني، جبن',
      en: 'Pizza Sauce, Chicken, Pepperoni, Cheese'
    },
    category: 'pizza',
    stars: 5,
    price: 18,
    sizePrices: PIZZA_TIER_PRICES[5],
    image: '/images/menu/pizza-tortilla.webp'
  },
  {
    id: 'pz-super-supreme-beef',
    name: { ar: 'سوبر سوبريم لحم بقري', en: 'Super Supreme Beef' },
    ingredients: {
      ar: 'صلصة بيتزا، هوت دوغ، خضار، لحم، بيبروني، جبن إضافي',
      en: 'Pizza Sauce, Hotdog, Vegetables, Meat, Pepperoni, Extra Cheese'
    },
    category: 'pizza',
    stars: 5,
    price: 18,
    sizePrices: PIZZA_TIER_PRICES[5],
    featured: true,
    image: '/images/menu/pizza-super-supreme-beef.webp'
  },
  {
    id: 'pz-verona-beef',
    name: { ar: 'فيرونا لحم بقري', en: 'Verona Beef' },
    ingredients: {
      ar: 'صلصة بيتزا، لحم، دجاج، خضار، جبن',
      en: 'Pizza Sauce, Meat, Chicken, Vegetables, Cheese'
    },
    category: 'pizza',
    stars: 5,
    price: 18,
    sizePrices: PIZZA_TIER_PRICES[5],
    image: '/images/menu/pizza-verona-beef.webp'
  },
  {
    id: 'pz-havana',
    name: { ar: 'هافانا', en: 'Havana' },
    ingredients: {
      ar: 'صلصة بيتزا، دجاج، بيبروني، خضار، جبن',
      en: 'Pizza Sauce, Chicken, Pepperoni, Vegetables, Cheese'
    },
    category: 'pizza',
    stars: 5,
    price: 18,
    sizePrices: PIZZA_TIER_PRICES[5],
    image: '/images/menu/pizza-havana.webp'
  },
  {
    id: 'pz-bbq',
    name: { ar: 'باربكيو', en: 'BBQ' },
    ingredients: {
      ar: 'صلصة باربكيو، دجاج، خضار، بيبروني، جبن',
      en: 'BBQ Sauce, Chicken, Vegetables, Pepperoni, Cheese'
    },
    category: 'pizza',
    stars: 5,
    price: 18,
    sizePrices: PIZZA_TIER_PRICES[5],
    featured: true,
    image: '/images/menu/pizza-bbq.webp'
  },

  // =========================================================================
  // 4) FAMILY & KIDS (2 items)
  // =========================================================================
  {
    id: 'fk-family-pizza',
    name: { ar: 'بيتزا عائلية (تكفي 5 أشخاص)', en: 'Family Pizza (serves 5)' },
    category: 'family-kids',
    price: 65,
    featured: true,
    image: '/images/menu/family-pizza.webp'
  },
  {
    id: 'fk-kids-pizza',
    name: { ar: 'بيتزا أطفال', en: 'Kids Pizza' },
    category: 'family-kids',
    price: 14,
    image: '/images/menu/kids-pizza.webp'
  },

  // =========================================================================
  // 5) THIN CRUST (2 items)
  // =========================================================================
  {
    id: 'tc-chicken',
    name: { ar: 'بيتزا رقيقة العجين دجاج', en: 'Thin Crust Pizza Chicken' },
    category: 'thin-crust',
    price: 20,
    image: '/images/menu/thin-crust-chicken.webp'
  },
  {
    id: 'tc-pepperoni-beef',
    name: { ar: 'بيتزا رقيقة العجين بيبروني لحم بقري', en: 'Thin Crust Pizza Pepperoni Beef' },
    category: 'thin-crust',
    price: 20,
    image: '/images/menu/thin-crust-pepperoni-beef.webp'
  },

  // =========================================================================
  // 6) RICE (2 items)
  // =========================================================================
  {
    id: 'rc-nasi-shawarma-chicken',
    name: { ar: 'أرز شاورما دجاج', en: 'Nasi Shawarma Chicken' },
    category: 'rice',
    price: 15,
    featured: true,
    image: '/images/menu/nasi-shawarma-chicken.webp'
  },
  {
    id: 'rc-nasi-arab-chicken',
    name: { ar: 'أرز عربي بالدجاج', en: 'Nasi Arab Chicken' },
    category: 'rice',
    price: 14,
    image: '/images/menu/nasi-arab-chicken.webp'
  },

  // =========================================================================
  // 7) SHAWARMA (3 items — optional add-on: Cheese +RM2)
  // =========================================================================
  {
    id: 'sh-chicken-kebab',
    name: { ar: 'شاورما كباب دجاج', en: 'Shawarma Chicken Kebab' },
    category: 'shawarma',
    price: 12,
    cheeseAddonPrice: CHEESE_ADDON_PRICE,
    image: '/images/menu/shawarma-chicken-kebab.webp'
  },
  {
    id: 'sh-beef',
    name: { ar: 'شاورما لحم بقري', en: 'Shawarma Beef' },
    category: 'shawarma',
    price: 14,
    cheeseAddonPrice: CHEESE_ADDON_PRICE,
    image: '/images/menu/shawarma-beef.webp'
  },
  {
    id: 'sh-campur',
    name: { ar: 'شاورما مشكل (لحم بقري ودجاج)', en: 'Shawarma Campur (Daging & Ayam)' },
    category: 'shawarma',
    price: 17,
    cheeseAddonPrice: CHEESE_ADDON_PRICE,
    featured: true,
    image: '/images/menu/shawarma-campur.webp'
  },

  // =========================================================================
  // 8) SANDWICHES (2 items)
  // =========================================================================
  {
    id: 'sw-chicken-fajita',
    name: { ar: 'فاهيتا دجاج', en: 'Chicken Fajita' },
    ingredients: {
      ar: 'دجاج، بصل، فلفل رومي، ذرة، فطر، جبن',
      en: 'Chicken, Onion, Capsicum, Corn, Mushroom, Cheese'
    },
    category: 'sandwiches',
    price: 12,
    image: '/images/menu/chicken-fajita.webp'
  },
  {
    id: 'sw-mexican-chicken',
    name: { ar: 'دجاج مكسيكي', en: 'Mexican Chicken' },
    ingredients: {
      ar: 'صلصة مكسيكية، فلفل حار، دجاج، بصل، فلفل رومي، ذرة، فطر، جبن',
      en: 'Mexican Sauce, Chili, Chicken, Onion, Capsicum, Corn, Mushroom, Cheese'
    },
    category: 'sandwiches',
    price: 12,
    spicy: true,
    image: '/images/menu/mexican-chicken.webp'
  },

  // =========================================================================
  // 9) DESSERTS (2 items)
  // =========================================================================
  {
    id: 'ds-kunafa-cheese',
    name: { ar: 'كنافة بالجبن', en: 'Kunafa Cheese' },
    category: 'desserts',
    price: 10,
    featured: true,
    image: '/images/menu/kunafa-cheese.webp'
  },
  {
    id: 'ds-nutella-pizza',
    name: { ar: 'بيتزا نوتيلا (حجم وسط فقط)', en: 'Nutella Pizza (Medium only)' },
    category: 'desserts',
    price: 18,
    image: '/images/menu/nutella-pizza.webp'
  },

  // =========================================================================
  // 10) ROTI | 1 pc RM2 · 6 pcs RM10 (5 items, mix & match flavours)
  // =========================================================================
  {
    id: 'rt-chocolate',
    name: { ar: 'روتي شوكولاتة', en: 'Roti Chocolate' },
    category: 'roti',
    price: ROTI_SINGLE_PRICE,
    isRoti: true,
    image: '/images/menu/roti.webp'
  },
  {
    id: 'rt-peanut-butter',
    name: { ar: 'روتي زبدة الفول السوداني', en: 'Roti Peanut Butter' },
    category: 'roti',
    price: ROTI_SINGLE_PRICE,
    isRoti: true,
    image: '/images/menu/roti.webp'
  },
  {
    id: 'rt-strawberry',
    name: { ar: 'روتي فراولة', en: 'Roti Strawberry' },
    category: 'roti',
    price: ROTI_SINGLE_PRICE,
    isRoti: true,
    image: '/images/menu/roti.webp'
  },
  {
    id: 'rt-blueberry',
    name: { ar: 'روتي توت أزرق', en: 'Roti Blueberry' },
    category: 'roti',
    price: ROTI_SINGLE_PRICE,
    isRoti: true,
    image: '/images/menu/roti.webp'
  },
  {
    id: 'rt-cheese',
    name: { ar: 'روتي جبن', en: 'Roti Cheese' },
    category: 'roti',
    price: ROTI_SINGLE_PRICE,
    isRoti: true,
    image: '/images/menu/roti.webp'
  }
];

/** Price of a tiered pizza for the selected size (or item's flat price). */
export function getItemPrice(
  item: MenuItem,
  options?: { size?: PizzaSize; cheese?: boolean }
): number {
  let total = item.sizePrices && options?.size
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
 * Rebuilds the full resolved dish (localized variant name, unit price, image)
 * from stored cart options. Drops lines whose baseId is not in the new menu.
 */
export function resolveEntry(entry: CartOptions): MenuItem | null {
  const base = menuItems.find(item => item.id === entry.baseId);
  if (!base) return null;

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
 * Computes mix-and-match Roti pricing across all Roti lines in the cart:
 * Any 6 Roti = RM10, remaining pieces = RM2 each (so 6 = RM10, 7 = RM12, 12 = RM20).
 */
export function calculateRotiBundle(totalRotiQty: number): {
  bundles: number;
  remainder: number;
  regularTotal: number;
  bundleTotal: number;
  discount: number;
} {
  if (totalRotiQty <= 0) {
    return { bundles: 0, remainder: 0, regularTotal: 0, bundleTotal: 0, discount: 0 };
  }
  const bundles = Math.floor(totalRotiQty / ROTI_BUNDLE_SIZE);
  const remainder = totalRotiQty % ROTI_BUNDLE_SIZE;
  const regularTotal = totalRotiQty * ROTI_SINGLE_PRICE;
  const bundleTotal = bundles * ROTI_BUNDLE_PRICE + remainder * ROTI_SINGLE_PRICE;
  const discount = regularTotal - bundleTotal;
  return { bundles, remainder, regularTotal, bundleTotal, discount };
}
