import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, ensureInitialized } from '@/db';
import { storeSettings, productConfig, orders, affiliates, inventoryItems } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { sendServerConversion } from '@/lib/tracking/capi';

const schema = z.object({
  customerName: z.string(),
  phone: z.string(),
  governorate: z.string(),
  address: z.string(),
  notes: z.string().optional(),
  bundleId: z.string().optional(),
  bundleLabel: z.string().optional(),
  qty: z.number().default(1),
  utmSource: z.string().optional(),
  utmCampaign: z.string().optional(),
  affiliateCode: z.string().optional(),
  fbp: z.string().optional(),
  fbc: z.string().optional(),
  sourceUrl: z.string().optional(),
});

export async function POST(req: Request) {
  await ensureInitialized();
  const db = getDb();
  const body = schema.parse(await req.json());

  const [settings] = await db.select().from(storeSettings);
  const [product] = await db.select().from(productConfig);
  const [firstItem] = await db.select().from(inventoryItems);

  const bundles = product?.bundles ?? [];
  const bundle = body.bundleId ? bundles.find((b: any) => b.id === body.bundleId) : undefined;
  const qty = body.qty ?? 1;
  const subtotal = bundle
    ? bundle.price
    : (product?.price ?? 0) * qty;

  const isCairo = body.governorate === 'Cairo' || body.governorate === 'Giza';
  let shipping = 0;
  if (!(bundle?.freeShipping)) {
    if (subtotal < (settings?.freeShippingThreshold ?? 1000)) {
      shipping = isCairo ? (settings?.cairoShipping ?? 50) : (settings?.otherGovShipping ?? 75);
    }
  }
  const total = subtotal + shipping;

  let affiliateCommission = 0;
  if (body.affiliateCode) {
    const [aff] = await db.select().from(affiliates).where(eq(affiliates.code, body.affiliateCode.toUpperCase()));
    if (aff && aff.status === 'active') {
      if (aff.commissionType === 'percent') {
        affiliateCommission = Math.round(subtotal * (aff.commissionValue ?? 0) / 100);
      } else {
        affiliateCommission = aff.commissionValue ?? 0;
      }
    }
  }

  const orderNumber = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const eventId = 'evt_' + Date.now();

  await db.insert(orders).values({
    orderNumber,
    customerName: body.customerName,
    phone: body.phone,
    governorate: body.governorate,
    address: body.address,
    notes: body.notes,
    bundleLabel: body.bundleLabel ?? bundle?.label,
    qty,
    subtotal,
    shipping,
    total,
    utmSource: body.utmSource,
    utmCampaign: body.utmCampaign,
    eventId,
    unitCost: firstItem?.costPerUnit ?? 0,
    affiliateCode: body.affiliateCode ? body.affiliateCode.toUpperCase() : null,
    affiliateCommission,
    stockDeducted: false,
  });

  // sendServerConversion
  try {
    await sendServerConversion({
      settings: {
        metaPixelId: settings?.metaPixelId,
        metaCapiToken: settings?.metaCapiToken,
        metaTestEventCode: settings?.metaTestEventCode,
        tiktokPixelId: settings?.tiktokPixelId,
        tiktokAccessToken: settings?.tiktokAccessToken,
      },
      eventName: 'Purchase',
      eventId,
      value: total,
      currency: settings?.currency ?? 'EGP',
      phone: body.phone,
      customerName: body.customerName,
      city: body.governorate,
      sourceUrl: body.sourceUrl,
      fbp: body.fbp,
      fbc: body.fbc,
    });
  } catch (e) {
    console.error(e);
  }

  // Telegram
  if (settings?.telegramBotToken && settings?.telegramChatId) {
    try {
      await fetch(`https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: settings.telegramChatId,
          text: `New order ${orderNumber} - ${total} ${settings.currency ?? 'EGP'}`,
        }),
      });
    } catch (e) {
      console.error(e);
    }
  }

  // ManyChat webhook
  if (settings?.manychatWebhookUrl) {
    try {
      await fetch(settings.manychatWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, total, eventId }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (e) {
      console.error(e);
    }
  }

  return NextResponse.json({ ok: true, orderNumber, total, eventId });
}

