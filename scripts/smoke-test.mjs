// Zero-dependency E2E smoke test for matager-onepage-oss.
// Usage: BASE_URL=http://... node scripts/smoke-test.mjs
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3099';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

let passed = 0;
let failed = 0;
const results = [];

function record(name, ok, detail) {
  const status = ok ? 'PASS' : 'FAIL';
  if (ok) passed++; else failed++;
  results.push({ name, status, detail });
  console.log(`${status}  ${name}${detail ? ' — ' + detail : ''}`);
}

async function req(path, opts = {}) {
  const url = BASE + path;
  const res = await fetch(url, opts);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not json */ }
  return { status: res.status, text, json, headers: res.headers };
}

// 1. GET / -> 200 & contains HTML
async function check1() {
  try {
    const r = await req('/');
    const ok = r.status === 200 && /<html/i.test(r.text) && r.text.includes('iconicma.com');
    record('1. GET /', ok, `status=${r.status}`);
  } catch (e) {
    record('1. GET /', false, String(e));
  }
}

// 2. GET /api/store -> 200, has settings & product, no secret leaks
async function check2() {
  try {
    const r = await req('/api/store');
    const leaked = ['metaCapiToken', 'tiktokAccessToken', 'telegramBotToken', 'manychatWebhookUrl']
      .some((k) => r.text.includes(k));
    const ok = r.status === 200 && r.json && r.json.settings && r.json.product && !leaked;
    record('2. GET /api/store', ok, `status=${r.status} leaked=${leaked}`);
  } catch (e) {
    record('2. GET /api/store', false, String(e));
  }
}

// 3. POST /api/affiliate/track { code: 'DEMO10' } -> 200
async function check3() {
  try {
    const r = await req('/api/affiliate/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'DEMO10' }),
    });
    record('3. POST /api/affiliate/track', r.status === 200, `status=${r.status}`);
  } catch (e) {
    record('3. POST /api/affiliate/track', false, String(e));
  }
}

// 4. POST /api/orders -> valid COD order with affiliateCode DEMO10 -> 200, ok:true, orderNumber, eventId
async function check4() {
  try {
    const r = await req('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Smoke Tester',
        phone: '0500000000',
        governorate: 'Cairo',
        city: 'Riyadh',
        address: 'Test St 1',
        paymentMethod: 'cod',
        affiliateCode: 'DEMO10',
        items: [{ id: 'demo-product', name: 'Demo Product', price: 100, qty: 1 }],
        total: 100,
      }),
    });
    const ok = r.status === 200 && r.json && r.json.ok === true && r.json.orderNumber && r.json.eventId;
    record('4. POST /api/orders', ok, `status=${r.status} orderNumber=${r.json?.orderNumber}`);
    return r.json;
  } catch (e) {
    record('4. POST /api/orders', false, String(e));
    return null;
  }
}

// 5. POST /api/auth/login { password } -> 200, extract Set-Cookie
async function check5() {
  try {
    const r = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: ADMIN_PASSWORD }),
    });
    const cookie = r.headers.get('set-cookie');
    record('5. POST /api/auth/login', r.status === 200 && !!cookie, `status=${r.status} cookie=${!!cookie}`);
    return cookie;
  } catch (e) {
    record('5. POST /api/auth/login', false, String(e));
    return null;
  }
}

async function main() {
  await check1();
  await check2();
  await check3();
  const order = await check4();
  const cookie = await check5();

  // 6. dashboard orders (with cookie) -> find new order, PATCH confirmed, GET inventory -> stock_movements 'out' entry
  try {
    const headers = cookie ? { Cookie: cookie.split(';')[0].trim() } : {};
    const r = await req('/api/dashboard/orders', { headers });
    const found = order && r.json && Array.isArray(r.json) ? r.json.find((o) => o.orderNumber === order.orderNumber) : null;
    let patched = false;
    if (found) {
      const pr = await req('/api/dashboard/orders', {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: found.id || found._id || order.orderNumber, status: 'confirmed' }),
      });
      patched = pr.status === 200;
    }
    const ir = await req('/api/dashboard/inventory', { headers });
    const movements = ir.json?.stock_movements || ir.json?.stockMovements || [];
    const hasOut = Array.isArray(movements) && movements.some((m) => m.type === 'out' && (m.orderNumber === order?.orderNumber || m.reference === order?.orderNumber));
    const ok = !!found && patched && hasOut;
    record('6. dashboard orders/inventory', ok, `found=${!!found} patched=${patched} hasOut=${hasOut}`);
  } catch (e) {
    record('6. dashboard orders/inventory', false, String(e));
  }

  // 7. GET /api/dashboard/accounting (with cookie) -> 200, numeric netProfit/totalRevenue
  try {
    const headers = cookie ? { Cookie: cookie.split(';')[0].trim() } : {};
    const r = await req('/api/dashboard/accounting', { headers });
    const data = r.json || {};
    const ok = r.status === 200 && typeof data.netProfit === 'number' && typeof data.totalRevenue === 'number';
    record('7. GET /api/dashboard/accounting', ok, `status=${r.status}`);
  } catch (e) {
    record('7. GET /api/dashboard/accounting', false, String(e));
  }

  // 8. POST /api/affiliate/portal { action:'login', identifier:'DEMO10', pin:'1234' } -> 200, affiliate & orders containing new orderNumber
  try {
    const r = await req('/api/affiliate/portal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', identifier: 'DEMO10', pin: '1234' }),
    });
    const orders = r.json?.orders || [];
    const contains = order ? orders.some((o) => o.orderNumber === order.orderNumber) : true;
    const ok = r.status === 200 && !!r.json?.affiliate && contains;
    record('8. POST /api/affiliate/portal', ok, `status=${r.status} containsOrder=${contains}`);
  } catch (e) {
    record('8. POST /api/affiliate/portal', false, String(e));
  }

  // 9. POST /api/chat/leads -> 200
  try {
    const r = await req('/api/chat/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Smoke', phone: '0500000000', message: 'hi' }),
    });
    record('9. POST /api/chat/leads', r.status === 200, `status=${r.status}`);
  } catch (e) {
    record('9. POST /api/chat/leads', false, String(e));
  }

  console.log(`\n${passed}/9 passed`);
  process.exit(failed === 0 ? 0 : 1);
}

main();
