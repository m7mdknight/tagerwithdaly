import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { storeSettings } from '@/db/schema';
import { sendServerConversion } from '@/lib/tracking/capi';

export async function POST(req: NextRequest) {
  const cookie = req.cookies.get('matager_admin')?.value;
  if (!verifyAdminSession(cookie)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const [settings] = await db.select().from(storeSettings).limit(1);
  const res = await sendServerConversion({
    settings: settings as any,
    eventName: 'Purchase',
    eventId: 'test_' + Date.now(),
    value: 100,
    currency: settings?.currency || 'EGP',
    sourceUrl: req.headers.get('origin') || undefined,
  });
  return NextResponse.json({ ok: true, ...res });
}