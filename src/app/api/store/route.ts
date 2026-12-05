import { NextResponse } from 'next/server';
import { getDb, ensureInitialized } from '@/db';
import { storeSettings, productConfig } from '@/db/schema';

export async function GET() {
  await ensureInitialized();
  const db = getDb();
  const [settings] = await db.select().from(storeSettings).limit(1);
  const [product] = await db.select().from(productConfig).limit(1);
  if (!settings) return NextResponse.json({ error: 'no settings' }, { status: 404 });
  const { metaCapiToken, tiktokAccessToken, telegramBotToken, manychatWebhookUrl, ...publicSettings } = settings as any;
  return NextResponse.json({ settings: publicSettings, product });
}
