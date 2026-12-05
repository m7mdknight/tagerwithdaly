import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { catalogProducts } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }
export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const rows = await db.select().from(catalogProducts).orderBy(desc(catalogProducts.createdAt));
  return NextResponse.json({ catalog: rows });
}
export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const body = await req.json();
  await db.insert(catalogProducts).values(body);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'missing id' }, { status: 400 });
  await db.delete(catalogProducts).where(eq(catalogProducts.id, Number(id)));
  return NextResponse.json({ ok: true });
}
