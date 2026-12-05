'use client';
import { useEffect, useState } from 'react';
import { ShoppingBag, Truck, ShieldCheck, RotateCcw, Star, MessageCircle } from 'lucide-react';
import ChatBotWidget from './ChatBotWidget';
type Settings = any;
type Product = any;
const GOVERNORATES = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','الشرقية','المنوفية','القليوبية','البحيرة','الغربية','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح','شمال سيناء','جنوب سيناء'];
const DEFAULT_BLOCKS = ['announcement','hero','trust','features','bundles','order_form','reviews','faq'];

function radiusPx(r: string) { return r === 'rounded-lg' ? 8 : r === 'rounded-3xl' ? 24 : 16; }

export default function StorefrontClient({ settings, product, onPrefillPhone }: { settings: Settings; product: Product; onPrefillPhone?: (phone: string) => void }) {
  const [selectedBundle, setSelectedBundle] = useState(0);
  const [imageIdx, setImageIdx] = useState(0);
  const [form, setForm] = useState({ customerName: '', phone: '', governorate: 'القاهرة', address: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [thankYou, setThankYou] = useState<any>(null);
  const [countdown, setCountdown] = useState((product?.countdownMinutes ?? 45) * 60);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [orderBump, setOrderBump] = useState(false);
  const [socialProofIdx, setSocialProofIdx] = useState(0);
  const [abandonedSent, setAbandonedSent] = useState(false);
  const [upsellAccepted, setUpsellAccepted] = useState(false);

  const theme = settings?.themeConfig || {};
  const primary = theme.primaryColor || settings?.primaryColor || '#2563eb';
  const bgColor = theme.bgColor || '#f9fafb';
  const radius = radiusPx(theme.borderRadius || 'rounded-2xl');
  const btnStyle = theme.buttonStyle === 'gradient' ? `linear-gradient(135deg, ${primary}, #7c3aed)` : primary;

  useEffect(() => {
    (window as any).__matagerTrack?.('ViewContent', { value: product?.price }, undefined);
    const params = new URLSearchParams(window.location.search);
    setForm(f => ({
      ...f,
      customerName: params.get('name') || f.customerName,
      phone: params.get('phone') || f.phone,
      governorate: params.get('gov') || f.governorate,
    }));
    // affiliate ref capture
    const ref = params.get('ref');
    if (ref) {
      const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem('matager_ref', JSON.stringify({ code: ref, expiry }));
      fetch('/api/affiliate/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: ref }) }).catch(() => {});
    } else {
      try {
        const raw = localStorage.getItem('matager_ref');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.expiry < Date.now()) localStorage.removeItem('matager_ref');
        }
      } catch {}
    }
  }, [product]);

  useEffect(() => {
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  function getRefCode(): string | undefined {
    try {
      const raw = localStorage.getItem('matager_ref');
      if (!raw) return undefined;
      const parsed = JSON.parse(raw);
      if (parsed.expiry < Date.now()) { localStorage.removeItem('matager_ref'); return undefined; }
      return parsed.code;
    } catch { return undefined; }
  }

  const bundle = (product?.bundles || [])[selectedBundle] || { qty: 1, price: product?.price, label: '1x' };
  const subtotal = bundle.price;
  const freeShip = !!bundle.freeShipping || subtotal >= (settings?.freeShippingThreshold ?? 1000);
  const isCairo = ['القاهرة','الجيزة'].includes(form.governorate);
  const shipping = freeShip ? 0 : (isCairo ? (settings?.cairoShipping ?? 50) : (settings?.otherGovShipping ?? 75));
  const total = subtotal + shipping;
  const grandTotal = total + (orderBump ? 99 : 0);
  const cities = ['القاهرة','الجيزة','الإسكندرية','البصرة'];
  useEffect(() => {
    const t = setInterval(() => setSocialProofIdx((p) => (p + 1) % cities.length), 4000);
    return () => clearInterval(t);
  }, []);
  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const params = new URLSearchParams(window.location.search);
    try {
      (window as any).__matagerTrack?.('InitiateCheckout', { value: total }, eventId);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName,
          phone: form.phone,
          governorate: form.governorate,
          address: form.address,
          notes: form.notes,
          bundleId: bundle.id,
          qty: bundle.qty,
          subtotal,
          shipping,
          total,
          utmSource: params.get('utm_source') || undefined,
          utmCampaign: params.get('utm_campaign') || undefined,
          eventId,
          affiliateCode: getRefCode(),
        }),
      });
      const data = await res.json();
      if (data.ok) {
        (window as any).__matagerTrack?.('Purchase', { value: data.total }, data.eventId);
        setThankYou(data);
      }
    } finally {
      setSubmitting(false);
    }
  }
  const images = product?.images || [];
  const discount = product?.compareAtPrice ? Math.round((1 - (product.price / product.compareAtPrice)) * 100) : 0;
  const waLink = `https://wa.me/${settings?.whatsappNumber}?text=${encodeURIComponent(`طلب ${thankYou?.orderNumber}`)}`;
  const manychatLink = settings?.manychatRefUrl;

  const blocks: { id: string; visible: boolean }[] = settings?.pageBlocks?.length ? settings.pageBlocks : DEFAULT_BLOCKS.map(id => ({ id, visible: true }));

  function renderSection(id: string) {
    switch (id) {
      case 'announcement':
        return <div className="bg-red-600 text-white text-center py-2 text-sm font-bold">🔥 عرض لفترة محدودة — خصم {discount}% + شحن مجاني للطلب المزدوج</div>;
      case 'hero':
        return (
          <main className="max-w-5xl mx-auto px-4 py-6 pb-24 md:pb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <div className="relative">
                  <img src={images[imageIdx] || 'https://placehold.co/600x600'} alt={product?.title} className="w-full shadow" style={{ borderRadius: radius }} />
                  {discount > 0 && <span className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">-{discount}%</span>}
                </div>
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {images.map((img: string, i: number) => (
                    <img key={i} src={img} onClick={() => setImageIdx(i)} className={`w-16 h-16 object-cover cursor-pointer border-2 ${i === imageIdx ? 'border-blue-600' : 'border-transparent'}`} style={{ borderRadius: radius / 2 }} />
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 mt-3">
                  {Array.from({ length: 5 }).map((_, k) => <Star key={k} size={16} className="text-yellow-400 fill-yellow-400" />)}
                  <span className="text-sm text-gray-500 mr-2">(127 تقييم)</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold">{product?.title}</h1>
                <p className="text-gray-600 mt-1">{product?.subtitle}</p>
                <div className="mt-3">
                  <span className="text-3xl font-black" style={{ color: primary }}>{product?.price} {settings?.currency}</span>
                  {product?.compareAtPrice && <span className="line-through text-gray-400 mr-2">{product.compareAtPrice} {settings?.currency}</span>}
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
                  <div className="flex flex-col items-center bg-white p-2 shadow-sm" style={{ borderRadius: radius / 2 }}><Truck size={18} style={{ color: primary }} /> شحن 24-48h</div>
                  <div className="flex flex-col items-center bg-white p-2 shadow-sm" style={{ borderRadius: radius / 2 }}><ShieldCheck size={18} style={{ color: primary }} /> دفع عند الاستلام</div>
                  <div className="flex flex-col items-center bg-white p-2 shadow-sm" style={{ borderRadius: radius / 2 }}><RotateCcw size={18} style={{ color: primary }} /> استبدال مجاني</div>
                </div>
                <div className="mt-5 space-y-2">
                  <h3 className="font-bold">اختر الباقة:</h3>
                  {(product?.bundles || []).map((b: any, i: number) => {
                    const savings = product?.compareAtPrice ? (product.compareAtPrice * b.qty - b.price) : 0;
                    return (
                      <button key={b.id} onClick={() => setSelectedBundle(i)}
                        className={`w-full text-right p-3 border-2 flex justify-between items-center ${i === selectedBundle ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'}`}
                        style={{ borderRadius: radius }}>
                        <div className="font-bold">{b.label} {b.badge && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full mr-2">{b.badge}</span>}</div>
                        {savings > 0 && <div className="text-xs text-green-600">وفّر {savings} {settings?.currency}</div>}
                        <div className="font-black">{b.price} {settings?.currency}</div>
                      </button>
                    );
                  })}
                </div>
                <ul className="mt-4 space-y-1 text-sm">
                  {(product?.features || []).map((f: string, i: number) => (
                    <li key={i} className="flex items-center gap-2"><span className="text-green-500">✓</span>{f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </main>
        );
      case 'trust':
        return null;
      case 'features':
        return null;
      case 'bundles':
        return null;
      case 'order_form':
        return (
          <section id="order-form" className="max-w-5xl mx-auto px-4 mt-8 bg-white shadow p-5" style={{ borderRadius: radius }}>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><ShoppingBag size={20} /> أكمل طلبك الآن</h2>
            <form onSubmit={submit} className="grid md:grid-cols-2 gap-3">
              <input required placeholder="الاسم الكامل" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="border px-3 py-2" style={{ borderRadius: radius / 2 }} />
              <input required placeholder="رقم الهاتف" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} onBlur={() => {
                if (form.phone.replace(/\D/g, '').length >= 10 && !abandonedSent) {
                  setAbandonedSent(true);
                  fetch('/api/chat/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.customerName || 'زائر', phone: form.phone, notes: 'abandoned_checkout' }) }).catch(() => {});
                }
              }} className="border px-3 py-2" style={{ borderRadius: radius / 2 }} />
              <select value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} className="border px-3 py-2" style={{ borderRadius: radius / 2 }}>
                {GOVERNORATES.map((g) => <option key={g}>{g}</option>)}
              </select>
              <input required placeholder="العنوان بالتفصيل" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="border px-3 py-2" style={{ borderRadius: radius / 2 }} />
              <textarea placeholder="ملاحظات (اختياري)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="border px-3 py-2 md:col-span-2" style={{ borderRadius: radius / 2 }} />
              <div className="md:col-span-2 flex items-center gap-2 bg-amber-50 border border-amber-200 p-3" style={{ borderRadius: radius / 2 }}>
                <input type="checkbox" id="bump" checked={orderBump} onChange={(e) => setOrderBump(e.target.checked)} />
                <label htmlFor="bump" className="text-sm font-bold">+ أضف تغليف هدايا فاخر وضمان إضافي — 99 جنيه فقط</label>
              </div>
              <div className="md:col-span-2 flex justify-between items-center bg-gray-50 p-3" style={{ borderRadius: radius / 2 }}>
                <span className="font-bold">الإجمالي:</span>
                <span className="text-xl font-black" style={{ color: primary }}>{grandTotal} {settings?.currency}</span>
              </div>
              <button disabled={submitting} type="submit" className="md:col-span-2 text-white font-bold py-3 disabled:opacity-50" style={{ background: btnStyle, borderRadius: radius }}>
                {submitting ? 'جارٍ الإرسال...' : 'تأكيد الطلب (الدفع عند الاستلام)'}
              </button>
            </form>
          </section>
        );
      case 'reviews':
        return (
          <section className="max-w-5xl mx-auto px-4 mt-8">
            <h2 className="text-xl font-bold mb-3">آراء العملاء</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {(product?.reviews || []).map((r: any, i: number) => (
                <div key={i} className="bg-white p-4 shadow-sm" style={{ borderRadius: radius }}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600">{r.name?.[0]}</div>
                    <div>
                      <div className="font-bold text-sm">{r.name}</div>
                      <div className="text-xs text-gray-500">{r.city}</div>
                    </div>
                    <div className="mr-auto flex">
                      {Array.from({ length: r.rating || 5 }).map((_, k) => <Star key={k} size={14} className="text-yellow-400 fill-yellow-400" />)}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">{r.text}</p>
                </div>
              ))}
            </div>
          </section>
        );
      case 'faq':
        return (
          <section className="max-w-5xl mx-auto px-4 mt-8">
            <h2 className="text-xl font-bold mb-3">الأسئلة الشائعة</h2>
            <div className="space-y-2">
              {(product?.faqs || []).map((f: any, i: number) => (
                <div key={i} className="bg-white shadow-sm overflow-hidden" style={{ borderRadius: radius }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-right p-4 font-bold flex justify-between">
                    <span>{f.q}</span><span>{openFaq === i ? '−' : '+'}</span>
                  </button>
                  {openFaq === i && <p className="px-4 pb-4 text-sm text-gray-700">{f.a}</p>}
                </div>
              ))}
            </div>
          </section>
        );
      default:
        return null;
    }
  }

  return (
    <div dir="rtl" className="min-h-screen text-gray-900" style={{ backgroundColor: bgColor }}>
      {product?.showCountdown && (
        <div className="bg-gray-900 text-white text-center py-2 text-sm">
          ينتهي العرض خلال: <span className="font-mono font-bold text-yellow-400">{fmt(countdown)}</span>
        </div>
      )}
      {blocks.filter(b => b.visible).map(b => (
        <div key={b.id}>{renderSection(b.id)}</div>
      ))}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t p-3 z-40 flex gap-2">
        <a href="#order-form" className="flex-1 text-center text-white font-bold py-3" style={{ background: btnStyle, borderRadius: radius }}>اطلب الآن — {grandTotal} {settings?.currency}</a>
      </div>
      <div className="fixed bottom-4 left-4 bg-white shadow-lg rounded-xl p-3 text-xs z-40 max-w-xs">
        <div className="font-bold">أحمد من {cities[socialProofIdx]} طلب منذ دقيقتين</div>
        <div className="text-red-600 mt-1">متبقي 7 قطع فقط من هذا العرض!</div>
      </div>
      {thankYou && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
            <h3 className="text-xl font-bold text-green-600 mb-2">تم استلام طلبك! 🎉</h3>
            <p className="text-sm mb-1">رقم الطلب: <span className="font-bold">{thankYou.orderNumber}</span></p>
            <p className="text-sm mb-4">الإجمالي: {thankYou.total} {settings?.currency}</p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3 text-sm">
              <div className="font-bold mb-1">عرض خاص لمرة واحدة!</div>
              <div>أضف قطعة إضافية بخصم 40% بدون مصاريف شحن</div>
              <button onClick={() => setUpsellAccepted(true)} className="mt-2 bg-amber-500 text-white px-3 py-1 rounded-lg text-xs">{upsellAccepted ? 'تمت الإضافة ✓' : 'أضف الآن'}</button>
            </div>
            <a href={waLink} target="_blank" className="block bg-green-500 text-white font-bold py-2 rounded-xl mb-2">تأكيد عبر واتساب</a>
            {manychatLink && <a href={manychatLink} target="_blank" className="block bg-blue-500 text-white font-bold py-2 rounded-xl mb-2">متابعة عبر ManyChat</a>}
            <button onClick={() => setThankYou(null)} className="text-sm text-gray-500">إغلاق</button>
          </div>
        </div>
      )}
      {settings?.chatWidgetEnabled !== false && (
        <ChatBotWidget settings={settings} product={product} onPrefillPhone={(phone) => setForm(f => ({ ...f, phone }))} />
      )}
    </div>
  );
}
