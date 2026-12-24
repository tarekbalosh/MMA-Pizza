/**
 * Keyword sets shared by every route's `metadata` export.
 * BASE_KEYWORDS carries brand + location terms that belong on all pages;
 * each page adds the terms that describe its own content.
 */
export const BASE_KEYWORDS = [
  // Brand
  'MMA Pizza',
  'MMA Pizza Ampang Jaya',
  'MMA Pizza Selangor',
  'MMA Pizza Malaysia',
  // Location
  'مطعم بيتزا أمبانج جايا',
  'مطعم عربي أمبانج جايا',
  'مطعم عربي كوالالمبور',
  'مطعم حلال ماليزيا',
  'pizza restaurant Ampang Jaya',
  'Arabic restaurant Ampang Jaya',
  'halal pizza Kuala Lumpur',
  'halal restaurant Selangor'
];

export const HOME_KEYWORDS = [
  ...BASE_KEYWORDS,
  'أفضل بيتزا في أمبانج جايا',
  'مطعم بيتزا وشاورما',
  'توصيل بيتزا وشاورما كوالالمبور',
  'best pizza Ampang Jaya',
  'best shawarma Ampang',
  'nasi arab chicken Malaysia',
  'halal pizza delivery Selangor'
];

export const MENU_KEYWORDS = [
  ...BASE_KEYWORDS,
  'منيو بيتزا ماليزيا',
  'منيو MMA Pizza',
  'بيتزا شاورما دجاج',
  'بيتزا سوبر سوبريم',
  'بيتزا عائلية',
  'بيتزا رقيقة العجين',
  'شاورما كباب دجاج',
  'شاورما لحم بقري',
  'شاورما مشكل',
  'أرز شاورما دجاج',
  'أرز عربي بالدجاج',
  'فاهيتا دجاج',
  'كنافة بالجبن',
  'بيتزا نوتيلا',
  'روتي',
  'MMA Pizza menu',
  'pizza menu Malaysia',
  'thin crust pizza',
  'family pizza',
  'shawarma campur',
  'nasi shawarma chicken',
  'nasi arab chicken',
  'kunafa cheese',
  'nutella pizza',
  'roti Malaysia'
];

export const ABOUT_KEYWORDS = [
  ...BASE_KEYWORDS,
  'قصة MMA Pizza',
  'بيتزا طازجة حلال',
  'شهادة حلال ماليزيا',
  'about MMA Pizza',
  'halal certified pizza and shawarma Malaysia'
];

export const CONTACT_KEYWORDS = [
  ...BASE_KEYWORDS,
  'رقم MMA Pizza',
  'عنوان MMA Pizza أمبانج جايا',
  'طلب بيتزا عبر واتساب',
  'ساعات عمل MMA Pizza',
  'contact MMA Pizza',
  'order pizza WhatsApp Ampang Jaya'
];
