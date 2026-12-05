import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { inventoryItems, stockMovements } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }
export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const items = await db.select().from(inventoryItems);
  const movements = await db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(50);
  return NextResponse.json({ items, movements });
}
export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const body = await req.json();
  if (body.action === 'adjust') {
    const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, body.id));
    const newQty = (item?.stockQty ?? 0) + body.qtyChange;
    await db.update(inventoryItems).set({ stockQty: newQty, updatedAt: new Date() }).where(eq(inventoryItems.id, body.id));
    await db.insert(stockMovements).values({ itemId: body.id, type: body.qtyChange >= 0 ? 'in' : 'out', qtyChange: body.qtyChange, reason: body.reason || 'adjustment' });
    return NextResponse.json({ ok: true });
  }
  await db.insert(inventoryItems).values(body);
  return NextResponse.json({ ok: true });
}
export async function PUT(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const body = await req.json();
  const { id, ...rest } = body;
  await db.update(inventoryItems).set({ ...rest, updatedAt: new Date() }).where(eq(inventoryItems.id, id));
  return NextResponse.json({ ok: true });
}
