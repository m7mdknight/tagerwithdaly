import { NextResponse, NextRequest } from 'next/server';
import { getDb, ensureInitialized } from '@/db';
import { chatLeads } from '@/db/schema';
import { verifyAdminSession } from '@/lib/auth';

function auth(req: NextRequest) {
  return verifyAdminSession(req.cookies.get('matager_admin')?.value);
}

export async function POST(req: Request) {
  await ensureInitialized();
  const db = getDb();
  const body = await req.json().catch(() => ({}));
  const [lead] = await db.insert(chatLeads).values({
    name: body.name ?? null,
    phone: body.phone ?? null,
    source: body.source ?? 'mini-manychat',
    couponUnlocked: body.coupon_unlocked ?? body.couponUnlocked ?? null,
    notes: body.notes ?? null,
  }).returning();
  return NextResponse.json({ ok: true, lead });
}

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const leads = await db.select().from(chatLeads);
  return NextResponse.json({ leads });
}
