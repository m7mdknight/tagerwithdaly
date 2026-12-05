import { getDb, ensureInitialized } from '@/db';
import { landingPages, catalogProducts, productConfig, storeSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import StorefrontClient from '@/components/StorefrontClient';

export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { slug: string } }) {
  await ensureInitialized();
  const db = getDb();
  const [lp] = await db.select().from(landingPages).where(eq(landingPages.slug, params.slug)).limit(1);
  let product: any = null;
  if (lp?.productId) {
    const [p] = await db.select().from(catalogProducts).where(eq(catalogProducts.id, lp.productId)).limit(1);
    product = p;
  }
  if (!product) {
    const [p] = await db.select().from(productConfig).limit(1);
    product = p;
  }
  const [settings] = await db.select().from(storeSettings).limit(1);
  const { metaCapiToken, tiktokAccessToken, telegramBotToken, ...publicSettings } = (settings || {}) as any;
  const mergedSettings = { ...(publicSettings || {}), templateId: lp?.templateId || publicSettings?.templateId, themeConfig: lp?.themeConfig || publicSettings?.themeConfig, pageBlocks: lp?.pageBlocks || publicSettings?.pageBlocks };
  if (lp?.heroHeadline) (mergedSettings as any).heroHeadline = lp.heroHeadline;
  return <StorefrontClient settings={JSON.parse(JSON.stringify(mergedSettings))} product={JSON.parse(JSON.stringify(product))} />;
}
