import { getDb, ensureInitialized } from '@/db';
import { storeSettings, productConfig } from '@/db/schema';
import StorefrontClient from '@/components/StorefrontClient';

export const dynamic = 'force-dynamic';

export default async function Page() {
  await ensureInitialized();
  const db = getDb();
  const [settings] = await db.select().from(storeSettings).limit(1);
  const [product] = await db.select().from(productConfig).limit(1);
  const { metaCapiToken, tiktokAccessToken, telegramBotToken, ...publicSettings } = (settings || {}) as any;
  return <StorefrontClient settings={JSON.parse(JSON.stringify(publicSettings))} product={JSON.parse(JSON.stringify(product))} />;
}
