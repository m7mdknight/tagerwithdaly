import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { storeSettings } from '@/db/schema';

export async function POST(req: NextRequest) {
  const cookie = req.cookies.get('matager_admin')?.value;
  if (!verifyAdminSession(cookie)) {
    return NextResponse.json({ ok: false, message: 'unauthorized' }, { status: 401 });
  }
  await ensureInitialized();
  const db = getDb();
  const [settings] = await db.select().from(storeSettings).limit(1);
  const body = await req.json().catch(() => ({}));
  const webhookUrl = body?.webhookUrl || settings?.manychatWebhookUrl;
  if (!webhookUrl) {
    return NextResponse.json({ ok: false, status: 0, message: 'no webhook url' });
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'test', message: 'ManyChat test payload' }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return NextResponse.json({ ok: res.ok, status: res.status, message: res.ok ? 'sent' : 'failed' });
  } catch (e: any) {
    return NextResponse.json({ ok: false, status: 0, message: e?.message || 'error' });
  }
}
