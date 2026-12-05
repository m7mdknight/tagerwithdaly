import { NextResponse } from 'next/server';
import { getDb, ensureInitialized } from '@/db';
import { affiliates } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  await ensureInitialized();
  const db = getDb();
  const { code } = await req.json();

  if (!code) {
    return NextResponse.json({ error: 'code is required' }, { status: 400 });
  }

  const upper = String(code).toUpperCase();
  const [affiliate] = await db.select().from(affiliates).where(eq(affiliates.code, upper));
  if (affiliate) {
    await db.update(affiliates).set({ clicks: (affiliate.clicks ?? 0) + 1 }).where(eq(affiliates.code, upper));
  }

  return NextResponse.json({ ok: true, clicks: (affiliate?.clicks ?? 0) + (affiliate ? 1 : 0) });
}
