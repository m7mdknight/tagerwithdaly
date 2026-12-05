import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import { PGlite } from '@electric-sql/pglite';
import * as schema from './schema';
import { storeSettings, productConfig, inventoryItems, stockMovements, expenses, affiliates, affiliatePayouts, chatLeads } from './schema';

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
}
