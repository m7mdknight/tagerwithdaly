import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { landingPages } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }
export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const rows = await db.select().from(landingPages).orderBy(desc(landingPages.createdAt));
  return NextResponse.json({ landingPages: rows });
}
export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const body = await req.json();
  await db.insert(landingPages).values(body);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'missing id' }, { status: 400 });
  await db.delete(landingPages).where(eq(landingPages.id, Number(id)));
  return NextResponse.json({ ok: true });
}
