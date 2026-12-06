import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { suppliers } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const rows = await db.select().from(suppliers).orderBy(desc(suppliers.createdAt));
  return NextResponse.json({ suppliers: rows });
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const body = await req.json();
  const [row] = await db.insert(suppliers).values(body).returning();
  return NextResponse.json({ supplier: row });
}

export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await db.delete(suppliers).where(eq(suppliers.id, Number(id)));
  return NextResponse.json({ ok: true });
}