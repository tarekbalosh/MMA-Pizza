export interface MenuItem {
  id: string;
  name: string;
  englishName: string;
  category: string;
  description: string;
  price: number;
  image: string;
  tag?: string;
  spicy?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export const menuItems: MenuItem[] = [
  {
    id: 'sh-1',
    name: 'شاورما دبل عربي فاخرة',
    englishName: 'Double Arabic Shawarma Platter',
    category: 'shawarma',
    description: 'قطع شاورما الدجاج المتبلة بالثوم والبهارات الشرقية الأصيلة، تقدم مع بطاطا مقرمشة، مخلل، وثومية بركات المدينة السرية.',
    price: 22.00,
    image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80',
    tag: 'الأكثر طلباً'
  },
  {
    id: 'sh-2',
    name: 'ساندويتش شاورما صاج جامبو',
    englishName: 'Jumbo Saj Shawarma Wrap',
    category: 'shawarma',
    description: 'شاورما دجاج مجهزة على خبز الصاج الرقيق المحمص مع الثومية الغنية وقطع المخلل اللذيذة.',
    price: 14.00,
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'md-1',
    name: 'مندي دجاج ملكي غني',
    englishName: 'Royal Chicken Mandi',
    category: 'mandi',
    description: 'دجاج متبل بخلطة بهارات حضرموت الأصيلة، مطهو ببطء في فرن المندي، يقدم فوق أرز بسمتي طويل الحبة مدخن مع صلصة السحاوق الحارة والمكسرات.',
    price: 28.00,
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80',
    tag: 'طبق توقيعنا'
  },
  {
    id: 'md-2',
    name: 'مندي لحم كتف غنم فاخر',
    englishName: 'Royal Lamb Mandi Shoulder',
    category: 'mandi',
    description: 'كتف غنم بلدي يذوب في الفم، مطهو لساعات طويلة على البخار والبهارات الشرقية، يقدم فوق الأرز المدخن مع المكسرات المحمصة الزكية.',
    price: 48.00,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    tag: 'فاخر ومميز'
  },
  {
    id: 'pz-1',
    name: 'بيتزا بركات المدينة الخاصة',
    englishName: 'Berkat Madinah Special Pizza',
    category: 'pizza',
    description: 'عجينة نابولية رقيقة تعلوها شرائح شاورما اللحم المدخنة، فلفل ملون، فطر، جبنة الموزاريلا الفاخرة وصلصة طماطم غنية.',
    price: 26.00,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'pt-1',
    name: 'فطائر جبن عكاوي بالزعتر',
    englishName: 'Akkawi Cheese & Zaatar Pastries',
    category: 'pastries',
    description: 'معجنات ذهبية هشة مخبوزة على الحجر ومحشوة بجبنة العكاوي البلدية الذائبة مع لمسة زيت زيتون وزعتر فلسطيني نقي.',
    price: 14.00,
    image: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'cr-1',
    name: 'وجبة كريسبي الدجاج الذهبي',
    englishName: 'Golden Crispy Chicken Meal',
    category: 'crispy',
    description: 'أصابع صدور الدجاج المقرمشة بتتبيلتنا الحارة الخاصة، تقدم مع البطاطا الحلزونية المقلية وسلطة الكولسلو وصلصة الباربيكيو الحارة.',
    price: 24.00,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80',
    spicy: true
  },
  {
    id: 'bo-1',
    name: 'بطاطا بركات المدينة الحارة بالثوم والكزبرة',
    englishName: 'Berkat Madinah Spicy Cilantro Potatoes',
    category: 'potatoes',
    description: 'مكعبات البطاطا الذهبية المقرمشة، مقلبة بالثوم الطازج، الكزبرة الخضراء، رقائق الفلفل الحار وعصرة ليمون حامض فريش.',
    price: 12.00,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
    spicy: true
  }
];

export const categories = [
  { id: 'all', name: 'الكل' },
  { id: 'shawarma', name: 'الشاورما' },
  { id: 'mandi', name: 'المندي والأرز' },
  { id: 'pizza', name: 'البيتزا' },
  { id: 'pastries', name: 'المعجنات' },
  { id: 'crispy', name: 'الكريسبي' },
  { id: 'potatoes', name: 'البطاطا' }
];
