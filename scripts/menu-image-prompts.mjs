/**
 * Prompt table for the 26 menu items. One image per item — no section images,
 * no variant images (the "With Cheese" options reuse their base item's photo).
 *
 * `id` matches MenuItem.id in lib/menuData.ts.
 * `file` is the .webp basename written into public/images/menu/.
 */

/** Appended to every prompt so all 26 look like one photo shoot. */
export const STYLE = [
  'Photorealistic professional food photography for a premium Middle Eastern',
  'shawarma and chicken restaurant menu.',
  'Shot at a consistent 35-degree angle slightly above the food.',
  'Warm cinematic lighting from the upper left, soft shadows.',
  'Shallow depth of field with a subtly blurred, clean, uncluttered dark walnut',
  'wood table background.',
  'Natural realistic food textures, fresh ingredients, realistic portion size,',
  'appetizing but not artificial or over-styled.',
  'Simple matte ceramic or plain stainless serveware, minimal props.',
  'No people, no hands, no text, no lettering, no labels, no logos, no watermarks,',
  'no packaging branding, no menu cards, no price tags.',
  'Centered composition with headroom, 4:3 landscape.'
].join(' ');

export const PROMPTS = [
  // 1) CHICKEN SHAWARMA
  {
    id: 'cs-1',
    file: 'shawarma-sandwich.webp',
    label: 'Shawarma Sandwich / ساندويتش شاورما',
    prompt:
      'A single regular-size chicken shawarma wrap in thin Arabic saj flatbread, tightly rolled and lightly griddle-toasted, cut on the diagonal so the shredded seasoned chicken, pickles and garlic sauce filling shows at the cut end, resting on a small round matte plate.'
  },
  {
    id: 'cs-2',
    file: 'large-sandwich.webp',
    label: 'Large Sandwich / ساندويتش كبير',
    prompt:
      'One extra-large chicken shawarma wrap in thin flatbread, clearly thicker and longer than a standard wrap, generously overfilled with shredded seasoned chicken, pickles, fries and garlic sauce, cut on the diagonal with the abundant filling spilling slightly at the cut end, on a matte plate.'
  },
  {
    id: 'cs-3',
    file: 'sandwich-berkat-madinah.webp',
    label: 'Sandwich Berkat Madinah / ساندويتش صمون',
    prompt:
      'A chicken shawarma sandwich built inside a crusty oval Iraqi samoun bread roll, the split bread packed with shredded seasoned chicken, pickles and garlic sauce, the golden crusty bread clearly visible as the defining feature, on a matte plate.'
  },
  {
    id: 'cs-4',
    file: 'arabi-jumbo.webp',
    label: 'Arabi Jumbo / عربي جمبو',
    prompt:
      'A jumbo family-size Arabic bread chicken shawarma roll, very long and thick, sliced crosswise into several thick sections and arranged in a row on a large oval platter so the packed shredded chicken, pickles and garlic sauce filling is visible in every section, a small bowl of garlic sauce beside it.'
  },
  {
    id: 'cs-5',
    file: 'arabi-berkat-madinah.webp',
    label: 'Arabi Berkat Madinah / عربي صمون',
    prompt:
      'A large Arabic bread chicken shawarma roll, thick and generously filled, sliced crosswise into sections and arranged on an oval platter showing the shredded seasoned chicken, pickles and garlic sauce inside, accompanied by a small bowl of garlic sauce and a few pickles.'
  },
  {
    id: 'cs-6',
    file: 'double-arabi.webp',
    label: 'Double Arabi / عربي دبل',
    prompt:
      'Two thick Arabic bread chicken shawarma rolls side by side on an oval platter, each sliced crosswise into sections revealing a double portion of shredded seasoned chicken, pickles and garlic sauce, with a small bowl of garlic sauce.'
  },
  {
    id: 'cs-7',
    file: 'slices-rice-fries.webp',
    label: 'Slices & Rice/Fries / شرائح مع رز/بطاطا',
    prompt:
      'An open plate of carved chicken shawarma slices piled in the centre, served with a portion of fluffy steamed rice on one side and golden french fries on the other, a small bowl of garlic sauce and a few pickles at the edge.'
  },

  // 2) DOZEN SHAWARMA
  {
    id: 'dz-1',
    file: 'half-dozen.webp',
    label: '1/2 Dozen / ١/٢ درزن',
    prompt:
      'Exactly six identical chicken shawarma wraps in thin flatbread, neatly wrapped and arranged in two tidy rows of three on a rectangular stainless catering tray, uniform in size, ends of the wraps facing the camera.'
  },
  {
    id: 'dz-2',
    file: 'one-dozen.webp',
    label: '1 Dozen / ١ درزن',
    prompt:
      'Exactly twelve identical chicken shawarma wraps in thin flatbread, neatly wrapped and arranged in three tidy rows of four filling a large rectangular stainless catering tray, uniform in size, clearly a large party order.'
  },

  // 3) OTHER DISHES
  {
    id: 'od-1',
    file: 'arabi.webp',
    label: 'Arabi / عربي',
    prompt:
      'A single standard-size Arabic bread chicken shawarma roll, sliced crosswise into two or three sections and arranged on a round matte plate showing the shredded seasoned chicken and garlic sauce filling, with a few pickles alongside.'
  },
  {
    id: 'od-2',
    file: 'slices-250g.webp',
    label: 'Slices 250 G / شرائح ٢٥٠ غرام',
    prompt:
      'A small 250 gram portion of freshly carved chicken shawarma slices, a modest single-serving mound of glistening seasoned meat piled in the centre of a small round matte plate, nothing else on the plate.'
  },
  {
    id: 'od-3',
    file: 'slices-500g.webp',
    label: 'Slices 500 G / شرائح ٥٠٠ غرام',
    prompt:
      'A 500 gram portion of freshly carved chicken shawarma slices, a noticeably larger two-serving mound of glistening seasoned meat piled on a medium round matte plate, clearly double the size of a small portion, nothing else on the plate.'
  },
  {
    id: 'od-4',
    file: 'slices-1kg.webp',
    label: 'Slices 1 KG / شرائح ١ كغ',
    prompt:
      'A full one kilogram bulk portion of freshly carved chicken shawarma slices, a very large generous heap of glistening seasoned meat filling a wide oval platter, clearly a family-size quantity, nothing else on the platter.'
  },

  // 4) ROASTED CHICKEN
  {
    id: 'rc-1',
    file: 'quarter-chicken-fries-rice.webp',
    label: '1/4 Chicken with Fries/Rice / ١/٤ دجاج مع بطاطا/رز',
    prompt:
      'A quarter of a golden rotisserie roasted chicken, one leg and thigh piece with crisp burnished skin, plated with a portion of golden french fries and a portion of fluffy steamed rice, a small bowl of garlic sauce at the edge.'
  },
  {
    id: 'rc-2',
    file: 'half-chicken-fries-rice.webp',
    label: '1/2 Chicken with Fries/Rice / ١/٢ دجاج مع بطاطا/رز',
    prompt:
      'Half a golden rotisserie roasted chicken with crisp burnished skin, cut lengthwise, plated with a generous portion of golden french fries and a portion of fluffy steamed rice, a small bowl of garlic sauce at the edge.'
  },
  {
    id: 'rc-3',
    file: 'whole-chicken-fries-rice.webp',
    label: '1 Chicken with Fries/Rice / ١ دجاج مع بطاطا/رز',
    prompt:
      'A whole golden rotisserie roasted chicken with crisp burnished skin on a large oval platter, served with a large portion of golden french fries and a large portion of fluffy steamed rice, a small bowl of garlic sauce at the edge, clearly a family-size meal.'
  },
  {
    id: 'rc-4',
    file: 'half-roasted.webp',
    label: 'Half Roasted / نصف مشوي سادة',
    prompt:
      'Half a plain golden rotisserie roasted chicken with crisp burnished skin, cut lengthwise and served on its own on a round matte plate with no side dishes, no rice and no fries, just the roasted chicken.'
  },
  {
    id: 'rc-5',
    file: 'whole-roasted.webp',
    label: 'Whole Roasted / مشوي كامل سادة',
    prompt:
      'A whole plain golden rotisserie roasted chicken with crisp burnished skin, trussed and served on its own on an oval matte platter with no side dishes, no rice and no fries, just the roasted chicken.'
  },

  // 5) FRIED CHICKEN
  {
    id: 'fc-1',
    file: 'fried-half-chicken-fries.webp',
    label: '1/2 Chicken with Fries / ١/٢ دجاج مع بطاطا',
    prompt:
      'Four pieces of deeply golden craggy broasted fried chicken, a half chicken portion of drumstick, thigh, wing and breast with thick crunchy pressure-fried coating, plated with a generous portion of golden french fries and a small bowl of dipping sauce.'
  },
  {
    id: 'fc-2',
    file: 'fried-whole-chicken-fries.webp',
    label: '1 Chicken with Fries / ١ دجاج مع بطاطا',
    prompt:
      'Eight pieces of deeply golden craggy broasted fried chicken, a full chicken portion with thick crunchy pressure-fried coating, heaped on a large oval platter with a large portion of golden french fries and a small bowl of dipping sauce, clearly a family-size meal.'
  },

  // 6) CRISPY CHICKEN
  {
    id: 'cc-1',
    file: 'crispy-sandwich.webp',
    label: 'Crispy Sandwich / ساندويتش كرسبي',
    prompt:
      'A single crispy fried chicken fillet sandwich in a soft plain sesame-free bun, the thick craggy golden breaded fillet clearly overhanging the bun with lettuce and creamy sauce, served on its own on a small matte plate with no side dishes.'
  },
  {
    id: 'cc-2',
    file: 'crispy-sandwich-meal.webp',
    label: 'Crispy Sandwich Meal / كرسبي ساندويتش وجبة',
    prompt:
      'A crispy fried chicken fillet sandwich in a soft plain bun served as a combo meal, plated with a portion of golden french fries and a completely plain unbranded white paper drink cup with no printing or lettering on it.'
  },
  {
    id: 'cc-3',
    file: 'crispy-meal.webp',
    label: 'Crispy Meal / وجبة كرسبي',
    prompt:
      'A large crispy chicken platter meal: several thick craggy golden breaded crispy chicken fillet strips, a generous portion of golden french fries, a small bowl of coleslaw and a small bowl of dipping sauce arranged on a wide matte plate, no sandwich bun.'
  },
  {
    id: 'cc-4',
    file: 'french-fries-sandwich.webp',
    label: 'French Fries Sandwich / ساندويتش بطاطا',
    prompt:
      'A french fries sandwich: hot golden french fries packed inside a soft bread roll with a drizzle of creamy sauce and a little shredded lettuce, cut in half so the fries filling is clearly visible, on a small matte plate.'
  },

  // 7) ADD-ONS
  {
    id: 'ad-1',
    file: 'rice.webp',
    label: 'Rice / رز',
    prompt:
      'A single side portion of plain fluffy steamed long grain white rice, neatly mounded in a small round matte bowl, individual grains visible and lightly steaming, nothing else in the frame.'
  },
  {
    id: 'ad-2',
    file: 'cheese.webp',
    label: 'Cheese / جبن',
    prompt:
      'A single side portion of melted shredded white mozzarella cheese in a small round matte bowl, glossy and softly melting with a gentle cheese pull, nothing else in the frame.'
  }
];
