import { createHash } from 'crypto';

function sha256(s: string): string {
  return createHash('sha256').update(s).digest('hex');
}

function normalize(s?: string): string {
  return (s || '').trim().toLowerCase();
}

export type CapiSettings = {
  metaPixelId?: string | null;
  metaCapiToken?: string | null;
  metaTestEventCode?: string | null;
  tiktokPixelId?: string | null;
  tiktokAccessToken?: string | null;
};

export async function sendServerConversion(params: {
  settings: CapiSettings;
  eventName: string;
  eventId: string;
  value?: number;
  currency?: string;
  phone?: string;
  customerName?: string;
  city?: string;
  sourceUrl?: string;
  clientIp?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
}): Promise<{ meta: any; tiktok: any }> {
  const {
    settings,
    eventName,
    eventId,
    value,
    currency = 'EGP',
    phone,
    customerName,
    city,
    sourceUrl,
    clientIp,
    userAgent,
    fbp,
    fbc,
  } = params;

  const result: { meta: any; tiktok: any } = { meta: null, tiktok: null };

  // Meta CAPI
  if (settings.metaPixelId && settings.metaCapiToken) {
    try {
      const userData: any = {};
      if (phone) userData.ph = [sha256(normalize(phone))];
      if (customerName) userData.fn = [sha256(normalize(customerName))];
      if (city) userData.ct = [sha256(normalize(city))];
      if (clientIp) userData.client_ip_address = clientIp;
      if (userAgent) userData.client_user_agent = userAgent;
      if (fbp) userData.fbp = fbp;
      if (fbc) userData.fbc = fbc;

      const body: any = {
        data: [
          {
            event_name: eventName,
            event_time: Math.floor(Date.now() / 1000),
            event_id: eventId,
            action_source: 'website',
            event_source_url: sourceUrl,
            user_data: userData,
            custom_data: { value, currency },
          },
        ],
      };
      if (settings.metaTestEventCode) body.test_event_code = settings.metaTestEventCode;

      const res = await fetch(
        `https://graph.facebook.com/v21.0/${settings.metaPixelId}/events?access_token=${settings.metaCapiToken}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      );
      result.meta = await res.json();
    } catch (e: any) {
      result.meta = { error: e?.message || String(e) };
    }
  }

  // TikTok Events API
  if (settings.tiktokPixelId && settings.tiktokAccessToken) {
    try {
      const properties: any = { value, currency };
      const user: any = {};
      if (phone) user.phone = sha256(normalize(phone));
      if (customerName) user.first_name = sha256(normalize(customerName));
      if (city) user.city = sha256(normalize(city));
      if (clientIp) user.ip = clientIp;
      if (userAgent) user.user_agent = userAgent;

      const body: any = {
        pixel_code: settings.tiktokPixelId,
        event: eventName === 'Purchase' ? 'CompletePayment' : eventName,
        event_id: eventId,
        timestamp: new Date().toISOString(),
        context: { page: { url: sourceUrl }, user },
        properties,
      };

      const res = await fetch('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Access-Token': settings.tiktokAccessToken,
        },
        body: JSON.stringify(body),
      });
      result.tiktok = await res.json();
    } catch (e: any) {
      result.tiktok = { error: e?.message || String(e) };
    }
  }

  return result;
}