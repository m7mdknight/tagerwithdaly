import { getDb, ensureInitialized } from '@/db';
import { storeSettings, productConfig, categories, catalogProducts, branches, landingPages } from '@/db/schema';
import StorefrontClient from '@/components/StorefrontClient';
import FullStoreHome from '@/components/FullStoreHome';

export const dynamic = 'force-dynamic';

export default async function Page() {
  await ensureInitialized();
  const db = getDb();
  const [settings] = await db.select().from(storeSettings).limit(1);
  const [product] = await db.select().from(productConfig).limit(1);
  const cats = await db.select().from(categories);
  const prods = await db.select().from(catalogProducts);
  const brs = await db.select().from(branches);
  const lps = await db.select().from(landingPages);
  const { metaCapiToken, tiktokAccessToken, telegramBotToken, ...publicSettings } = (settings || {}) as any;
  const serialized = {
    settings: JSON.parse(JSON.stringify(publicSettings)),
    product: JSON.parse(JSON.stringify(product)),
    categories: JSON.parse(JSON.stringify(cats)),
    products: JSON.parse(JSON.stringify(prods)),
    branches: JSON.parse(JSON.stringify(brs)),
    landingPages: JSON.parse(JSON.stringify(lps)),
  };
  if (settings?.storeMode === 'one_page') {
    return <StorefrontClient settings={serialized.settings} product={serialized.product} />;
  }
  return <FullStoreHome settings={serialized.settings} product={serialized.product} categories={serialized.categories} products={serialized.products} branches={serialized.branches} landingPages={serialized.landingPages} />;
}
