import { NextResponse, NextRequest } from 'next/server';
import { getDb, ensureInitialized } from '@/db';
import { affiliates, affiliatePayouts, orders } from '@/db/schema';
import { eq, desc, sql } from 'drizzle-orm';

export async function POST(req: Request) {
  await ensureInitialized();
  const db = getDb();
  const { action, ...data } = await req.json();

  if (action === 'register') {
    const { name, phone, code, pin, payoutMethod, payoutDetails } = data;
    const upperCode = code.toUpperCase();

    // Check if code already exists
    const [existing] = await db.select().from(affiliates).where(eq(affiliates.code, upperCode));
    if (existing) {
      return NextResponse.json({ error: 'Code already exists' }, { status: 400 });
    }

    const [newAffiliate] = await db.insert(affiliates).values({
      name,
      phone,
      code: upperCode,
      pin,
      payoutMethod,
      payoutDetails,
      clicks: 0,
      status: 'active',
    }).returning();

    return NextResponse.json({ ok: true, affiliate: newAffiliate });
  }

  if (action === 'login') {
    const { identifier, pin } = data;
    let code: string | undefined;
    let phoneNum: string | undefined;

    // Check if identifier is a code or phone
    if (/^[A-Z0-9]{6,10}$/i.test(identifier)) {
      code = identifier.toUpperCase();
    } else {
      phoneNum = identifier;
    }

    const query = code ? eq(affiliates.code, code) : eq(affiliates.phone, phoneNum!);
    const [affiliate] = await db.select({
      id: affiliates.id,
      name: affiliates.name,
      code: affiliates.code,
      phone: affiliates.phone,
      commissionType: affiliates.commissionType,
      commissionValue: affiliates.commissionValue,
      status: affiliates.status,
      payoutMethod: affiliates.payoutMethod,
      payoutDetails: affiliates.payoutDetails,
      clicks: affiliates.clicks,
    }).from(affiliates).where(query);

    if (!affiliate || String(affiliate.pin) !== String(pin)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

     // Get orders for this affiliate
    const affiliateOrders = await db.select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      total: orders.total,
      status: orders.status,
      affiliateCommission: orders.affiliateCommission,
      createdAt: orders.createdAt,
    }).from(orders).where(eq(orders.affiliateCode, affiliate.code)).orderBy(desc(orders.createdAt)) as any;

    // Get payouts for this affiliate
    const payouts = await db.select({
      id: affiliatePayouts.id,
      amount: affiliatePayouts.amount,
      method: affiliatePayouts.method,
      reference: affiliatePayouts.reference,
      status: affiliatePayouts.status,
      createdAt: affiliatePayouts.createdAt,
    }).from(affiliatePayouts).where(eq(affiliatePayouts.affiliateId, affiliate.id)).orderBy(desc(affiliatePayouts.createdAt));

    // Calculate stats
    const ordersCount = affiliateOrders.length;
    const delivered = affiliateOrders.filter((o: any) => o.status === 'delivered' || o.status === 'shipped');
    const deliveredCount = delivered.length;
    const totalEarned = affiliateOrders.reduce((sum: number, o: any) => sum + (o.affiliateCommission || 0), 0);
    const totalPaid = payouts.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
    const pendingBalance = totalEarned - totalPaid;

    return NextResponse.json({
      affiliate: {
        id: affiliate.id,
        name: affiliate.name,
        code: affiliate.code,
        phone: affiliate.phone,
        commissionType: affiliate.commissionType,
        commissionValue: affiliate.commissionValue,
        status: affiliate.status,
        payoutMethod: affiliate.payoutMethod,
        payoutDetails: affiliate.payoutDetails,
      },
      stats: {
        clicks: affiliate.clicks,
        ordersCount,
        deliveredCount,
        totalEarned,
        pendingBalance,
      },
      orders: affiliateOrders.map((o: any) => ({
        orderNumber: o.orderNumber,
        total: o.total,
        status: o.status,
        affiliateCommission: o.affiliateCommission,
        createdAt: o.createdAt,
      })),
      payouts,
    });
  }

  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}