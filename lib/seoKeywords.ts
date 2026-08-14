/**
 * Keyword sets shared by every route's `metadata` export.
 * BASE_KEYWORDS carries brand + location terms that belong on all pages;
 * each page adds the terms that describe its own content.
 */
export const BASE_KEYWORDS = [
  // Brand
  'مطعم بركات المدينة',
  'بركات المدينة',
  'Berkat Madinah',
  'Berkat Madinah Restaurant',
  // Location
  'مطعم عربي أمبانج جايا',
  'مطعم عربي كوالالمبور',
  'مطعم عربي ماليزيا',
  'مطعم حلال ماليزيا',
  'Arabic restaurant Ampang Jaya',
  'Arabic restaurant Kuala Lumpur',
  'halal restaurant Selangor',
  'restoran Arab Ampang',
];

export const HOME_KEYWORDS = [
  ...BASE_KEYWORDS,
  'أفضل مطعم عربي في أمبانج جايا',
  'أكل عربي أصيل',
  'مطعم شاورما ومندي',
  'حجز طاولة مطعم عربي',
  'توصيل أكل عربي كوالالمبور',
  'authentic Arabic cuisine Malaysia',
  'best shawarma Ampang',
  'Arabic food delivery Kuala Lumpur',
];

export const MENU_KEYWORDS = [
  ...BASE_KEYWORDS,
  'منيو مطعم عربي',
  'أسعار الشاورما في ماليزيا',
  'شاورما عربي',
  'شاورما صاج',
  'مندي دجاج',
  'مندي لحم غنم',
  'حنيذ',
  'بيتزا عربية',
  'فطائر جبن عكاوي وزعتر',
  'دجاج كريسبي',
  'بطاطا حارة بالثوم والكزبرة',
  'Arabic menu Malaysia',
  'chicken mandi',
  'lamb mandi',
  'saj shawarma wrap',
  'akkawi zaatar pastries',
  'crispy chicken meal',
];

export const ABOUT_KEYWORDS = [
  ...BASE_KEYWORDS,
  'قصة مطعم بركات المدينة',
  'مطعم عربي تراثي',
  'الطهي العربي الأصيل',
  'شهادة حلال ماليزيا',
  'بهارات حضرموت والشام',
  'خبز صاج طازج',
  'about Berkat Madinah',
  'halal certified Arabic kitchen',
  'traditional Arabic cooking Malaysia',
];

export const CONTACT_KEYWORDS = [
  ...BASE_KEYWORDS,
  'رقم مطعم بركات المدينة',
  'عنوان مطعم عربي أمبانج جايا',
  'حجز طاولة عبر واتساب',
  'طلب أكل عربي واتساب',
  'ساعات عمل مطعم بركات المدينة',
  'contact Berkat Madinah',
  'Arabic restaurant phone Ampang Jaya',
  'table reservation WhatsApp Malaysia',
];
