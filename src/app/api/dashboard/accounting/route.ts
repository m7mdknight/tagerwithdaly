import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { orders, expenses, inventoryItems } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }
export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const allOrders = await db.select().from(orders);
  const exps = await db.select().from(expenses).orderBy(desc(expenses.createdAt));
  const items = await db.select().from(inventoryItems);
  const item = items[0];
  const costPerUnit = item?.costPerUnit ?? 0;
  const totalRevenue = allOrders.reduce((total: number, order: any) => total + (order.total ?? 0), 0);
  const delivered = allOrders.filter((o: any) => o.status === 'delivered' || o.status === 'shipped');
  const deliveredRevenue = delivered.reduce((total: number, order: any) => total + (order.total ?? 0), 0);
  const cogs = allOrders.filter((o: any) => o.status !== 'cancelled').reduce((total: number, order: any) => total + ((order.unitCost ?? costPerUnit) * (order.qty ?? 0)), 0);
  const affiliateCommissions = allOrders.reduce((total: number, order: any) => total + (order.affiliateCommission ?? 0), 0);
  const adSpend = exps.filter((e: any) => e.category === 'ads').reduce((total: number, exp: any) => total + (exp.amount ?? 0), 0);
  const otherExpenses = exps.filter((e: any) => e.category !== 'ads').reduce((total: number, exp: any) => total + (exp.amount ?? 0), 0);
  const netProfit = deliveredRevenue - cogs - adSpend - otherExpenses - affiliateCommissions;
  const roas = adSpend > 0 ? deliveredRevenue / adSpend : 0;
  const cpa = allOrders.length > 0 ? adSpend / allOrders.length : 0;
  return NextResponse.json({ totalRevenue, deliveredRevenue, cogs, adSpend, otherExpenses, affiliateCommissions, netProfit, roas, cpa, expenses: exps });
}
export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const body = await req.json();
  await db.insert(expenses).values(body);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized(); const db = getDb();
  const id = new URL(req.url).searchParams.get('id');
  await db.delete(expenses).where(eq(expenses.id, Number(id)));
  return NextResponse.json({ ok: true });
}
