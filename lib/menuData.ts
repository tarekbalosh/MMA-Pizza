import type { Locale } from '@/i18n/routing';

/** A string that exists in both site languages. */
export interface Localized {
  ar: string;
  en: string;
}

/**
 * Reads a localized field. Arabic is the source of truth for this menu, so a
 * missing or blank English value falls back to Arabic rather than rendering
 * an empty line on the card.
 */
export function getLocalized(field: Localized, locale: Locale): string {
  const value = field[locale];
  return value && value.trim() ? value : field.ar;
}

/** Suffixes appended to a dish name when a variant is chosen. */
const VARIANT_SUFFIX = {
  large: { ar: 'كبيرة', en: 'Large' },
  cheese: { ar: 'مع جبن', en: 'With Cheese' }
} as const;

/** Appends a parenthesised suffix to both languages at once. */
function suffixed(name: Localized, suffix: Localized): Localized {
  return {
    ar: `${name.ar} (${suffix.ar})`,
    en: `${name.en} (${suffix.en})`
  };
}

export interface MenuItem {
  id: string;
  name: Localized;
  /** No dish carries a description yet; the field is here for when they do. */
  description?: Localized;
  category: string;
  price: number;
  /** Second price for items that can be served with cheese. */
  cheesePrice?: number;
  /** Explicit lamb price, for meat dishes whose lamb upcharge is not the flat LAMB_SURCHARGE. */
  lambPrice?: number;
  /** Sandwiches that the guest can order in a small or a large size. */
  hasSizeOption?: boolean;
  /** Meat dishes where the guest picks beef or lamb. */
  hasMeatOption?: boolean;
  image: string;
  tag?: Localized;
}

export const BEST_SELLER_TAG: Localized = {
  ar: 'الأعلى مبيعًا',
  en: 'Best Seller'
};

/** Flat surcharge (RM) added when a sandwich is ordered in the large size. */
export const LARGE_SIZE_SURCHARGE = 5.00;

/** Flat surcharge (RM) added when a meat dish is ordered with lamb instead of beef. */
export const LAMB_SURCHARGE = 10.00;

export type SandwichSize = 'small' | 'large';

/** Cut of meat a guest can pick on any meat dish. */
export type MeatType = 'beef' | 'lamb';

export const MEAT_TYPE_LABELS: Record<MeatType, Localized> = {
  beef: { ar: 'لحم بقر', en: 'Beef' },
  lamb: { ar: 'لحم خروف', en: 'Lamb' }
};

export const menuItems: MenuItem[] = [
  // 0) السلطات والمقبلات | SALADS & APPETISERS
  {
    id: 'sa-1',
    name: { ar: 'سلطة عربية', en: 'Arabic Salad' },
    category: 'salads-appetizers',
    price: 14.00,
    image: '/images/menu/arabic-salad.webp',
  },
  {
    id: 'sa-2',
    name: { ar: 'فتوش', en: 'Fattoush' },
    category: 'salads-appetizers',
    price: 15.00,
    image: '/images/menu/fattoush.webp',
  },
  {
    id: 'sa-3',
    name: { ar: 'صحن بطاطا', en: "French Fries Plate" },
    category: 'salads-appetizers',
    price: 10.00,
    cheesePrice: 16.00,
    image: '/images/menu/french-fries-plate.webp',
  },
  {
    id: 'sa-4',
    name: { ar: 'صحن بطاطا بروستد', en: "Fried Potato's Plate" },
    category: 'salads-appetizers',
    price: 12.00,
    cheesePrice: 18.00,
    image: '/images/menu/fried-potatos-plate.webp',
  },
  {
    id: 'sa-5',
    name: { ar: 'حمّص', en: 'Hummus' },
    category: 'salads-appetizers',
    price: 13.00,
    image: '/images/menu/hummus.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'sa-6',
    name: { ar: 'حمّص بشاورما الدجاج', en: 'Chicken Shawarma Hummus' },
    category: 'salads-appetizers',
    price: 15.00,
    image: '/images/menu/chicken-shawarma-hummus.webp',
  },
  {
    id: 'sa-7',
    name: { ar: 'حمّص بشاورما اللحم', en: 'Beef Shawarma Hummus' },
    category: 'salads-appetizers',
    price: 17.00,
    image: '/images/menu/beef-shawarma-hummus.webp',
  },

  // 1) شاورما الدجاج | CHICKEN SHAWARMA
  {
    id: 'cs-1',
    name: { ar: 'ساندويتش شاورما', en: 'Shawarma Sandwich' },
    category: 'chicken-shawarma',
    price: 8.00,
    hasSizeOption: true,
    image: '/images/menu/shawarma-sandwich.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cs-3',
    name: { ar: 'ساندويتش صمون', en: 'Sandwich Berkat Madinah' },
    category: 'chicken-shawarma',
    price: 11.00,
    image: '/images/menu/sandwich-berkat-madinah.webp',
  },
  {
    id: 'cs-4',
    name: { ar: 'عربي جمبو', en: 'Arabi Jumbo' },
    category: 'chicken-shawarma',
    price: 35.00,
    image: '/images/menu/arabi-jumbo.webp',
  },
  {
    id: 'cs-5',
    name: { ar: 'عربي صمون', en: 'Arabi Berkat Madinah' },
    category: 'chicken-shawarma',
    price: 28.00,
    image: '/images/menu/arabi-berkat-madinah.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cs-6',
    name: { ar: 'عربي دبل', en: 'Double Arabi' },
    category: 'chicken-shawarma',
    price: 27.00,
    image: '/images/menu/double-arabi.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cs-7',
    name: { ar: 'شرائح مع رز/بطاطا', en: 'Slices & Rice/Fries' },
    category: 'chicken-shawarma',
    price: 19.00,
    image: '/images/menu/slices-rice-fries.webp',
  },

  // 3) شاورما بالدرزن | SHAWARMA BY DOZEN
  {
    id: 'dz-1',
    name: { ar: '١/٢ درزن', en: '1/2 Dozen' },
    category: 'shawarma-dozen',
    price: 34.00,
    lambPrice: 47.00,
    hasMeatOption: true,
    image: '/images/menu/half-dozen.webp',
  },
  {
    id: 'dz-2',
    name: { ar: '١ درزن', en: '1 Dozen' },
    category: 'shawarma-dozen',
    price: 62.00,
    lambPrice: 78.00,
    hasMeatOption: true,
    image: '/images/menu/one-dozen.webp',
  },

  // 3b) شاورما اللحم | MEAT SHAWARMA
  {
    id: 'ms-1',
    name: { ar: 'ساندويتش شاورما', en: 'Shawarma Sandwich' },
    category: 'meat-shawarma',
    price: 12.00,
    lambPrice: 19.00,
    hasMeatOption: true,
    image: '/images/menu/meat-shawarma-sandwich.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'ms-2',
    name: { ar: 'ساندويتش كبير', en: 'Large Sandwich' },
    category: 'meat-shawarma',
    price: 16.00,
    lambPrice: 24.00,
    hasMeatOption: true,
    image: '/images/menu/meat-large-sandwich.webp',
  },
  {
    id: 'ms-3',
    name: { ar: 'عربي صمون', en: 'Arabi Berkat Madinah' },
    category: 'meat-shawarma',
    price: 32.00,
    lambPrice: 39.00,
    hasMeatOption: true,
    image: '/images/menu/meat-arabi-berkat-madinah.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'ms-4',
    name: { ar: 'عربي دبل', en: 'Double Arabi' },
    category: 'meat-shawarma',
    price: 29.00,
    lambPrice: 39.00,
    hasMeatOption: true,
    image: '/images/menu/meat-double-arabi.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'ms-5',
    name: { ar: 'عربي جمبو', en: 'Arabi Jumbo' },
    category: 'meat-shawarma',
    price: 40.00,
    lambPrice: 57.00,
    hasMeatOption: true,
    image: '/images/menu/meat-arabi-jumbo.webp',
  },
  {
    id: 'ms-6',
    name: { ar: 'شرائح مع رز/بطاطا', en: 'Slices & Rice/Fries' },
    category: 'meat-shawarma',
    price: 28.00,
    lambPrice: 39.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-rice-fries.webp',
  },
  {
    id: 'ms-7',
    name: { ar: 'ساندويتش صمون', en: 'Sandwich Berkat Madinah' },
    category: 'meat-shawarma',
    price: 15.00,
    lambPrice: 20.00,
    hasMeatOption: true,
    image: '/images/menu/meat-sandwich-berkat-madinah.webp',
  },

  // 3c) أطباق شاورما اللحم بالوزن | MEAT SHAWARMA BY WEIGHT
  {
    id: 'ms-8',
    name: { ar: 'عربي', en: 'Arabi' },
    category: 'meat-shawarma',
    price: 22.00,
    lambPrice: 28.00,
    hasMeatOption: true,
    image: '/images/menu/meat-arabi.webp',
  },
  {
    id: 'ms-9',
    name: { ar: 'شرائح ٢٥٠ غرام', en: 'Slices 250 G' },
    category: 'meat-shawarma',
    price: 35.00,
    lambPrice: 60.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-250g.webp',
  },
  {
    id: 'ms-10',
    name: { ar: 'شرائح ٥٠٠ غرام', en: 'Slices 500 G' },
    category: 'meat-shawarma',
    price: 65.00,
    lambPrice: 115.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-500g.webp',
  },
  {
    id: 'ms-11',
    name: { ar: 'شرائح ١ كغ', en: 'Slices 1 KG' },
    category: 'meat-shawarma',
    price: 120.00,
    lambPrice: 210.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-1kg.webp',
  },

  // 3) الدجاج المشوي | ROASTED CHICKEN
  {
    id: 'rc-1',
    name: { ar: '١/٤ دجاج مع بطاطا/رز', en: '1/4 Chicken with Fries/Rice' },
    category: 'roasted-chicken',
    price: 13.00,
    image: '/images/menu/quarter-chicken-fries-rice.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'rc-2',
    name: { ar: '١/٢ دجاج مع بطاطا/رز', en: '1/2 Chicken with Fries/Rice' },
    category: 'roasted-chicken',
    price: 23.00,
    image: '/images/menu/half-chicken-fries-rice.webp',
  },
  {
    id: 'rc-3',
    name: { ar: '١ دجاج مع بطاطا/رز', en: '1 Chicken with Fries/Rice' },
    category: 'roasted-chicken',
    price: 40.00,
    image: '/images/menu/whole-chicken-fries-rice.webp',
  },
  {
    id: 'rc-4',
    name: { ar: 'نصف مشوي سادة', en: 'Half Roasted' },
    category: 'roasted-chicken',
    price: 19.00,
    image: '/images/menu/half-roasted.webp',
  },
  {
    id: 'rc-5',
    name: { ar: 'مشوي كامل سادة', en: 'Whole Roasted' },
    category: 'roasted-chicken',
    price: 32.00,
    image: '/images/menu/whole-roasted.webp',
  },

  // 4) الدجاج البروستد | FRIED CHICKEN
  {
    id: 'fc-1',
    name: { ar: '١/٢ دجاج مع بطاطا', en: '1/2 Chicken with Fries' },
    category: 'fried-chicken',
    price: 26.00,
    image: '/images/menu/fried-half-chicken-fries.webp',
  },
  {
    id: 'fc-2',
    name: { ar: '١ دجاج مع بطاطا', en: '1 Chicken with Fries' },
    category: 'fried-chicken',
    price: 50.00,
    image: '/images/menu/fried-whole-chicken-fries.webp',
  },

  // 5) الدجاج الكرسبي | CRISPY CHICKEN
  {
    id: 'cc-1',
    name: { ar: 'ساندويتش كرسبي', en: 'Crispy Sandwich' },
    category: 'crispy-chicken',
    price: 13.00,
    cheesePrice: 17.00,
    image: '/images/menu/crispy-sandwich.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cc-2',
    name: { ar: 'كرسبي ساندويتش وجبة', en: 'Crispy Sandwich Meal' },
    category: 'crispy-chicken',
    price: 15.00,
    image: '/images/menu/crispy-sandwich-meal.webp',
  },
  {
    id: 'cc-3',
    name: { ar: 'وجبة كرسبي', en: 'Crispy Meal' },
    category: 'crispy-chicken',
    price: 25.00,
    cheesePrice: 30.00,
    image: '/images/menu/crispy-meal.webp',
  },
  {
    id: 'cc-4',
    name: { ar: 'ساندويتش بطاطا', en: 'French Fries Sandwich' },
    category: 'crispy-chicken',
    price: 10.00,
    image: '/images/menu/french-fries-sandwich.webp',
  },

  // 2b) أطباق الشاورما بالوزن | SHAWARMA BY WEIGHT
  {
    id: 'od-1',
    name: { ar: 'عربي', en: 'Arabi' },
    category: 'chicken-shawarma',
    price: 18.00,
    image: '/images/menu/arabi.webp',
  },
  {
    id: 'od-2',
    name: { ar: 'شرائح ٢٥٠ غرام', en: 'Slices 250 G' },
    category: 'chicken-shawarma',
    price: 24.00,
    image: '/images/menu/slices-250g.webp',
  },
  {
    id: 'od-3',
    name: { ar: 'شرائح ٥٠٠ غرام', en: 'Slices 500 G' },
    category: 'chicken-shawarma',
    price: 38.00,
    image: '/images/menu/slices-500g.webp',
  },
  {
    id: 'od-4',
    name: { ar: 'شرائح ١ كغ', en: 'Slices 1 KG' },
    category: 'chicken-shawarma',
    price: 75.00,
    image: '/images/menu/slices-1kg.webp',
  },

  // 6) البيتزا | PIZZA
  {
    id: 'pz-1',
    name: { ar: 'فصول أربعة', en: 'Four Seasons' },
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-four-seasons.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'pz-2',
    name: { ar: 'بيبروني', en: 'Pepperoni' },
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-pepperoni.webp',
  },
  {
    id: 'pz-3',
    name: { ar: 'مارغريتا', en: 'Margarita' },
    category: 'pizza',
    price: 21.00,
    image: '/images/menu/pizza-margarita.webp',
  },
  {
    id: 'pz-4',
    name: { ar: 'شاورما دجاج', en: 'Chicken Shawarma' },
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-chicken-shawarma.webp',
  },
  {
    id: 'pz-5',
    name: { ar: 'شاورما لحم', en: 'Beef Shawarma' },
    category: 'pizza',
    price: 27.00,
    image: '/images/menu/pizza-beef-shawarma.webp',
  },
  {
    id: 'pz-6',
    name: { ar: 'خضار', en: 'Vegetables' },
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-vegetables.webp',
  },

  // 7) فطاير سورية | SYRIAN FATAYER
  {
    id: 'sf-1',
    name: { ar: 'جبنة', en: 'Cheese' },
    category: 'syrian-fatayer',
    price: 5.00,
    image: '/images/menu/syrian-cheese.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'sf-2',
    name: { ar: 'زعتر', en: 'Thyme' },
    category: 'syrian-fatayer',
    price: 4.00,
    image: '/images/menu/syrian-thyme.webp',
  },
  {
    id: 'sf-3',
    name: { ar: 'محمّرة بجبنة', en: 'Muhammara & Cheese' },
    category: 'syrian-fatayer',
    price: 6.00,
    image: '/images/menu/syrian-muhammara-cheese.webp',
  },
  {
    id: 'sf-4',
    name: { ar: 'محمّرة', en: 'Muhammara' },
    category: 'syrian-fatayer',
    price: 4.00,
    image: '/images/menu/syrian-muhammara.webp',
  },
  {
    id: 'sf-5',
    name: { ar: 'لبنة', en: 'Labneh' },
    category: 'syrian-fatayer',
    price: 4.00,
    image: '/images/menu/syrian-labneh.webp',
  },
  {
    id: 'sf-6',
    name: { ar: 'لبن', en: 'Yogurt' },
    category: 'syrian-fatayer',
    price: 6.00,
    image: '/images/menu/syrian-yogurt.webp',
  },
  {
    id: 'sf-7',
    name: { ar: 'صفيحة لحم', en: 'Safeeha Beef' },
    category: 'syrian-fatayer',
    price: 5.00,
    image: '/images/menu/syrian-safeeha-beef.webp',
  },

  // 8) فطاير تركية | TURKISH FATAYER
  {
    id: 'tf-1',
    name: { ar: 'مشكل', en: 'Mixed' },
    category: 'turkish-fatayer',
    price: 25.00,
    image: '/images/menu/turkish-mixed.webp',
  },
  {
    id: 'tf-2',
    name: { ar: 'جبنة', en: 'Cheese' },
    category: 'turkish-fatayer',
    price: 24.00,
    image: '/images/menu/turkish-cheese.webp',
  },
  {
    id: 'tf-3',
    name: { ar: 'لحم بالجبنة', en: 'Cheesy Beef' },
    category: 'turkish-fatayer',
    price: 26.00,
    image: '/images/menu/turkish-cheesy-beef.webp',
  },
  {
    id: 'tf-4',
    name: { ar: 'لحم', en: 'Beef' },
    category: 'turkish-fatayer',
    price: 24.00,
    image: '/images/menu/turkish-beef.webp',
  },
  {
    id: 'tf-5',
    name: { ar: 'لبنة وزعتر', en: 'Labneh & Thyme' },
    category: 'turkish-fatayer',
    price: 23.00,
    image: '/images/menu/turkish-labneh-thyme.webp',
  },

  // 9) خبز | BREAD
  {
    id: 'br-1',
    name: { ar: 'خبز حوراني', en: 'Horani Bread' },
    category: 'bread',
    price: 1.50,
    image: '/images/menu/horani-bread.webp',
  },
  {
    id: 'br-2',
    name: { ar: 'خبز عربي', en: 'Arabic Bread' },
    category: 'bread',
    price: 1.00,
    image: '/images/menu/arabic-bread.webp',
  },

  // 10) شرابنا الخاص | OUR SIGNATURE
  {
    id: 'sd-1',
    name: { ar: 'لابوتشينو', en: 'Lapuchino' },
    category: 'signature-drinks',
    price: 3.00,
    image: '/images/menu/lapuchino.webp',
  },

  // 11) العصائر الطبيعية | FRESH JUICE
  {
    id: 'fj-1',
    name: { ar: 'بطيخ', en: 'Watermelon' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-watermelon.webp',
  },
  {
    id: 'fj-2',
    name: { ar: 'برتقال وجزر', en: 'Orange & Carrot' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-orange-carrot.webp',
  },
  {
    id: 'fj-3',
    name: { ar: 'أناناس', en: 'Pineapple' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-pineapple.webp',
  },
  {
    id: 'fj-4',
    name: { ar: 'جزر', en: 'Carrot' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-carrot.webp',
  },
  {
    id: 'fj-5',
    name: { ar: 'ليمون', en: 'Lemon' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-lemon.webp',
  },
  {
    id: 'fj-6',
    name: { ar: 'ليمون ونعناع', en: 'Lemon & Mint' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-lemon-mint.webp',
  },
  {
    id: 'fj-7',
    name: { ar: 'تفاح', en: 'Apple' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-apple.webp',
  },
  {
    id: 'fj-8',
    name: { ar: 'مانجا', en: 'Mango' },
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-mango.webp',
  },

  // 12) المشروبات الباردة | COLD DRINKS
  {
    id: 'cd-1',
    name: { ar: 'شاي مثلج بالليمون', en: 'Ice Lemon Tea' },
    category: 'cold-drinks',
    price: 4.50,
    image: '/images/menu/ice-lemon-tea.webp',
  },
  {
    id: 'cd-2',
    name: { ar: 'باربيكان', en: 'Barbican' },
    category: 'cold-drinks',
    price: 7.00,
    image: '/images/menu/barbican.webp',
  },
  {
    id: 'cd-3',
    name: { ar: 'مياه معدنية', en: 'Mineral Water' },
    category: 'cold-drinks',
    price: 3.50,
    image: '/images/menu/mineral-water.webp',
  },
  {
    id: 'cd-4',
    name: { ar: 'مشروب غازي', en: 'Soft Drink' },
    category: 'cold-drinks',
    price: 3.50,
    image: '/images/menu/soft-drink.webp',
  },

  // 13) المشروبات الساخنة | HOT DRINKS
  {
    id: 'hd-1',
    name: { ar: 'قهوة تركية', en: 'Turkish Coffee' },
    category: 'hot-drinks',
    price: 8.50,
    image: '/images/menu/turkish-coffee.webp',
  },
  {
    id: 'hd-2',
    name: { ar: 'شاي', en: 'Tea' },
    category: 'hot-drinks',
    price: 4.00,
    image: '/images/menu/tea.webp',
  },
  {
    id: 'hd-3',
    name: { ar: 'شاي عدني', en: 'Adani Tea' },
    category: 'hot-drinks',
    price: 6.00,
    image: '/images/menu/adani-tea.webp',
  },
  {
    id: 'hd-4',
    name: { ar: 'شوكولا ساخنة', en: 'Hot Chocolate' },
    category: 'hot-drinks',
    price: 10.00,
    image: '/images/menu/hot-chocolate.webp',
  },
  {
    id: 'hd-5',
    name: { ar: 'زنجبيل وعسل', en: 'Honey Ginger' },
    category: 'hot-drinks',
    price: 7.80,
    image: '/images/menu/honey-ginger.webp',
  },
  {
    id: 'hd-6',
    name: { ar: 'ليمون وعسل', en: 'Honey Lemon' },
    category: 'hot-drinks',
    price: 7.80,
    image: '/images/menu/honey-lemon.webp',
  },

  // 14) الحلويات | DESSERTS
  {
    id: 'ds-1',
    name: { ar: 'كنافة بالجبنة', en: 'Cheese Kunafa' },
    category: 'desserts',
    price: 15.90,
    image: '/images/menu/cheese-kunafa.webp',
  },
  {
    id: 'ds-2',
    name: { ar: 'بسبوسة', en: 'Basbosa' },
    category: 'desserts',
    price: 5.90,
    image: '/images/menu/basbosa.webp',
  },

  // 15) الاضافات | EXTRAS
  {
    id: 'ex-1',
    name: { ar: 'رز', en: 'Rice' },
    category: 'extras',
    price: 6.00,
    image: '/images/menu/rice.webp',
  },
  {
    id: 'ex-2',
    name: { ar: 'جبنة', en: 'Cheese' },
    category: 'extras',
    price: 4.00,
    image: '/images/menu/cheese.webp',
  },
  {
    id: 'ex-3',
    name: { ar: 'خبز', en: 'Bread' },
    category: 'extras',
    price: 1.00,
    image: '/images/menu/bread.webp',
  },

];

export const categories = [
  { id: 'all', name: { ar: 'الكل', en: 'All' } },
  { id: 'salads-appetizers', name: { ar: 'السلطات والمقبلات', en: 'Salads & Appetizers' } },
  { id: 'chicken-shawarma', name: { ar: 'شاورما الدجاج', en: 'Chicken Shawarma' } },
  { id: 'shawarma-dozen', name: { ar: 'شاورما بالدرزن', en: 'Shawarma By Dozen' } },
  { id: 'meat-shawarma', name: { ar: 'شاورما اللحم', en: 'Meat Shawarma' } },
  { id: 'roasted-chicken', name: { ar: 'الدجاج المشوي', en: 'Roasted Chicken' } },
  { id: 'fried-chicken', name: { ar: 'الدجاج البروستد', en: 'Fried Chicken' } },
  { id: 'crispy-chicken', name: { ar: 'الدجاج الكرسبي', en: 'Crispy Chicken' } },
  { id: 'pizza', name: { ar: 'البيتزا', en: 'Pizza' } },
  { id: 'syrian-fatayer', name: { ar: 'فطاير سورية', en: 'Syrian Fatayer' } },
  { id: 'turkish-fatayer', name: { ar: 'فطاير تركية', en: 'Turkish Fatayer' } },
  { id: 'bread', name: { ar: 'خبز', en: 'Bread' } },
  { id: 'signature-drinks', name: { ar: 'شرابنا الخاص', en: 'Signature Drinks' } },
  { id: 'fresh-juices', name: { ar: 'العصائر الطبيعية', en: 'Fresh Juices' } },
  { id: 'cold-drinks', name: { ar: 'المشروبات الباردة', en: 'Cold Drinks' } },
  { id: 'hot-drinks', name: { ar: 'المشروبات الساخنة', en: 'Hot Drinks' } },
  { id: 'desserts', name: { ar: 'الحلويات', en: 'Desserts' } },
  { id: 'extras', name: { ar: 'الاضافات', en: 'Extras' } }
];

/**
 * Sections that carry no dishes yet. They still show in the filter strip so the
 * guest sees what is coming, but the page renders them as un-clickable tabs.
 */
export const emptyCategoryIds = new Set(
  categories
    .filter(cat => cat.id !== 'all' && !menuItems.some(item => item.category === cat.id))
    .map(cat => cat.id)
);

/** Price of a sandwich in the chosen size (large adds the flat surcharge). */
export function sizePrice(item: MenuItem, size: SandwichSize): number {
  return size === 'large' ? item.price + LARGE_SIZE_SURCHARGE : item.price;
}

/** Cart-ready variant of a sandwich ordered in a specific size. */
export function withSizeVariant(item: MenuItem, size: SandwichSize): MenuItem {
  if (!item.hasSizeOption || size === 'small') return item;
  return {
    ...item,
    id: `${item.id}-large`,
    name: suffixed(item.name, VARIANT_SUFFIX.large),
    price: sizePrice(item, 'large'),
    cheesePrice: item.cheesePrice !== undefined ? item.cheesePrice + LARGE_SIZE_SURCHARGE : undefined,
    lambPrice: item.lambPrice !== undefined ? item.lambPrice + LARGE_SIZE_SURCHARGE : undefined,
    hasSizeOption: undefined
  };
}

/** Price of a meat dish with the chosen cut (lamb adds the flat surcharge). */
export function meatPrice(item: MenuItem, meat: MeatType): number {
  if (meat === 'beef') return item.price;
  return item.lambPrice ?? item.price + LAMB_SURCHARGE;
}

/** Cart-ready variant of a meat dish ordered as beef or lamb. */
export function withMeatVariant(item: MenuItem, meat: MeatType): MenuItem {
  if (!item.hasMeatOption || meat === 'beef') return item;
  const label = MEAT_TYPE_LABELS[meat];
  return {
    ...item,
    id: `${item.id}-${meat}`,
    name: suffixed(item.name, label),
    price: meatPrice(item, meat),
    cheesePrice: item.cheesePrice !== undefined ? item.cheesePrice + LAMB_SURCHARGE : undefined,
    lambPrice: undefined,
    hasMeatOption: undefined
  };
}

/** Cart-ready variant of an item ordered with cheese (second listed price). */
export function withCheeseVariant(item: MenuItem): MenuItem {
  return {
    ...item,
    id: `${item.id}-cheese`,
    name: suffixed(item.name, VARIANT_SUFFIX.cheese),
    price: item.cheesePrice ?? item.price,
    cheesePrice: undefined
  };
}

/* ------------------------------------------------------------------ *
 * Cart entries
 * ------------------------------------------------------------------ */

/**
 * What the cart persists. Deliberately stores the *choice* a guest made, never
 * the rendered dish name — names are derived at render time from the active
 * locale, so switching language relabels the cart instead of stranding it in
 * whichever language it was filled in.
 */
export interface CartEntry {
  baseId: string;
  size?: SandwichSize;
  meat?: MeatType;
  cheese?: boolean;
  quantity: number;
}

/** Stable key for a cart line: the same dish + options is the same line. */
export function entryKey(entry: Pick<CartEntry, 'baseId' | 'size' | 'meat' | 'cheese'>): string {
  return [
    entry.baseId,
    entry.size === 'large' ? 'large' : '',
    entry.meat === 'lamb' ? 'lamb' : '',
    entry.cheese ? 'cheese' : ''
  ]
    .filter(Boolean)
    .join('-');
}

/** The options a guest picked, without the quantity. */
export type CartOptions = Omit<CartEntry, 'quantity'>;

/**
 * Rebuilds the full dish — localized name, variant price, image — from the
 * stored options. Returns null if the dish has since left the menu, so a stale
 * cart drops that line instead of crashing the drawer.
 */
export function resolveEntry(entry: CartOptions): MenuItem | null {
  const base = menuItems.find(item => item.id === entry.baseId);
  if (!base) return null;

  let resolved = withSizeVariant(base, entry.size ?? 'small');
  resolved = withMeatVariant(resolved, entry.meat ?? 'beef');
  if (entry.cheese) resolved = withCheeseVariant(resolved);
  return resolved;
}

/**
 * Reads the options back out of a legacy variant id such as
 * `cs-1-large-cheese`, so carts saved before this change survive the upgrade.
 */
export function parseLegacyId(id: string): CartOptions | null {
  let rest = id;
  let cheese = false;
  let meat: MeatType | undefined;
  let size: SandwichSize | undefined;

  if (rest.endsWith('-cheese')) {
    cheese = true;
    rest = rest.slice(0, -'-cheese'.length);
  }
  if (rest.endsWith('-lamb')) {
    meat = 'lamb';
    rest = rest.slice(0, -'-lamb'.length);
  } else if (rest.endsWith('-beef')) {
    meat = 'beef';
    rest = rest.slice(0, -'-beef'.length);
  }
  if (rest.endsWith('-large')) {
    size = 'large';
    rest = rest.slice(0, -'-large'.length);
  }

  if (!menuItems.some(item => item.id === rest)) return null;
  return { baseId: rest, size, meat, cheese: cheese || undefined };
}

/**
 * Dish cards show the name twice: the active language on top, the other
 * language as a smaller line beneath it. Arabic pages lead with Arabic and
 * English pages lead with English, so the card keeps the same two-line height
 * in both languages and the grid never reflows on a language switch.
 */
export function displayNames(name: Localized, locale: Locale): {
  primary: string;
  secondary: string;
} {
  return locale === 'ar'
    ? { primary: name.ar, secondary: name.en }
    : { primary: name.en, secondary: name.ar };
}
