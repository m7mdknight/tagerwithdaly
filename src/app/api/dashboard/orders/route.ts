import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { orders, inventoryItems, stockMovements } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const format = req.nextUrl.searchParams.get('format');
  const affiliateCode = req.nextUrl.searchParams.get('affiliateCode');
  let query = db.select().from(orders);
  if (affiliateCode) {
    query = query.where(eq(orders.affiliateCode, affiliateCode));
  }
  const rows = await query.orderBy(desc(orders.createdAt));
  if (format === 'csv') {
    const header = ['id','orderNumber','customerName','phone','governorate','address','notes','bundleLabel','qty','subtotal','shipping','total','status','utmSource','utmCampaign','eventId','unitCost','affiliateCode','affiliateCommission','stockDeducted','createdAt'];
    const lines = [header.join(',')];
    for (const r of rows as any[]) {
      lines.push(header.map((h) => JSON.stringify((r as any)[h] ?? '')).join(','));
    }
    return new NextResponse(lines.join('\n'), { headers: { 'Content-Type': 'text/csv' } });
  }
  return NextResponse.json({ orders: rows });
}

export async function PATCH(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const { id, status } = await req.json();

  // First, get the order to check current state
  const [order] = await db.select().from(orders).where(eq(orders.id, id));

  await db.update(orders).set({ status }).where(eq(orders.id, id));

  // Handle stock deduction/return based on status
  if (status === 'confirmed' || status === 'shipped') {
    if (order.stockDeducted === false) {
      // Deduct qty from first inventory item
      const [firstItem] = await db.select().from(inventoryItems).orderBy(inventoryItems.id);
      if (firstItem) {
        const newStock = (firstItem.stockQty ?? 0) - (order.qty ?? 0);
        await db.update(inventoryItems).set({
          stockQty: newStock,
          updatedAt: new Date()
        }).where(eq(inventoryItems.id, firstItem.id));

        await db.insert(stockMovements).values({
          itemId: firstItem.id,
          type: 'out',
          qtyChange: order.qty ?? 0,
          reason: `Order #${order.orderNumber} - ${status}`,
          orderNumber: order.orderNumber,
        });
        await db.update(orders).set({ stockDeducted: true }).where(eq(orders.id, id));
      }
    }
  } else if (status === 'cancelled') {
    if (order.stockDeducted === true) {
      // Restock - add qty back to first inventory item
      const [firstItem] = await db.select().from(inventoryItems).orderBy(inventoryItems.id);
      if (firstItem) {
        const newStock = (firstItem.stockQty ?? 0) + (order.qty ?? 0);
        await db.update(inventoryItems).set({
          stockQty: newStock,
          updatedAt: new Date()
        }).where(eq(inventoryItems.id, firstItem.id));

        await db.insert(stockMovements).values({
          itemId: firstItem.id,
          type: 'return',
          qtyChange: order.qty ?? 0,
          reason: `Order #${order.orderNumber} cancelled - restock`,
          orderNumber: order.orderNumber,
        });
        await db.update(orders).set({ stockDeducted: false }).where(eq(orders.id, id));
      }
    }
  }

  return NextResponse.json({ ok: true });
}