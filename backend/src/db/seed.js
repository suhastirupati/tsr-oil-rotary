import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/crypto.js';
import { closeDb, initDb, query } from './index.js';
import { runMigrations } from './migrate.js';

const __filename = fileURLToPath(import.meta.url);

const CATEGORIES = [
  {
    name: 'Wood-Pressed Oils',
    slug: 'wood-pressed-oils',
    description: 'Slow-extracted below 45°C in traditional Vagai wood rotaries to lock in natural aroma, MUFA, and living nutrients.',
    image_url: '/images/oil-groundnut.svg',
    display_order: 1,
  },
  {
    name: 'Traditional Oils',
    slug: 'traditional-oils',
    description: 'Single-origin heritage oils crafted for wellness rituals, baby massage, deep nourishment, and everyday cooking.',
    image_url: '/images/oil-castor.svg',
    display_order: 2,
  },
  {
    name: 'Artisan Pickles',
    slug: 'artisan-pickles',
    description: 'Small-batch, sun-cured heirloom pickles preserved exclusively in our own wood-pressed sesame oil — zero vinegar, zero chemicals.',
    image_url: '/images/pickle-mango.svg',
    display_order: 3,
  },
  {
    name: 'Kitchen Combos',
    slug: 'kitchen-combos',
    description: 'Thoughtfully paired pantry boxes and tasting trios designed for gifting or elevating your everyday kitchen.',
    image_url: '/images/combo-pantry.svg',
    display_order: 4,
  },
];

const PRODUCTS = [
  {
    categorySlug: 'wood-pressed-oils',
    name: 'Wood-Pressed Groundnut Oil',
    slug: 'wood-pressed-groundnut-oil',
    subtitle: 'Sun-dried Salem peanuts · Cold wood rotary',
    description: 'Our signature everyday cooking oil. Crafted from single-origin, sun-dried G2 groundnuts slow-pressed in a traditional Vagai wooden chekku at room temperature. Naturally nutty, rich in heart-friendly MUFA, and unrefined down to the very last golden drop.',
    origin: 'Salem & Erode, Tamil Nadu',
    extraction_method: 'Vagai Wood Rotary (Cold-Pressed, <45°C)',
    shelf_life: '9 months from pressing',
    ingredients: '100% Unrefined Wood-Pressed Groundnut Oil',
    badge: 'Bestseller',
    tags: ['cooking', 'daily-essential', 'unrefined', 'vegan', 'heart-healthy'],
    benefits: [
      'High smoke point (225°C) — ideal for sautéing, tadka & deep frying',
      'Rich in natural Vitamin E, Resveratrol & heart-healthy oleic acid',
      'Zero hexane, zero bleaching, zero artificial aroma or preservatives',
      'Bottled fresh within 48 hours of slow wooden extraction',
    ],
    nutrition_facts: { Energy: '884 kcal', 'Total Fat': '100 g', MUFA: '46 g', PUFA: '32 g', 'Vitamin E': '15.6 mg', 'Trans Fat': '0 g' },
    image_url: '/images/oil-groundnut.svg',
    is_featured: true,
    is_bestseller: true,
    variants: [
      { label: '500 ml', sku: 'TSR-GNO-500', price: 245, compare_at_price: 280, stock_qty: 64, weight_grams: 520, is_default: false },
      { label: '1 L', sku: 'TSR-GNO-1000', price: 465, compare_at_price: 520, stock_qty: 88, weight_grams: 1020, is_default: true },
      { label: '5 L Tin', sku: 'TSR-GNO-5000', price: 2190, compare_at_price: 2490, stock_qty: 18, weight_grams: 4850, is_default: false },
    ],
  },
  {
    categorySlug: 'wood-pressed-oils',
    name: 'Wood-Pressed Sesame Oil',
    slug: 'wood-pressed-sesame-oil',
    subtitle: 'Heirloom black & brown sesame · Palm jaggery aged',
    description: 'Deep, aromatic gingelly oil pressed slowly with a touch of organic palm jaggery — just the way South Indian grandmothers insisted. Adds unmistakable warmth to dosas, idli podi, pickles, and comforting curries.',
    origin: 'Karur & Virudhunagar, Tamil Nadu',
    extraction_method: 'Wood Rotary with Palm Jaggery',
    shelf_life: '12 months from pressing',
    ingredients: '99.5% Wood-Pressed Sesame Seeds, 0.5% Organic Palm Jaggery',
    badge: 'Heritage',
    tags: ['cooking', 'pickling', 'unrefined', 'ayurvedic', 'vegan'],
    benefits: [
      'Naturally rich in sesamol & sesamin antioxidants',
      'Traditional palm jaggery balance softens raw bitterness',
      'Ideal for pickles, dosa finishing, oil pulling & abhyanga massage',
      'Naturally stable shelf life with zero synthetic additives',
    ],
    nutrition_facts: { Energy: '884 kcal', 'Total Fat': '100 g', MUFA: '40 g', PUFA: '42 g', Calcium: '8 mg', 'Trans Fat': '0 g' },
    image_url: '/images/oil-sesame.svg',
    is_featured: true,
    is_bestseller: true,
    variants: [
      { label: '500 ml', sku: 'TSR-SES-500', price: 295, compare_at_price: 340, stock_qty: 42, weight_grams: 520, is_default: false },
      { label: '1 L', sku: 'TSR-SES-1000', price: 560, compare_at_price: 625, stock_qty: 56, weight_grams: 1020, is_default: true },
      { label: '2 L', sku: 'TSR-SES-2000', price: 1085, compare_at_price: 1220, stock_qty: 10, weight_grams: 2040, is_default: false },
    ],
  },
  {
    categorySlug: 'wood-pressed-oils',
    name: 'Virgin Wood-Pressed Coconut Oil',
    slug: 'virgin-wood-pressed-coconut-oil',
    subtitle: 'Sun-dried Pollachi copra · Crystal pure',
    description: 'Fragrant, snow-clear coconut oil cold-pressed from sulphur-free Pollachi coconuts harvested at peak sweetness. Equally at home drizzled over warm appams, blended into smoothies, or used as an everyday skin and hair ritual.',
    origin: 'Pollachi, Tamil Nadu',
    extraction_method: 'Low-RPM Wooden Rotary',
    shelf_life: '12 months from pressing',
    ingredients: '100% Sulphur-Free Sun-Dried Coconut Copra Oil',
    badge: 'Pure',
    tags: ['cooking', 'skin-hair', 'keto', 'unrefined', 'vegan'],
    benefits: [
      'Packed with natural lauric acid & medium-chain triglycerides (MCTs)',
      'Zero sulphur drying — naturally sweet coastal aroma',
      'Multipurpose: kitchen, hair oiling, oil pulling & baby care',
      'Solidifies naturally below 24°C — proof of true purity',
    ],
    nutrition_facts: { Energy: '862 kcal', 'Total Fat': '99.8 g', 'Lauric Acid': '48 g', MUFA: '6 g', 'Cholesterol': '0 mg', 'Trans Fat': '0 g' },
    image_url: '/images/oil-coconut.svg',
    is_featured: true,
    is_bestseller: true,
    variants: [
      { label: '250 ml', sku: 'TSR-COC-250', price: 185, compare_at_price: 210, stock_qty: 55, weight_grams: 280, is_default: false },
      { label: '500 ml', sku: 'TSR-COC-500', price: 325, compare_at_price: 365, stock_qty: 71, weight_grams: 530, is_default: true },
      { label: '1 L', sku: 'TSR-COC-1000', price: 615, compare_at_price: 695, stock_qty: 39, weight_grams: 1020, is_default: false },
    ],
  },
  {
    categorySlug: 'wood-pressed-oils',
    name: 'Kachi Ghani Yellow Mustard Oil',
    slug: 'kachi-ghani-mustard-oil',
    subtitle: 'Bold pungency · Single-origin Rajasthan seeds',
    description: 'Vibrant butter-yellow mustard oil with that unmistakable clean, peppery zing that wakes up roasted veggies, tadka dal, and winter pickles. Cold-pressed slowly so the natural allyl isothiocyanate aroma stays bright and intact.',
    origin: 'Alwar, Rajasthan',
    extraction_method: 'Kachi Ghani Wood Press',
    shelf_life: '12 months from pressing',
    ingredients: '100% Unrefined Cold-Pressed Yellow & Black Mustard Seeds',
    badge: 'New Batch',
    tags: ['cooking', 'pickling', 'unrefined', 'vegan'],
    benefits: [
      'Balanced Omega-3 to Omega-6 essential fatty acid profile',
      'Sharp, clean aroma — zero synthetic mustard essence added',
      'Elevates roasting, stir-fries, North Indian gravies & winter pickles',
      'Naturally antimicrobial and rich in antioxidants',
    ],
    nutrition_facts: { Energy: '884 kcal', 'Total Fat': '100 g', MUFA: '59 g', 'Omega-3': '5.9 g', 'Vitamin E': '12 mg', 'Trans Fat': '0 g' },
    image_url: '/images/oil-mustard.svg',
    is_featured: true,
    is_bestseller: false,
    variants: [
      { label: '500 ml', sku: 'TSR-MUS-500', price: 225, compare_at_price: 260, stock_qty: 48, weight_grams: 520, is_default: false },
      { label: '1 L', sku: 'TSR-MUS-1000', price: 420, compare_at_price: 480, stock_qty: 60, weight_grams: 1020, is_default: true },
    ],
  },
  {
    categorySlug: 'wood-pressed-oils',
    name: 'Cold-Pressed Sunflower Oil',
    slug: 'cold-pressed-sunflower-oil',
    subtitle: 'Light, neutral & golden · Everyday kitchen hero',
    description: 'For recipes where you want lightness without compromising purity. Unrefined, lightly nutty, and naturally straw-gold, our sunflower oil gives you a clean everyday oil completely free from commercial chemical refining.',
    origin: 'Dharmapuri, Tamil Nadu',
    extraction_method: 'Cold Wood Press',
    shelf_life: '9 months from pressing',
    ingredients: '100% Unrefined Sunflower Seed Oil',
    badge: 'Light',
    tags: ['cooking', 'daily-essential', 'unrefined', 'vegan'],
    benefits: [
      'Feather-light mouthfeel ideal for baking, dressings & everyday frying',
      'High natural Vitamin E content for skin & immune support',
      'Never bleached, deodorized, or solvent-extracted',
      'Clean subtle finish that lets spices shine',
    ],
    nutrition_facts: { Energy: '884 kcal', 'Total Fat': '100 g', MUFA: '20 g', PUFA: '66 g', 'Vitamin E': '41 mg', 'Trans Fat': '0 g' },
    image_url: '/images/oil-sunflower.svg',
    is_featured: false,
    is_bestseller: false,
    variants: [
      { label: '500 ml', sku: 'TSR-SUN-500', price: 215, compare_at_price: 245, stock_qty: 34, weight_grams: 520, is_default: false },
      { label: '1 L', sku: 'TSR-SUN-1000', price: 395, compare_at_price: 450, stock_qty: 44, weight_grams: 1020, is_default: true },
    ],
  },
  {
    categorySlug: 'traditional-oils',
    name: 'Heritage Cold-Pressed Castor Oil',
    slug: 'heritage-cold-pressed-castor-oil',
    subtitle: 'Hexane-free · Rich viscous wellness ritual',
    description: 'Thick, pale-amber heirloom castor oil extracted strictly without heat or solvents. A staple in South Indian homes for glossy hair rituals, scalp cooling, eyebrow care, and soothing joint massage.',
    origin: 'Kutch & Namakkal Farms',
    extraction_method: 'Single Cold Press (Unheated)',
    shelf_life: '18 months from pressing',
    ingredients: '100% Pure Hexane-Free Cold-Pressed Castor Seed Oil',
    badge: 'Wellness',
    tags: ['skin-hair', 'ayurvedic', 'unrefined', 'vegan'],
    benefits: [
      'Over 88% natural ricinoleic acid for deep scalp & skin conditioning',
      'Zero hexane, mineral oil, or synthetic fragrance',
      'Cold-filtered slowly through organic muslin cloth',
      'Ideal for hair masks, brows, lashes & dry heels',
    ],
    nutrition_facts: { 'Ricinoleic Acid': '89%', 'Oleic Acid': '3.5%', 'Linoleic Acid': '4.2%', Purity: '100% Cold-Pressed' },
    image_url: '/images/oil-castor.svg',
    is_featured: true,
    is_bestseller: false,
    variants: [
      { label: '200 ml', sku: 'TSR-CAS-200', price: 195, compare_at_price: 230, stock_qty: 52, weight_grams: 260, is_default: true },
      { label: '500 ml', sku: 'TSR-CAS-500', price: 390, compare_at_price: 450, stock_qty: 28, weight_grams: 560, is_default: false },
    ],
  },
  {
    categorySlug: 'traditional-oils',
    name: 'Cold-Pressed Sweet Almond Oil',
    slug: 'cold-pressed-sweet-almond-oil',
    subtitle: 'Small-batch Mamra & California almonds',
    description: 'Silky, golden-ivory sweet almond oil pressed in micro-batches so every delicate drop retains its subtle marzipan aroma. Loved equally as a nightly facial oil, baby massage oil, and warm-milk drizzle.',
    origin: 'Small-Batch Pressed, India',
    extraction_method: 'Micro-Batch Cold Press',
    shelf_life: '12 months from pressing',
    ingredients: '100% Pure Cold-Pressed Sweet Almonds',
    badge: 'Small Batch',
    tags: ['skin-hair', 'ayurvedic', 'giftable', 'vegan'],
    benefits: [
      'Gentle, fast-absorbing hydration for sensitive & baby skin',
      'Rich in Vitamin E, biotin & soothing oleic fatty acids',
      'Culinary-grade & cosmetic-grade purity in one bottle',
      'Pressed fresh weekly in dark-protective amber glass',
    ],
    nutrition_facts: { Energy: '884 kcal', MUFA: '70 g', PUFA: '17 g', 'Vitamin E': '39 mg', Purity: '100%' },
    image_url: '/images/oil-almond.svg',
    is_featured: false,
    is_bestseller: true,
    variants: [
      { label: '100 ml', sku: 'TSR-ALM-100', price: 340, compare_at_price: 390, stock_qty: 31, weight_grams: 180, is_default: true },
      { label: '250 ml', sku: 'TSR-ALM-250', price: 760, compare_at_price: 880, stock_qty: 19, weight_grams: 340, is_default: false },
    ],
  },
  {
    categorySlug: 'traditional-oils',
    name: 'Pure Deepam & Sacred Sesame Oil',
    slug: 'pure-deepam-sacred-oil',
    subtitle: 'Balanced blend for long, steady, soot-free lamps',
    description: 'A traditional temple-grade blend of cold-pressed sesame, mahua, neem, castor, and coconut oils crafted to burn bright, calm, and clean during daily prayers and festive evenings.',
    origin: 'Tamil Nadu Temple Craft',
    extraction_method: 'Traditional Cold Blend',
    shelf_life: '18 months',
    ingredients: 'Cold-Pressed Sesame, Castor, Mahua, Neem & Coconut Oils',
    badge: 'Traditional',
    tags: ['ayurvedic', 'giftable', 'daily-essential'],
    benefits: [
      'Steady, long-lasting golden flame with minimal soot',
      'Natural herbal aroma with zero paraffin or mineral oil',
      'Crafted from pure botanical oils in traditional proportions',
      'For spiritual lamp lighting (not for culinary consumption)',
    ],
    nutrition_facts: { Type: 'Lamp Oil Blend', 'Mineral Oil': '0%', Paraffin: '0%', Botanicals: '5 Pure Oils' },
    image_url: '/images/oil-deepam.svg',
    is_featured: false,
    is_bestseller: false,
    variants: [
      { label: '500 ml', sku: 'TSR-DPM-500', price: 210, compare_at_price: 250, stock_qty: 40, weight_grams: 530, is_default: true },
      { label: '1 L', sku: 'TSR-DPM-1000', price: 385, compare_at_price: 440, stock_qty: 24, weight_grams: 1020, is_default: false },
    ],
  },
  {
    categorySlug: 'artisan-pickles',
    name: 'Avakaya Raw Mango Pickle',
    slug: 'avakaya-raw-mango-pickle',
    subtitle: 'Sun-cured · Preserved in TSR sesame oil',
    description: 'Crisp orchard-picked raw mangoes tossed in freshly stone-ground mustard, fiery Guntur red chili, fenugreek, rock salt, and drenched in our own wood-pressed sesame oil. Tangy, smoky, and dangerously addictive with hot rice & ghee.',
    origin: 'Handmade in Small Batches',
    extraction_method: 'Sun-Cured in Ceramic Jars (21 Days)',
    shelf_life: '12 months',
    ingredients: 'Raw Mango, TSR Wood-Pressed Sesame Oil, Guntur Chili, Mustard Powder, Fenugreek, Rock Salt',
    badge: 'Fan Fave',
    tags: ['pickle', 'spicy', 'small-batch', 'vegan'],
    benefits: [
      'Preserved naturally in wood-pressed sesame oil — zero vinegar',
      'No artificial colors, sodium benzoate, or palm oil',
      'Crisp, hand-cut mango pieces cured in glazed ceramic barnis',
      'Bold restaurant-nostalgic heat balanced by nutty sesame oil',
    ],
    nutrition_facts: { Energy: '248 kcal / 100g', 'Total Fat': '18 g', Carbs: '19 g', Protein: '3 g', Preservatives: '0%' },
    image_url: '/images/pickle-mango.svg',
    is_featured: true,
    is_bestseller: true,
    variants: [
      { label: '250 g Jar', sku: 'TSR-PKM-250', price: 210, compare_at_price: 245, stock_qty: 45, weight_grams: 460, is_default: true },
      { label: '500 g Jar', sku: 'TSR-PKM-500', price: 390, compare_at_price: 450, stock_qty: 32, weight_grams: 780, is_default: false },
    ],
  },
  {
    categorySlug: 'artisan-pickles',
    name: 'Roasted Garlic Sesame Pickle',
    slug: 'roasted-garlic-sesame-pickle',
    subtitle: 'Whole country garlic · Slow-simmered spice oil',
    description: 'Peeled small-pod hill garlic slowly softened in warm wood-pressed gingelly oil with tamarind pulp, toasted cumin, and cracked red chili. Deeply savory, slightly sweet, and unforgettable on curd rice, parathas, or toast.',
    origin: 'Handmade in Small Batches',
    extraction_method: 'Slow-Simmered Small Batch',
    shelf_life: '12 months',
    ingredients: 'Country Garlic, TSR Wood-Pressed Sesame Oil, Tamarind, Red Chili, Mustard, Curry Leaves, Sea Salt',
    badge: 'Small Batch',
    tags: ['pickle', 'spicy', 'small-batch', 'vegan'],
    benefits: [
      'Whole tender garlic cloves bursting with rich umami depth',
      'Made exclusively with TSR cold-pressed sesame oil',
      'Naturally gut-friendly traditional spices & fenugreek',
      'Pairs effortlessly with rice, dosa, eggs, and sourdough',
    ],
    nutrition_facts: { Energy: '275 kcal / 100g', 'Total Fat': '20 g', Carbs: '21 g', Protein: '4 g', Preservatives: '0%' },
    image_url: '/images/pickle-garlic.svg',
    is_featured: true,
    is_bestseller: false,
    variants: [
      { label: '250 g Jar', sku: 'TSR-PKG-250', price: 235, compare_at_price: 270, stock_qty: 38, weight_grams: 460, is_default: true },
      { label: '500 g Jar', sku: 'TSR-PKG-500', price: 435, compare_at_price: 495, stock_qty: 9, weight_grams: 780, is_default: false },
    ],
  },
  {
    categorySlug: 'artisan-pickles',
    name: 'Sun-Cured Tangy Lemon Pickle',
    slug: 'sun-cured-tangy-lemon-pickle',
    subtitle: 'Thin-skin heirloom limes · Bright & aromatic',
    description: 'Sun-ripened yellow limes aged slowly in glass until impossibly soft and zesty, finished with tempered curry leaves, golden turmeric, roasted asafoetida, and warm gingelly oil.',
    origin: 'Handmade in Small Batches',
    extraction_method: 'Sun-Aged in Glass (30 Days)',
    shelf_life: '12 months',
    ingredients: 'Fresh Yellow Lemons, Rock Salt, Turmeric, Red Chili, Asafoetida, Mustard, TSR Sesame Oil',
    badge: 'Classic',
    tags: ['pickle', 'tangy', 'small-batch', 'vegan'],
    benefits: [
      'Sun-matured naturally — melts effortlessly in every bite',
      'Zero refined sugar, zero artificial citric acid',
      'Bright, balanced zest suitable for all spice tolerances',
      'Rich traditional probiotic spice heritage',
    ],
    nutrition_facts: { Energy: '185 kcal / 100g', 'Total Fat': '11 g', Carbs: '20 g', 'Vitamin C': '18 mg', Preservatives: '0%' },
    image_url: '/images/pickle-lemon.svg',
    is_featured: false,
    is_bestseller: false,
    variants: [
      { label: '250 g Jar', sku: 'TSR-PKL-250', price: 195, compare_at_price: 225, stock_qty: 49, weight_grams: 460, is_default: true },
      { label: '500 g Jar', sku: 'TSR-PKL-500', price: 360, compare_at_price: 420, stock_qty: 27, weight_grams: 780, is_default: false },
    ],
  },
  {
    categorySlug: 'kitchen-combos',
    name: 'The Pure Pantry Starter Trio',
    slug: 'pure-pantry-starter-trio',
    subtitle: 'Groundnut + Sesame + Coconut (500 ml × 3)',
    description: 'Everything you need to switch your kitchen away from industrial refined oils in one gorgeous forest-green gift box. Includes three 500 ml wood-pressed essentials plus our pocket cooking & storage guide.',
    origin: 'TSR Oil Rotary Mill',
    extraction_method: 'Wood Rotary Cold-Pressed Trio',
    shelf_life: '9–12 months',
    ingredients: '500 ml Groundnut Oil + 500 ml Sesame Oil + 500 ml Virgin Coconut Oil',
    badge: 'Save 15%',
    tags: ['giftable', 'daily-essential', 'cooking', 'vegan'],
    benefits: [
      'Covers every Indian cooking style: frying, tadka, baking & finishing',
      'Saves ₹135 compared to buying bottles individually',
      'Arrives in zero-plastic recyclable kraft gift packaging',
      'Includes a complimentary Brass Pour Spout card & purity guide',
    ],
    nutrition_facts: { Contents: '3 × 500 ml Bottles', Packaging: 'Plastic-Free Gift Box', Batch: 'Fresh Pressed' },
    image_url: '/images/combo-pantry.svg',
    is_featured: true,
    is_bestseller: true,
    variants: [
      { label: '3 × 500 ml Box', sku: 'TSR-CMB-TRIO', price: 799, compare_at_price: 935, stock_qty: 26, weight_grams: 1800, is_default: true },
      { label: '3 × 1 L Family Box', sku: 'TSR-CMB-FAM', price: 1499, compare_at_price: 1740, stock_qty: 11, weight_grams: 3400, is_default: false },
    ],
  },
];

const REVIEWS = [
  { productSlug: 'wood-pressed-groundnut-oil', author: 'Ananya Krishnan', rating: 5, title: 'Smells just like my grandmother’s kitchen!', body: 'The moment I opened the cap I could smell real roasted peanuts. Pooris come out so light and clean with zero heavy aftertaste. Switched our entire home to TSR.', featured: true },
  { productSlug: 'wood-pressed-sesame-oil', author: 'Karthik Reddy', rating: 5, title: 'Finally genuine gingelly oil with palm jaggery', body: 'You can immediately taste the difference compared to supermarket bottles. Makes our idli podi and weekend dosas unreal. Arrived packed securely with zero leaks.', featured: true },
  { productSlug: 'avakaya-raw-mango-pickle', author: 'Meera Nair', rating: 5, title: 'Obsessed with this Avakaya', body: 'Crisp raw mango, real sesame oil floating on top, and zero weird vinegary burn. Finished half the jar with curd rice in a week!', featured: true },
  { productSlug: 'virgin-wood-pressed-coconut-oil', author: 'Divya Menon', rating: 5, title: 'Skincare & kitchen in one bottle', body: 'Crystal clear and naturally sweet. I keep one bottle in the bathroom for hair oiling and one right beside my stove. Love the minimal glass packaging too.', featured: true },
  { productSlug: 'pure-pantry-starter-trio', author: 'Rohan Sharma', rating: 5, title: 'Best housewarming gift we bought', body: 'Gifted the Starter Trio to my sister and immediately ordered another box for myself. Tastes clean, feels premium, and shipped super fast.', featured: true },
  { productSlug: 'roasted-garlic-sesame-pickle', author: 'Priya Subramanian', rating: 5, title: 'Addictive on literally everything', body: 'The garlic cloves are buttery soft and smoky. My roommates started putting this on sourdough toast and scrambled eggs!', featured: true },
];

const COUPONS = [
  { code: 'PURE10', description: '10% off your first TSR Oil Rotary order', discount_type: 'percent', discount_value: 10, min_order_amount: 499, max_discount_amount: 250, usage_limit: 500 },
  { code: 'PANTRY150', description: 'Flat ₹150 off orders above ₹1,299', discount_type: 'fixed', discount_value: 150, min_order_amount: 1299, max_discount_amount: 150, usage_limit: 250 },
  { code: 'ROTARY15', description: '15% festive savings on combos & pickles', discount_type: 'percent', discount_value: 15, min_order_amount: 799, max_discount_amount: 350, usage_limit: 100 },
];

export async function runSeed() {
  await initDb();
  await runMigrations();

  // 1. Seed Admin User & Demo Customer
  const adminHash = await hashPassword(env.adminPassword);
  await query(
    `INSERT INTO users (email, password_hash, full_name, phone, role)
     VALUES ($1, $2, $3, '+91 98400 00108', 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [env.adminEmail.toLowerCase(), adminHash, env.adminName]
  );

  let demoCustomerId = null;
  if (!env.isProd) {
    const demoCustHash = await hashPassword('Welcome@TSR2026');
    const { rows: custRows } = await query(
      `INSERT INTO users (email, password_hash, full_name, phone, role)
       VALUES ('ananya@example.com', $1, 'Ananya Krishnan', '+91 98401 44512', 'customer')
       ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
       RETURNING id`,
      [demoCustHash]
    );
    demoCustomerId = custRows[0]?.id;
  }

  // 2. Seed Categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const { rows } = await query(
      `INSERT INTO categories (name, slug, description, image_url, display_order)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         image_url = EXCLUDED.image_url,
         display_order = EXCLUDED.display_order
       RETURNING id`,
      [cat.name, cat.slug, cat.description, cat.image_url, cat.display_order]
    );
    categoryMap.set(cat.slug, rows[0].id);
  }

  // 3. Seed Products & Variants
  const productMap = new Map();
  const variantBySku = new Map();
  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug) || null;
    const { rows } = await query(
      `INSERT INTO products (
         category_id, name, slug, subtitle, description, origin, extraction_method, shelf_life,
         ingredients, badge, tags, benefits, nutrition_facts, image_url, is_featured, is_bestseller, is_active
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,TRUE)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         image_url = EXCLUDED.image_url,
         badge = EXCLUDED.badge,
         is_featured = EXCLUDED.is_featured,
         is_bestseller = EXCLUDED.is_bestseller
       RETURNING id`,
      [
        categoryId, p.name, p.slug, p.subtitle, p.description, p.origin, p.extraction_method, p.shelf_life,
        p.ingredients, p.badge, p.tags, p.benefits, JSON.stringify(p.nutrition_facts), p.image_url, p.is_featured, p.is_bestseller,
      ]
    );
    const productId = rows[0].id;
    productMap.set(p.slug, productId);

    for (const v of p.variants) {
      const { rows: vr } = await query(
        `INSERT INTO product_variants (product_id, label, sku, price, compare_at_price, stock_qty, weight_grams, is_default)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (sku) DO UPDATE SET
           price = EXCLUDED.price,
           compare_at_price = EXCLUDED.compare_at_price
         RETURNING id, price, label`,
        [productId, v.label, v.sku, v.price, v.compare_at_price, v.stock_qty, v.weight_grams, v.is_default]
      );
      variantBySku.set(v.sku, { ...vr[0], productId, productName: p.name, imageUrl: p.image_url });
    }
  }

  // 4. Seed Reviews (only when table is empty to remain idempotent)
  const { rows: existingReviews } = await query('SELECT COUNT(*)::int AS c FROM reviews');
  if (existingReviews[0].c === 0) {
    for (const r of REVIEWS) {
      const pid = productMap.get(r.productSlug);
      if (!pid) continue;
      await query(
        `INSERT INTO reviews (product_id, author_name, rating, title, body, is_verified_purchase, is_approved, is_featured)
         VALUES ($1,$2,$3,$4,$5,TRUE,TRUE,$6)`,
        [pid, r.author, r.rating, r.title, r.body, r.featured]
      );
    }
    await query(`
      UPDATE products p SET
        rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = TRUE), 0),
        rating_count = (SELECT COUNT(*)::int FROM reviews r WHERE r.product_id = p.id AND r.is_approved = TRUE)
    `);
  }

  // 5. Seed Coupons
  for (const c of COUPONS) {
    await query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)
       ON CONFLICT (code) DO NOTHING`,
      [c.code, c.description, c.discount_type, c.discount_value, c.min_order_amount, c.max_discount_amount, c.usage_limit]
    );
  }

  // 6. Seed Default Address & Sample Orders for local dev Analytics (skipped in production)
  const { rows: existingOrders } = await query('SELECT COUNT(*)::int AS c FROM orders');
  if (!env.isProd && existingOrders[0].c === 0 && demoCustomerId) {
    await query(
      `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default)
       VALUES ($1,'Home','Ananya Krishnan','+91 98401 44512','14B Banyan Grove, Indiranagar','Near 12th Main','Bengaluru','Karnataka','560038','India',TRUE)`,
      [demoCustomerId]
    );

    const sampleOrders = [
      { number: 'TSR-DEMO-1001', daysAgo: 9, status: 'delivered', method: 'upi', pStatus: 'paid', skus: [{ sku: 'TSR-GNO-1000', qty: 2 }, { sku: 'TSR-PKM-250', qty: 1 }], name: 'Ananya Krishnan', city: 'Bengaluru', state: 'Karnataka' },
      { number: 'TSR-DEMO-1002', daysAgo: 6, status: 'delivered', method: 'card_demo', pStatus: 'paid', skus: [{ sku: 'TSR-CMB-TRIO', qty: 1 }, { sku: 'TSR-SES-1000', qty: 1 }], name: 'Karthik Reddy', city: 'Hyderabad', state: 'Telangana' },
      { number: 'TSR-DEMO-1003', daysAgo: 4, status: 'shipped', method: 'upi', pStatus: 'paid', skus: [{ sku: 'TSR-COC-500', qty: 2 }, { sku: 'TSR-PKG-250', qty: 2 }], name: 'Meera Nair', city: 'Kochi', state: 'Kerala' },
      { number: 'TSR-DEMO-1004', daysAgo: 2, status: 'processing', method: 'cod', pStatus: 'pending', skus: [{ sku: 'TSR-GNO-5000', qty: 1 }], name: 'Rohan Sharma', city: 'Pune', state: 'Maharashtra' },
      { number: 'TSR-DEMO-1005', daysAgo: 0, status: 'confirmed', method: 'upi', pStatus: 'paid', skus: [{ sku: 'TSR-CMB-FAM', qty: 1 }, { sku: 'TSR-PKL-250', qty: 1 }], name: 'Divya Menon', city: 'Chennai', state: 'Tamil Nadu' },
    ];

    for (const so of sampleOrders) {
      const items = so.skus.map((s) => {
        const v = variantBySku.get(s.sku);
        const unit = Number(v.price);
        return { ...v, sku: s.sku, qty: s.qty, unitPrice: unit, lineTotal: unit * s.qty };
      });
      const subtotal = items.reduce((acc, i) => acc + i.lineTotal, 0);
      const shipping = subtotal >= 999 ? 0 : 79;
      const tax = Number((subtotal - subtotal / 1.05).toFixed(2));
      const total = subtotal + shipping;
      const addr = {
        fullName: so.name,
        email: so.name === 'Ananya Krishnan' ? 'ananya@example.com' : 'customer@tsroilrotary.com',
        phone: '+91 98401 44512',
        line1: '14B Banyan Grove',
        line2: '',
        city: so.city,
        state: so.state,
        postalCode: '560038',
        country: 'India',
      };

      const { rows: or } = await query(
        `INSERT INTO orders (
           order_number, user_id, status, payment_method, payment_status, subtotal, discount_amount,
           shipping_fee, tax_amount, total_amount, shipping_address, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,0,$7,$8,$9,$10::jsonb, NOW() - ($11 || ' days')::interval)
         RETURNING id`,
        [so.number, so.name === 'Ananya Krishnan' ? demoCustomerId : null, so.status, so.method, so.pStatus, subtotal, shipping, tax, total, JSON.stringify(addr), String(so.daysAgo)]
      );

      for (const it of items) {
        await query(
          `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_label, sku, image_url, unit_price, quantity, line_total)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [or[0].id, it.productId, it.id, it.productName, it.label, it.sku, it.imageUrl, it.unitPrice, it.qty, it.lineTotal]
        );
      }
    }
  }

  // 7. Seed sample contact message & subscribers in local development only
  if (!env.isProd) {
    const { rows: cm } = await query('SELECT COUNT(*)::int AS c FROM contact_messages');
    if (cm[0].c === 0) {
      await query(
        `INSERT INTO contact_messages (name, email, phone, subject, message, status)
         VALUES ('Surya Prasad', 'surya.cafe@example.com', '+91 98405 11223', 'Wholesale wood-pressed oil inquiry', 'Hi TSR team, we run a farm-to-table cafe in Indiranagar and would love monthly 15L tins of groundnut and sesame oil.', 'new')`
      );
    }
    await query(
      `INSERT INTO newsletter_subscribers (email) VALUES ('ananya@example.com'), ('hello.kitchen@example.com') ON CONFLICT (email) DO NOTHING`
    );
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  runSeed()
    .then(() => {
      console.log(`[seed] completed successfully! Admin: ${env.adminEmail}`);
    })
    .catch((err) => {
      console.error('[seed] failed:', err);
      process.exitCode = 1;
    })
    .finally(() => closeDb());
}
