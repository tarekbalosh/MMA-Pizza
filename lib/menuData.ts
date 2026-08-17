export interface MenuItem {
  id: string;
  name: string;
  englishName: string;
  category: string;
  price: number;
  /** Second price for items that can be served with cheese. */
  cheesePrice?: number;
  /** Sandwiches that the guest can order in a small or a large size. */
  hasSizeOption?: boolean;
  image: string;
  tag?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export const BEST_SELLER_TAG = 'الأعلى مبيعًا / Best Seller';

/** Flat surcharge (RM) added when a sandwich is ordered in the large size. */
export const LARGE_SIZE_SURCHARGE = 5.00;

export type SandwichSize = 'small' | 'large';

export const menuItems: MenuItem[] = [
  // 1) شاورما الدجاج | CHICKEN SHAWARMA
  {
    id: 'cs-1',
    name: 'ساندويتش شاورما',
    englishName: 'Shawarma Sandwich',
    category: 'chicken-shawarma',
    price: 8.00,
    hasSizeOption: true,
    image: '/images/menu/shawarma-sandwich.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cs-2',
    name: 'ساندويتش كبير',
    englishName: 'Large Sandwich',
    category: 'chicken-shawarma',
    price: 13.00,
    image: '/images/menu/large-sandwich.webp',
  },
  {
    id: 'cs-3',
    name: 'ساندويتش صمون',
    englishName: 'Sandwich Berkat Madinah',
    category: 'chicken-shawarma',
    price: 11.00,
    hasSizeOption: true,
    image: '/images/menu/sandwich-berkat-madinah.webp',
  },
  {
    id: 'cs-4',
    name: 'عربي جمبو',
    englishName: 'Arabi Jumbo',
    category: 'chicken-shawarma',
    price: 35.00,
    image: '/images/menu/arabi-jumbo.webp',
  },
  {
    id: 'cs-5',
    name: 'عربي صمون',
    englishName: 'Arabi Berkat Madinah',
    category: 'chicken-shawarma',
    price: 28.00,
    image: '/images/menu/arabi-berkat-madinah.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cs-6',
    name: 'عربي دبل',
    englishName: 'Double Arabi',
    category: 'chicken-shawarma',
    price: 27.00,
    image: '/images/menu/double-arabi.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cs-7',
    name: 'شرائح مع رز/بطاطا',
    englishName: 'Slices & Rice/Fries',
    category: 'chicken-shawarma',
    price: 19.00,
    image: '/images/menu/slices-rice-fries.webp',
  },

  // 2) شاورما اللحم | MEAT SHAWARMA
  {
    id: 'dz-1',
    name: '١/٢ درزن',
    englishName: '1/2 Dozen',
    category: 'meat-shawarma',
    price: 24.00,
    image: '/images/menu/half-dozen.webp',
  },
  {
    id: 'dz-2',
    name: '١ درزن',
    englishName: '1 Dozen',
    category: 'meat-shawarma',
    price: 42.00,
    image: '/images/menu/one-dozen.webp',
  },

  // 3) الدجاج المشوي | ROASTED CHICKEN
  {
    id: 'rc-1',
    name: '١/٤ دجاج مع بطاطا/رز',
    englishName: '1/4 Chicken with Fries/Rice',
    category: 'roasted-chicken',
    price: 13.00,
    image: '/images/menu/quarter-chicken-fries-rice.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'rc-2',
    name: '١/٢ دجاج مع بطاطا/رز',
    englishName: '1/2 Chicken with Fries/Rice',
    category: 'roasted-chicken',
    price: 23.00,
    image: '/images/menu/half-chicken-fries-rice.webp',
  },
  {
    id: 'rc-3',
    name: '١ دجاج مع بطاطا/رز',
    englishName: '1 Chicken with Fries/Rice',
    category: 'roasted-chicken',
    price: 40.00,
    image: '/images/menu/whole-chicken-fries-rice.webp',
  },
  {
    id: 'rc-4',
    name: 'نصف مشوي سادة',
    englishName: 'Half Roasted',
    category: 'roasted-chicken',
    price: 19.00,
    image: '/images/menu/half-roasted.webp',
  },
  {
    id: 'rc-5',
    name: 'مشوي كامل سادة',
    englishName: 'Whole Roasted',
    category: 'roasted-chicken',
    price: 32.00,
    image: '/images/menu/whole-roasted.webp',
  },

  // 4) الدجاج البروستد | FRIED CHICKEN
  {
    id: 'fc-1',
    name: '١/٢ دجاج مع بطاطا',
    englishName: '1/2 Chicken with Fries',
    category: 'fried-chicken',
    price: 26.00,
    image: '/images/menu/fried-half-chicken-fries.webp',
  },
  {
    id: 'fc-2',
    name: '١ دجاج مع بطاطا',
    englishName: '1 Chicken with Fries',
    category: 'fried-chicken',
    price: 50.00,
    image: '/images/menu/fried-whole-chicken-fries.webp',
  },

  // 5) الدجاج الكرسبي | CRISPY CHICKEN
  {
    id: 'cc-1',
    name: 'ساندويتش كرسبي',
    englishName: 'Crispy Sandwich',
    category: 'crispy-chicken',
    price: 13.00,
    cheesePrice: 17.00,
    image: '/images/menu/crispy-sandwich.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'cc-2',
    name: 'كرسبي ساندويتش وجبة',
    englishName: 'Crispy Sandwich Meal',
    category: 'crispy-chicken',
    price: 15.00,
    image: '/images/menu/crispy-sandwich-meal.webp',
  },
  {
    id: 'cc-3',
    name: 'وجبة كرسبي',
    englishName: 'Crispy Meal',
    category: 'crispy-chicken',
    price: 25.00,
    cheesePrice: 30.00,
    image: '/images/menu/crispy-meal.webp',
  },
  {
    id: 'cc-4',
    name: 'ساندويتش بطاطا',
    englishName: 'French Fries Sandwich',
    category: 'crispy-chicken',
    price: 10.00,
    image: '/images/menu/french-fries-sandwich.webp',
  },

  // 6) أطباق أخرى (شاورما) | OTHER DISHES
  {
    id: 'od-1',
    name: 'عربي',
    englishName: 'Arabi',
    category: 'other-dishes',
    price: 18.00,
    image: '/images/menu/arabi.webp',
  },
  {
    id: 'od-2',
    name: 'شرائح ٢٥٠ غرام',
    englishName: 'Slices 250 G',
    category: 'other-dishes',
    price: 24.00,
    image: '/images/menu/slices-250g.webp',
  },
  {
    id: 'od-3',
    name: 'شرائح ٥٠٠ غرام',
    englishName: 'Slices 500 G',
    category: 'other-dishes',
    price: 38.00,
    image: '/images/menu/slices-500g.webp',
  },
  {
    id: 'od-4',
    name: 'شرائح ١ كغ',
    englishName: 'Slices 1 KG',
    category: 'other-dishes',
    price: 75.00,
    image: '/images/menu/slices-1kg.webp',
  },

  // 7) الإضافات | ADD-ONS
  {
    id: 'ad-1',
    name: 'رز',
    englishName: 'Rice',
    category: 'add-ons',
    price: 6.00,
    image: '/images/menu/rice.webp',
  },
  {
    id: 'ad-2',
    name: 'جبن',
    englishName: 'Cheese',
    category: 'add-ons',
    price: 4.00,
    image: '/images/menu/cheese.webp',
  }
];

export const categories = [
  { id: 'all', name: 'الكل', englishName: 'All' },
  { id: 'chicken-shawarma', name: 'شاورما الدجاج', englishName: 'Chicken Shawarma' },
  { id: 'meat-shawarma', name: 'شاورما اللحم', englishName: 'Meat Shawarma' },
  { id: 'roasted-chicken', name: 'الدجاج المشوي', englishName: 'Roasted Chicken' },
  { id: 'fried-chicken', name: 'الدجاج البروستد', englishName: 'Fried Chicken' },
  { id: 'crispy-chicken', name: 'الدجاج الكرسبي', englishName: 'Crispy Chicken' },
  { id: 'other-dishes', name: 'أطباق أخرى', englishName: 'Other Dishes' },
  { id: 'add-ons', name: 'الإضافات', englishName: 'Add-ons' }
];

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
    name: `${item.name} (كبيرة)`,
    englishName: `${item.englishName} (Large)`,
    price: sizePrice(item, 'large'),
    cheesePrice: item.cheesePrice !== undefined ? item.cheesePrice + LARGE_SIZE_SURCHARGE : undefined,
    hasSizeOption: undefined
  };
}

/** Cart-ready variant of an item ordered with cheese (second listed price). */
export function withCheeseVariant(item: MenuItem): MenuItem {
  return {
    ...item,
    id: `${item.id}-cheese`,
    name: `${item.name} (مع جبن)`,
    englishName: `${item.englishName} (With Cheese)`,
    price: item.cheesePrice ?? item.price,
    cheesePrice: undefined
  };
}
