import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import { PGlite } from '@electric-sql/pglite';
import * as schema from './schema';
import { storeSettings, productConfig, inventoryItems, stockMovements, expenses, affiliates, affiliatePayouts, chatLeads, branches, categories, catalogProducts, landingPages, socialAutomations, suppliers } from './schema';

let _db: any = null;

export function getDb() {
  if (_db) return _db;
  if (process.env.DATABASE_URL) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    _db = drizzlePg(pool, { schema });
  } else {
    const pglite = new PGlite('./.pglite-data');
    _db = drizzlePglite(pglite, { schema });
  }
  return _db;
}

const CREATE_TABLES = [
  `CREATE TABLE IF NOT EXISTS store_settings (
    id integer PRIMARY KEY DEFAULT 1,
    store_name text,
    tagline text,
    logo_url text,
    primary_color text DEFAULT '#2563eb',
    whatsapp_number text,
    telegram_bot_token text,
    telegram_chat_id text,
    cairo_shipping integer DEFAULT 50,
    other_gov_shipping integer DEFAULT 75,
    free_shipping_threshold integer DEFAULT 1000,
    currency text DEFAULT 'EGP',
    meta_pixel_id text,
    meta_capi_token text,
    meta_test_event_code text,
    tiktok_pixel_id text,
    tiktok_access_token text,
    snap_pixel_id text,
    ga4_measurement_id text,
    updated_at timestamp
  )`,
  `CREATE TABLE IF NOT EXISTS product_config (
    id integer PRIMARY KEY DEFAULT 1,
    title text,
    subtitle text,
    description text,
    price integer,
    compare_at_price integer,
    images jsonb DEFAULT '[]'::jsonb,
    bundles jsonb DEFAULT '[]'::jsonb,
    features jsonb DEFAULT '[]'::jsonb,
    reviews jsonb DEFAULT '[]'::jsonb,
    faqs jsonb DEFAULT '[]'::jsonb,
    show_countdown boolean DEFAULT true,
    countdown_minutes integer DEFAULT 45,
    updated_at timestamp
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id serial PRIMARY KEY,
    order_number text UNIQUE,
    customer_name text,
    phone text,
    governorate text,
    address text,
    notes text,
    bundle_label text,
    qty integer,
    subtotal integer,
    shipping integer,
    total integer,
    status text DEFAULT 'new',
    utm_source text,
    utm_campaign text,
    event_id text,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS inventory_items (
    id serial PRIMARY KEY,
    sku text UNIQUE,
    name text,
    variant text,
    stock_qty integer DEFAULT 0,
    cost_per_unit integer DEFAULT 0,
    low_stock_threshold integer DEFAULT 10,
    updated_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS stock_movements (
    id serial PRIMARY KEY,
    item_id integer,
    type text,
    qty_change integer,
    reason text,
    order_number text,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS expenses (
    id serial PRIMARY KEY,
    category text,
    title text,
    amount integer,
    date text,
    notes text,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS affiliates (
    id serial PRIMARY KEY,
    name text,
    phone text,
    code text UNIQUE,
    pin text,
    commission_type text DEFAULT 'fixed',
    commission_value integer DEFAULT 50,
    status text DEFAULT 'active',
    payout_method text,
    payout_details text,
    clicks integer DEFAULT 0,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS affiliate_payouts (
    id serial PRIMARY KEY,
    affiliate_id integer,
    amount integer,
    method text,
    reference text,
    status text DEFAULT 'paid',
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS chat_leads (
    id serial PRIMARY KEY,
    name text,
    phone text,
    source text DEFAULT 'mini-manychat',
    coupon_unlocked text,
    notes text,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS branches (
    id serial PRIMARY KEY,
    name text,
    slug text UNIQUE,
    city text,
    governorate text,
    address text,
    phone text,
    whatsapp text,
    working_hours text,
    map_url text,
    pickup_enabled boolean DEFAULT true,
    is_active boolean DEFAULT true,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id serial PRIMARY KEY,
    name text,
    slug text UNIQUE,
    description text,
    image_url text,
    sort_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS catalog_products (
    id serial PRIMARY KEY,
    category_id integer,
    title text,
    slug text UNIQUE,
    subtitle text,
    description text,
    price integer,
    compare_at_price integer,
    images jsonb,
    variants jsonb,
    bundles jsonb,
    branch_stock jsonb,
    featured boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS landing_pages (
    id serial PRIMARY KEY,
    slug text UNIQUE,
    title text,
    product_id integer,
    template_id text DEFAULT 'electronics',
    theme_config jsonb,
    page_blocks jsonb,
    hero_headline text,
    hero_subheadline text,
    custom_pixel_id text,
    order_bump_enabled boolean DEFAULT true,
    order_bump_price integer DEFAULT 99,
    is_active boolean DEFAULT true,
    views integer DEFAULT 0,
    created_at timestamp DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS social_automations (
    id serial PRIMARY KEY,
    name text,
    platform text DEFAULT 'both',
    trigger_type text DEFAULT 'comment_to_dm',
    keywords text,
    public_comment_reply text,
    private_dm_reply text,
    linked_landing_slug text,
    is_active boolean DEFAULT true,
    hits_count integer DEFAULT 0,
    created_at timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS suppliers (
    id serial PRIMARY KEY,
    name text,
    phone text,
    product_supplied text,
    total_purchases integer DEFAULT 0,
    notes text,
    created_at timestamp DEFAULT now()
  )`,
];
export async function ensureInitialized() {
  const db = getDb();
  for (const sql of CREATE_TABLES) {
    await db.execute(sql as any);
  }
  // ALTER TABLE for new columns
  const alterStatements = [
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS manychat_webhook_url text",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS manychat_ref_url text",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS chat_widget_enabled boolean DEFAULT true",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS chat_welcome_message text",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS chat_flows jsonb",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS template_id text DEFAULT 'electronics'",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS theme_config jsonb",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS page_blocks jsonb",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS store_mode text DEFAULT 'full_store'",
    "ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS cinematic_theme jsonb",
    "ALTER TABLE orders ADD COLUMN IF NOT EXISTS unit_cost integer DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN IF NOT EXISTS affiliate_code text",
    "ALTER TABLE orders ADD COLUMN IF NOT EXISTS affiliate_commission integer DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_deducted boolean DEFAULT false",
  ];
  for (const sql of alterStatements) {
    await db.execute(sql as any);
  }
  // seed if empty
  const settingsRows = await db.select().from(storeSettings).limit(1);
  if (settingsRows.length === 0) {
    await db.insert(storeSettings).values({
      id: 1,
      storeName: 'متجر ماتاجر',
      tagline: 'أفضل المنتجات بأسعار منافسة',
      primaryColor: '#2563eb',
      whatsappNumber: '201000000000',
      cairoShipping: 50,
      otherGovShipping: 75,
      freeShippingThreshold: 1000,
      currency: 'EGP',
      chatWidgetEnabled: true,
      chatWelcomeMessage: 'مرحباً! كيف يمكنني مساعدتك اليوم؟',
      chatFlows: [
        { id: 'price', buttonLabel: 'الأسعار والعروض', replyText: 'لدينا عروض مميزة! تواصل معنا للحصول على أفضل سعر.', action: 'manychat' },
        { id: 'shipping', buttonLabel: 'تكلفة الشحن', replyText: 'الشحن داخل القاهرة 50 ج.م، باقي المحافظات 75 ج.م. شحن مجاني للطلبات فوق 1000 ج.م.', action: 'none' },
        { id: 'delivery', buttonLabel: 'وقت التوصيل', replyText: 'التوصيل خلال 1-3 أيام داخل القاهرة و 2-5 أيام للمحافظات.', action: 'none' },
        { id: 'order', buttonLabel: 'اطلب الآن', replyText: 'سأساعدك في إتمام الطلب. يرجى تزويدنا ببياناتك.', action: 'order' },
      ],
    });
  const productRows = await db.select().from(productConfig).limit(1);
  if (productRows.length === 0) {
    await db.insert(productConfig).values({
      id: 1,
      title: 'منتج مميز',
      subtitle: 'الأكثر مبيعاً',
      description: 'وصف المنتج باللغة العربية.',
      price: 250,
      compareAtPrice: 350,
      images: ['https://placehold.co/600x600'],
      bundles: [
        { id: '1x', label: 'قطعة واحدة', qty: 1, price: 250 },
        { id: '2x', label: 'قطعتان', qty: 2, price: 450, badge: 'الأكثر شعبية', freeShipping: true },
        { id: '3x', label: '3 قطع', qty: 3, price: 600, badge: 'أفضل قيمة' },
      ],
      features: ['جودة عالية', 'ضمان 30 يوم', 'شحن سريع'],
      reviews: [{ name: 'أحمد', city: 'القاهرة', rating: 5, text: 'منتج ممتاز!' }],
      faqs: [{ q: 'ما مدة الشحن؟', a: '1-3 أيام داخل القاهرة.' }],
      showCountdown: true,
      countdownMinutes: 45,
    });
  }
  // seed inventory
  const invRows = await db.select().from(inventoryItems).limit(1);
  if (invRows.length === 0) {
    await db.insert(inventoryItems).values({ sku: 'MAIN-001', name: 'منتج رئيسي', variant: 'افتراضي', stockQty: 100, costPerUnit: 100, lowStockThreshold: 10 });
  }
  // seed affiliate
  const affRows = await db.select().from(affiliates).limit(1);
  if (affRows.length === 0) {
    await db.insert(affiliates).values({ name: 'Demo Affiliate', phone: '01000000000', code: 'DEMO10', pin: '1234', commissionType: 'fixed', commissionValue: 50 });
  }

}

  // seed branches
  const brRows = await db.select().from(branches).limit(1);
  if (brRows.length === 0) {
    await db.insert(branches).values([
      { name: 'فرع مدينة نصر', slug: 'cairo-nasr-city', city: 'القاهرة', governorate: 'القاهرة', address: 'مدينة نصر، القاهرة', phone: '01000000001', whatsapp: '201000000001', workingHours: '10:00-22:00', pickupEnabled: true, isActive: true },
      { name: 'فرع المهندسين', slug: 'giza-mohandessin', city: 'الجيزة', governorate: 'الجيزة', address: 'المهندسين، الجيزة', phone: '01000000002', whatsapp: '201000000002', workingHours: '10:00-22:00', pickupEnabled: true, isActive: true },
      { name: 'فرع سموحة', slug: 'alex-smouha', city: 'الإسكندرية', governorate: 'الإسكندرية', address: 'سموحة، الإسكندرية', phone: '01000000003', whatsapp: '201000000003', workingHours: '10:00-22:00', pickupEnabled: true, isActive: true },
    ]);
  }
  // seed categories
  const catRows = await db.select().from(categories).limit(1);
  if (catRows.length === 0) {
    await db.insert(categories).values([
      { name: 'ساعات ذكية', slug: 'smart-watches', description: 'ساعات ذكية وم trackers', sortOrder: 1, isActive: true },
      { name: 'سماعات', slug: 'audio', description: 'سماعات لاسلكية', sortOrder: 2, isActive: true },
      { name: 'إكسسوارات', slug: 'accessories', description: 'إكسسوارات متنوعة', sortOrder: 3, isActive: true },
      { name: 'عروض', slug: 'offers', description: 'عروض خاصة', sortOrder: 4, isActive: true },
    ]);
  }
  // seed catalog products
  const cpRows = await db.select().from(catalogProducts).limit(1);
  if (cpRows.length === 0) {
    await db.insert(catalogProducts).values([
      { title: 'ساعة ذكية برو', slug: 'smart-watch-pro', subtitle: 'الأكثر مبيعاً', description: 'ساعة ذكية متقدمة', price: 1200, compareAtPrice: 1500, images: ['https://placehold.co/600x600'], featured: true, isActive: true },
      { title: 'سماعات لاسلكية', slug: 'wireless-earbuds', subtitle: 'جودة صوت عالية', description: 'سماعات بلوتوث', price: 450, compareAtPrice: 600, images: ['https://placehold.co/600x600'], featured: true, isActive: true },
      { title: 'شاحن سريع', slug: 'fast-charger', subtitle: '20W', description: 'شاحن سريع USB-C', price: 150, compareAtPrice: 200, images: ['https://placehold.co/600x600'], featured: false, isActive: true },
      { title: 'غلاف حماية', slug: 'phone-case', subtitle: 'متين', description: 'غلاف حماية للهاتف', price: 80, compareAtPrice: 120, images: ['https://placehold.co/600x600'], featured: false, isActive: true },
      { title: 'باور بانك', slug: 'power-bank', subtitle: '10000mAh', description: 'باور بانك', price: 300, compareAtPrice: 400, images: ['https://placehold.co/600x600'], featured: false, isActive: true },
      { title: 'عرض صيفي', slug: 'summer-offer-bundle', subtitle: 'عرض خاص', description: 'حزمة صيفية', price: 900, compareAtPrice: 1200, images: ['https://placehold.co/600x600'], featured: true, isActive: true },
    ]);
  }
  // seed landing pages
  const lpRows = await db.select().from(landingPages).limit(1);
  if (lpRows.length === 0) {
    await db.insert(landingPages).values([
      { slug: 'smart-watch-pro', title: 'ساعة ذكية برو', templateId: 'electronics', heroHeadline: 'ساعة ذكية برو', heroSubheadline: 'الأكثر مبيعاً', orderBumpEnabled: true, orderBumpPrice: 99, isActive: true },
      { slug: 'summer-offer', title: 'عرض الصيف', templateId: 'electronics', heroHeadline: 'عرض الصيف', heroSubheadline: 'خصومات كبيرة', orderBumpEnabled: true, orderBumpPrice: 99, isActive: true },
    ]);
  }
}
