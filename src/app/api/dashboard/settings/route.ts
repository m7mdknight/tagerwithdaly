import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { storeSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';

function auth(req: NextRequest) {
  return verifyAdminSession(req.cookies.get('matager_admin')?.value);
}

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const [row] = await db.select().from(storeSettings).limit(1);
  return NextResponse.json({ settings: row });
}

export async function PUT(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const body = await req.json();
  await db.update(storeSettings).set({ ...body, updatedAt: new Date() }).where(eq(storeSettings.id, 1));
  const [row] = await db.select().from(storeSettings).limit(1);
  return NextResponse.json({ settings: row });
}