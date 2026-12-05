import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { affiliates, orders, affiliatePayouts } from '@/db/schema';
import { eq, desc, sql } from 'drizzle-orm';

function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();

  const allAffiliates = await db.select({
    id: affiliates.id,
    name: affiliates.name,
    phone: affiliates.phone,
    code: affiliates.code,
    commissionType: affiliates.commissionType,
    commissionValue: affiliates.commissionValue,
    status: affiliates.status,
    payoutMethod: affiliates.payoutMethod,
    payoutDetails: affiliates.payoutDetails,
    clicks: affiliates.clicks,
    createdAt: affiliates.createdAt,
    ordersCount: sql<number>`count(*) filter (where ${orders.affiliateCode} = ${affiliates.code} and ${orders.status} in ('delivered', 'shipped'))`,
    deliveredCount: sql<number>`count(*) filter (where ${orders.affiliateCode} = ${affiliates.code} and ${orders.status} in ('delivered', 'shipped'))`,
    totalEarned: sql<number>`coalesce(sum(${orders.affiliateCommission}), 0)`,
    totalPaid: sql<number>`coalesce(sum(${affiliatePayouts.amount}), 0)`,
    pendingBalance: sql<number>`coalesce(sum(${orders.affiliateCommission}), 0) - coalesce(sum(${affiliatePayouts.amount}), 0)`,
  })
    .from(affiliates)
    .leftJoin(orders, eq(orders.affiliateCode, affiliates.code))
    .leftJoin(affiliatePayouts, eq(affiliatePayouts.affiliateId, affiliates.id))
    .groupBy(affiliates.id)
    .orderBy(desc(affiliates.createdAt));

  const result = allAffiliates.map((a: any) => ({
    ...a,
    totalEarned: Number(a.totalEarned),
    totalPaid: Number(a.totalPaid),
    pendingBalance: Number(a.pendingBalance),
  }));

  return NextResponse.json({ affiliates: result });
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const body = await req.json();

  const { action, ...data } = body;

  if (action === 'create_affiliate') {
    const { name, phone, code, pin, commissionType, commissionValue, payoutMethod, payoutDetails } = data;
    const [newAffiliate] = await db.insert(affiliates).values({
      name,
      phone,
      code: code.toUpperCase(),
      pin,
      commissionType,
      commissionValue,
      status: 'active',
      payoutMethod,
      payoutDetails,
      clicks: 0,
    }).returning();
    return NextResponse.json({ ok: true, affiliate: newAffiliate });
  }

  if (action === 'record_payout') {
    const { affiliateId, amount, method, reference } = data;
    const [payout] = await db.insert(affiliatePayouts).values({
      affiliateId,
      amount,
      method,
      reference,
      status: 'paid',
    }).returning();
    return NextResponse.json({ ok: true, payout });
  }

  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const { id, status, commissionType, commissionValue } = await req.json();

  await db.update(affiliates).set({ status, commissionType, commissionValue }).where(eq(affiliates.id, id));

  const [updated] = await db.select().from(affiliates).where(eq(affiliates.id, id));
  return NextResponse.json({ ok: true, affiliate: updated });
}