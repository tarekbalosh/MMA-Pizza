export interface MenuItem {
  id: string;
  name: string;
  englishName: string;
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
  tag?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export const BEST_SELLER_TAG = 'الأعلى مبيعًا / Best Seller';

/** Flat surcharge (RM) added when a sandwich is ordered in the large size. */
export const LARGE_SIZE_SURCHARGE = 5.00;

/** Flat surcharge (RM) added when a meat dish is ordered with lamb instead of beef. */
export const LAMB_SURCHARGE = 10.00;

export type SandwichSize = 'small' | 'large';

/** Cut of meat a guest can pick on any meat dish. */
export type MeatType = 'beef' | 'lamb';

export const MEAT_TYPE_LABELS: Record<MeatType, { name: string; englishName: string }> = {
  beef: { name: 'لحم بقر', englishName: 'Beef' },
  lamb: { name: 'لحم خروف', englishName: 'Lamb' }
};

export const menuItems: MenuItem[] = [
  // 0) السلطات والمقبلات | SALADS & APPETISERS
  {
    id: 'sa-1',
    name: 'سلطة عربية',
    englishName: 'Arabic Salad',
    category: 'salads-appetizers',
    price: 14.00,
    image: '/images/menu/arabic-salad.webp',
  },
  {
    id: 'sa-2',
    name: 'فتوش',
    englishName: 'Fattoush',
    category: 'salads-appetizers',
    price: 15.00,
    image: '/images/menu/fattoush.webp',
  },
  {
    id: 'sa-3',
    name: 'صحن بطاطا',
    englishName: "French Fries Plate",
    category: 'salads-appetizers',
    price: 10.00,
    cheesePrice: 16.00,
    image: '/images/menu/french-fries-plate.webp',
  },
  {
    id: 'sa-4',
    name: 'صحن بطاطا بروستد',
    englishName: "Fried Potato's Plate",
    category: 'salads-appetizers',
    price: 12.00,
    cheesePrice: 18.00,
    image: '/images/menu/fried-potatos-plate.webp',
  },
  {
    id: 'sa-5',
    name: 'حمّص',
    englishName: 'Hummus',
    category: 'salads-appetizers',
    price: 13.00,
    image: '/images/menu/hummus.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'sa-6',
    name: 'حمّص بشاورما الدجاج',
    englishName: 'Chicken Shawarma Hummus',
    category: 'salads-appetizers',
    price: 15.00,
    image: '/images/menu/chicken-shawarma-hummus.webp',
  },
  {
    id: 'sa-7',
    name: 'حمّص بشاورما اللحم',
    englishName: 'Beef Shawarma Hummus',
    category: 'salads-appetizers',
    price: 17.00,
    image: '/images/menu/beef-shawarma-hummus.webp',
  },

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
    id: 'cs-3',
    name: 'ساندويتش صمون',
    englishName: 'Sandwich Berkat Madinah',
    category: 'chicken-shawarma',
    price: 11.00,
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

  // 3) شاورما بالدرزن | SHAWARMA BY DOZEN
  {
    id: 'dz-1',
    name: '١/٢ درزن',
    englishName: '1/2 Dozen',
    category: 'shawarma-dozen',
    price: 34.00,
    lambPrice: 47.00,
    hasMeatOption: true,
    image: '/images/menu/half-dozen.webp',
  },
  {
    id: 'dz-2',
    name: '١ درزن',
    englishName: '1 Dozen',
    category: 'shawarma-dozen',
    price: 62.00,
    lambPrice: 78.00,
    hasMeatOption: true,
    image: '/images/menu/one-dozen.webp',
  },

  // 3b) شاورما اللحم | MEAT SHAWARMA
  {
    id: 'ms-1',
    name: 'ساندويتش شاورما',
    englishName: 'Shawarma Sandwich',
    category: 'meat-shawarma',
    price: 12.00,
    lambPrice: 19.00,
    hasMeatOption: true,
    image: '/images/menu/meat-shawarma-sandwich.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'ms-2',
    name: 'ساندويتش كبير',
    englishName: 'Large Sandwich',
    category: 'meat-shawarma',
    price: 16.00,
    lambPrice: 24.00,
    hasMeatOption: true,
    image: '/images/menu/meat-large-sandwich.webp',
  },
  {
    id: 'ms-3',
    name: 'عربي صمون',
    englishName: 'Arabi Berkat Madinah',
    category: 'meat-shawarma',
    price: 32.00,
    lambPrice: 39.00,
    hasMeatOption: true,
    image: '/images/menu/meat-arabi-berkat-madinah.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'ms-4',
    name: 'عربي دبل',
    englishName: 'Double Arabi',
    category: 'meat-shawarma',
    price: 29.00,
    lambPrice: 39.00,
    hasMeatOption: true,
    image: '/images/menu/meat-double-arabi.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'ms-5',
    name: 'عربي جمبو',
    englishName: 'Arabi Jumbo',
    category: 'meat-shawarma',
    price: 40.00,
    lambPrice: 57.00,
    hasMeatOption: true,
    image: '/images/menu/meat-arabi-jumbo.webp',
  },
  {
    id: 'ms-6',
    name: 'شرائح مع رز/بطاطا',
    englishName: 'Slices & Rice/Fries',
    category: 'meat-shawarma',
    price: 28.00,
    lambPrice: 39.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-rice-fries.webp',
  },
  {
    id: 'ms-7',
    name: 'ساندويتش صمون',
    englishName: 'Sandwich Berkat Madinah',
    category: 'meat-shawarma',
    price: 15.00,
    lambPrice: 20.00,
    hasMeatOption: true,
    image: '/images/menu/meat-sandwich-berkat-madinah.webp',
  },

  // 3c) أطباق شاورما اللحم بالوزن | MEAT SHAWARMA BY WEIGHT
  {
    id: 'ms-8',
    name: 'عربي',
    englishName: 'Arabi',
    category: 'meat-shawarma',
    price: 22.00,
    lambPrice: 28.00,
    hasMeatOption: true,
    image: '/images/menu/meat-arabi.webp',
  },
  {
    id: 'ms-9',
    name: 'شرائح ٢٥٠ غرام',
    englishName: 'Slices 250 G',
    category: 'meat-shawarma',
    price: 35.00,
    lambPrice: 60.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-250g.webp',
  },
  {
    id: 'ms-10',
    name: 'شرائح ٥٠٠ غرام',
    englishName: 'Slices 500 G',
    category: 'meat-shawarma',
    price: 65.00,
    lambPrice: 115.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-500g.webp',
  },
  {
    id: 'ms-11',
    name: 'شرائح ١ كغ',
    englishName: 'Slices 1 KG',
    category: 'meat-shawarma',
    price: 120.00,
    lambPrice: 210.00,
    hasMeatOption: true,
    image: '/images/menu/meat-slices-1kg.webp',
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

  // 2b) أطباق الشاورما بالوزن | SHAWARMA BY WEIGHT
  {
    id: 'od-1',
    name: 'عربي',
    englishName: 'Arabi',
    category: 'chicken-shawarma',
    price: 18.00,
    image: '/images/menu/arabi.webp',
  },
  {
    id: 'od-2',
    name: 'شرائح ٢٥٠ غرام',
    englishName: 'Slices 250 G',
    category: 'chicken-shawarma',
    price: 24.00,
    image: '/images/menu/slices-250g.webp',
  },
  {
    id: 'od-3',
    name: 'شرائح ٥٠٠ غرام',
    englishName: 'Slices 500 G',
    category: 'chicken-shawarma',
    price: 38.00,
    image: '/images/menu/slices-500g.webp',
  },
  {
    id: 'od-4',
    name: 'شرائح ١ كغ',
    englishName: 'Slices 1 KG',
    category: 'chicken-shawarma',
    price: 75.00,
    image: '/images/menu/slices-1kg.webp',
  },

  // 6) البيتزا | PIZZA
  {
    id: 'pz-1',
    name: 'فصول أربعة',
    englishName: 'Four Seasons',
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-four-seasons.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'pz-2',
    name: 'بيبروني',
    englishName: 'Pepperoni',
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-pepperoni.webp',
  },
  {
    id: 'pz-3',
    name: 'مارغريتا',
    englishName: 'Margarita',
    category: 'pizza',
    price: 21.00,
    image: '/images/menu/pizza-margarita.webp',
  },
  {
    id: 'pz-4',
    name: 'شاورما دجاج',
    englishName: 'Chicken Shawarma',
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-chicken-shawarma.webp',
  },
  {
    id: 'pz-5',
    name: 'شاورما لحم',
    englishName: 'Beef Shawarma',
    category: 'pizza',
    price: 27.00,
    image: '/images/menu/pizza-beef-shawarma.webp',
  },
  {
    id: 'pz-6',
    name: 'خضار',
    englishName: 'Vegetables',
    category: 'pizza',
    price: 24.00,
    image: '/images/menu/pizza-vegetables.webp',
  },

  // 7) فطاير سورية | SYRIAN FATAYER
  {
    id: 'sf-1',
    name: 'جبنة',
    englishName: 'Cheese',
    category: 'syrian-fatayer',
    price: 5.00,
    image: '/images/menu/syrian-cheese.webp',
    tag: BEST_SELLER_TAG
  },
  {
    id: 'sf-2',
    name: 'زعتر',
    englishName: 'Thyme',
    category: 'syrian-fatayer',
    price: 4.00,
    image: '/images/menu/syrian-thyme.webp',
  },
  {
    id: 'sf-3',
    name: 'محمّرة بجبنة',
    englishName: 'Muhammara & Cheese',
    category: 'syrian-fatayer',
    price: 6.00,
    image: '/images/menu/syrian-muhammara-cheese.webp',
  },
  {
    id: 'sf-4',
    name: 'محمّرة',
    englishName: 'Muhammara',
    category: 'syrian-fatayer',
    price: 4.00,
    image: '/images/menu/syrian-muhammara.webp',
  },
  {
    id: 'sf-5',
    name: 'لبنة',
    englishName: 'Labneh',
    category: 'syrian-fatayer',
    price: 4.00,
    image: '/images/menu/syrian-labneh.webp',
  },
  {
    id: 'sf-6',
    name: 'لبن',
    englishName: 'Yogurt',
    category: 'syrian-fatayer',
    price: 6.00,
    image: '/images/menu/syrian-yogurt.webp',
  },
  {
    id: 'sf-7',
    name: 'صفيحة لحم',
    englishName: 'Safeeha Beef',
    category: 'syrian-fatayer',
    price: 5.00,
    image: '/images/menu/syrian-safeeha-beef.webp',
  },

  // 8) فطاير تركية | TURKISH FATAYER
  {
    id: 'tf-1',
    name: 'مشكل',
    englishName: 'Mixed',
    category: 'turkish-fatayer',
    price: 25.00,
    image: '/images/menu/turkish-mixed.webp',
  },
  {
    id: 'tf-2',
    name: 'جبنة',
    englishName: 'Cheese',
    category: 'turkish-fatayer',
    price: 24.00,
    image: '/images/menu/turkish-cheese.webp',
  },
  {
    id: 'tf-3',
    name: 'لحم بالجبنة',
    englishName: 'Cheesy Beef',
    category: 'turkish-fatayer',
    price: 26.00,
    image: '/images/menu/turkish-cheesy-beef.webp',
  },
  {
    id: 'tf-4',
    name: 'لحم',
    englishName: 'Beef',
    category: 'turkish-fatayer',
    price: 24.00,
    image: '/images/menu/turkish-beef.webp',
  },
  {
    id: 'tf-5',
    name: 'لبنة وزعتر',
    englishName: 'Labneh & Thyme',
    category: 'turkish-fatayer',
    price: 23.00,
    image: '/images/menu/turkish-labneh-thyme.webp',
  },

  // 9) خبز | BREAD
  {
    id: 'br-1',
    name: 'خبز حوراني',
    englishName: 'Horani Bread',
    category: 'bread',
    price: 1.50,
    image: '/images/menu/horani-bread.webp',
  },
  {
    id: 'br-2',
    name: 'خبز عربي',
    englishName: 'Arabic Bread',
    category: 'bread',
    price: 1.00,
    image: '/images/menu/arabic-bread.webp',
  },

  // 10) شرابنا الخاص | OUR SIGNATURE
  {
    id: 'sd-1',
    name: 'لابوتشينو',
    englishName: 'Lapuchino',
    category: 'signature-drinks',
    price: 3.00,
    image: '/images/menu/lapuchino.webp',
  },

  // 11) العصائر الطبيعية | FRESH JUICE
  {
    id: 'fj-1',
    name: 'بطيخ',
    englishName: 'Watermelon',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-watermelon.webp',
  },
  {
    id: 'fj-2',
    name: 'برتقال وجزر',
    englishName: 'Orange & Carrot',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-orange-carrot.webp',
  },
  {
    id: 'fj-3',
    name: 'أناناس',
    englishName: 'Pineapple',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-pineapple.webp',
  },
  {
    id: 'fj-4',
    name: 'جزر',
    englishName: 'Carrot',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-carrot.webp',
  },
  {
    id: 'fj-5',
    name: 'ليمون',
    englishName: 'Lemon',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-lemon.webp',
  },
  {
    id: 'fj-6',
    name: 'ليمون ونعناع',
    englishName: 'Lemon & Mint',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-lemon-mint.webp',
  },
  {
    id: 'fj-7',
    name: 'تفاح',
    englishName: 'Apple',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-apple.webp',
  },
  {
    id: 'fj-8',
    name: 'مانجا',
    englishName: 'Mango',
    category: 'fresh-juices',
    price: 10.00,
    image: '/images/menu/juice-mango.webp',
  },

  // 12) المشروبات الباردة | COLD DRINKS
  {
    id: 'cd-1',
    name: 'شاي مثلج بالليمون',
    englishName: 'Ice Lemon Tea',
    category: 'cold-drinks',
    price: 4.50,
    image: '/images/menu/ice-lemon-tea.webp',
  },
  {
    id: 'cd-2',
    name: 'باربيكان',
    englishName: 'Barbican',
    category: 'cold-drinks',
    price: 7.00,
    image: '/images/menu/barbican.webp',
  },
  {
    id: 'cd-3',
    name: 'مياه معدنية',
    englishName: 'Mineral Water',
    category: 'cold-drinks',
    price: 3.50,
    image: '/images/menu/mineral-water.webp',
  },
  {
    id: 'cd-4',
    name: 'مشروب غازي',
    englishName: 'Soft Drink',
    category: 'cold-drinks',
    price: 3.50,
    image: '/images/menu/soft-drink.webp',
  },

  // 13) المشروبات الساخنة | HOT DRINKS
  {
    id: 'hd-1',
    name: 'قهوة تركية',
    englishName: 'Turkish Coffee',
    category: 'hot-drinks',
    price: 8.50,
    image: '/images/menu/turkish-coffee.webp',
  },
  {
    id: 'hd-2',
    name: 'شاي',
    englishName: 'Tea',
    category: 'hot-drinks',
    price: 4.00,
    image: '/images/menu/tea.webp',
  },
  {
    id: 'hd-3',
    name: 'شاي عدني',
    englishName: 'Adani Tea',
    category: 'hot-drinks',
    price: 6.00,
    image: '/images/menu/adani-tea.webp',
  },
  {
    id: 'hd-4',
    name: 'شوكولا ساخنة',
    englishName: 'Hot Chocolate',
    category: 'hot-drinks',
    price: 10.00,
    image: '/images/menu/hot-chocolate.webp',
  },
  {
    id: 'hd-5',
    name: 'زنجبيل وعسل',
    englishName: 'Honey Ginger',
    category: 'hot-drinks',
    price: 7.80,
    image: '/images/menu/honey-ginger.webp',
  },
  {
    id: 'hd-6',
    name: 'ليمون وعسل',
    englishName: 'Honey Lemon',
    category: 'hot-drinks',
    price: 7.80,
    image: '/images/menu/honey-lemon.webp',
  },

  // 14) الحلويات | DESSERTS
  {
    id: 'ds-1',
    name: 'كنافة بالجبنة',
    englishName: 'Cheese Kunafa',
    category: 'desserts',
    price: 15.90,
    image: '/images/menu/cheese-kunafa.webp',
  },
  {
    id: 'ds-2',
    name: 'بسبوسة',
    englishName: 'Basbosa',
    category: 'desserts',
    price: 5.90,
    image: '/images/menu/basbosa.webp',
  },

];

export const categories = [
  { id: 'all', name: 'الكل', englishName: 'All' },
  { id: 'salads-appetizers', name: 'السلطات والمقبلات', englishName: 'Salads & Appetizers' },
  { id: 'chicken-shawarma', name: 'شاورما الدجاج', englishName: 'Chicken Shawarma' },
  { id: 'shawarma-dozen', name: 'شاورما بالدرزن', englishName: 'Shawarma By Dozen' },
  { id: 'meat-shawarma', name: 'شاورما اللحم', englishName: 'Meat Shawarma' },
  { id: 'roasted-chicken', name: 'الدجاج المشوي', englishName: 'Roasted Chicken' },
  { id: 'fried-chicken', name: 'الدجاج البروستد', englishName: 'Fried Chicken' },
  { id: 'crispy-chicken', name: 'الدجاج الكرسبي', englishName: 'Crispy Chicken' },
  { id: 'pizza', name: 'البيتزا', englishName: 'Pizza' },
  { id: 'syrian-fatayer', name: 'فطاير سورية', englishName: 'Syrian Fatayer' },
  { id: 'turkish-fatayer', name: 'فطاير تركية', englishName: 'Turkish Fatayer' },
  { id: 'bread', name: 'خبز', englishName: 'Bread' },
  { id: 'signature-drinks', name: 'شرابنا الخاص', englishName: 'Signature Drinks' },
  { id: 'fresh-juices', name: 'العصائر الطبيعية', englishName: 'Fresh Juices' },
  { id: 'cold-drinks', name: 'المشروبات الباردة', englishName: 'Cold Drinks' },
  { id: 'hot-drinks', name: 'المشروبات الساخنة', englishName: 'Hot Drinks' },
  { id: 'desserts', name: 'الحلويات', englishName: 'Desserts' },
  { id: 'other-dishes', name: 'أطباق أخرى', englishName: 'Other Dishes' }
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
    name: `${item.name} (كبيرة)`,
    englishName: `${item.englishName} (Large)`,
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
    name: `${item.name} (${label.name})`,
    englishName: `${item.englishName} (${label.englishName})`,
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
    name: `${item.name} (مع جبن)`,
    englishName: `${item.englishName} (With Cheese)`,
    price: item.cheesePrice ?? item.price,
    cheesePrice: undefined
  };
}
