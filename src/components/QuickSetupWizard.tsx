'use client';
import { useState } from 'react';

const NICHES = [
  { id: 'fashion', label: 'أزياء', emoji: '👗' },
  { id: 'electronics', label: 'إلكترونيات', emoji: '📱' },
  { id: 'beauty', label: 'تجميل', emoji: '💄' },
  { id: 'home', label: 'منزل', emoji: '🏠' },
  { id: 'luxury', label: 'فاخر', emoji: '💎' },
];

export default function QuickSetupWizard({ open, onClose, settings, product, onSaved }: { open: boolean; onClose: () => void; settings: any; product: any; onSaved: () => Promise<void> }) {
  const [step, setStep] = useState(1);
  const [s, setS] = useState<any>({ ...settings });
  const [p, setP] = useState<any>({ ...product });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  if (!open) return null;

  function genBundles() {
    const price = Number(p.price) || 0;
    setP((prev: any) => ({
      ...prev,
      bundles: [
        { qty: 1, label: 'باقة 1', price: price },
        { qty: 2, label: 'باقة 2', price: Math.round(price * 2 * 0.9) },
        { qty: 3, label: 'باقة 3', price: Math.round(price * 3 * 0.8), freeShipping: true },
      ],
    }));
  }

  async function save() {
    setSaving(true);
    await fetch('/api/dashboard/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
    await fetch('/api/dashboard/product', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
    await onSaved();
    setSaving(false);
    setStep(4);
  }

  async function copy(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" dir="rtl">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between mb-4">
          <h2 className="text-xl font-bold">إعداد سريع 60 ثانية</h2>
          <button onClick={onClose} className="text-gray-500">✕</button>
        </div>
        <div className="flex gap-2 mb-4">
          {[1, 2, 3, 4].map(n => <div key={n} className={`h-2 flex-1 rounded ${step >= n ? 'bg-blue-600' : 'bg-gray-200'}`} />)}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <input className="w-full border p-2 rounded" placeholder="اسم المتجر" value={s.storeName || ''} onChange={(e: any) => setS({ ...s, storeName: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="رقم واتساب" value={s.whatsappNumber || ''} onChange={(e: any) => setS({ ...s, whatsappNumber: e.target.value })} />
            <div className="grid grid-cols-5 gap-2">
              {NICHES.map(n => (
                <button key={n.id} onClick={() => setS({ ...s, niche: n.id })} className={`border rounded p-3 text-center ${s.niche === n.id ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}>
                  <div className="text-2xl">{n.emoji}</div>
                  <div className="text-xs">{n.label}</div>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="bg-blue-600 text-white px-4 py-2 rounded">التالي</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <input className="w-full border p-2 rounded" placeholder="عنوان المنتج" value={p.title || ''} onChange={(e: any) => setP({ ...p, title: e.target.value })} />
            <input type="number" className="w-full border p-2 rounded" placeholder="السعر (EGP)" value={p.price || ''} onChange={(e: any) => setP({ ...p, price: Number(e.target.value) })} />
            <input className="w-full border p-2 rounded" placeholder="رابط الصورة الرئيسية" value={p.mainImage || ''} onChange={(e: any) => setP({ ...p, mainImage: e.target.value })} />
            <button onClick={genBundles} className="bg-purple-600 text-white px-4 py-2 rounded">توليد 3 باقات تلقائياً</button>
            {p.bundles && <div className="text-sm text-gray-600">{p.bundles.length} باقات تم إنشاؤها</div>}
            <div className="flex gap-2">
              <button onClick={() => setStep(1)} className="px-4 py-2 rounded border">رجوع</button>
              <button onClick={() => setStep(3)} className="bg-blue-600 text-white px-4 py-2 rounded">التالي</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <input type="number" className="w-full border p-2 rounded" placeholder="شحن القاهرة" value={s.cairoShipping ?? ''} onChange={(e: any) => setS({ ...s, cairoShipping: Number(e.target.value) })} />
            <input type="number" className="w-full border p-2 rounded" placeholder="شحن المحافظات" value={s.otherGovShipping ?? ''} onChange={(e: any) => setS({ ...s, otherGovShipping: Number(e.target.value) })} />
            <input className="w-full border p-2 rounded" placeholder="Meta Pixel ID (اختياري)" value={s.metaPixelId || ''} onChange={(e: any) => setS({ ...s, metaPixelId: e.target.value })} />
            <div className="flex gap-2">
              <button onClick={() => setStep(2)} className="px-4 py-2 rounded border">رجوع</button>
              <button onClick={save} disabled={saving} className="bg-green-600 text-white px-4 py-2 rounded">{saving ? 'جاري الحفظ...' : 'حفظ وإطلاق!'}</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <h3 className="font-bold">تم الحفظ! انسخ الروابط:</h3>
            {[
              { key: 'store', label: 'رابط المتجر', url: `${origin}/` },
              { key: 'manychat', label: 'رابط ManyChat Smart Pre-fill', url: `${origin}/?name={{first_name}}&phone={{phone}}&utm_source=manychat` },
              { key: 'affiliate', label: 'رابط بوابة المسوقين', url: `${origin}/affiliate` },
            ].map(l => (
              <div key={l.key} className="flex items-center gap-2 border p-2 rounded">
                <span className="flex-1 text-sm truncate">{l.label}: {l.url}</span>
                <button onClick={() => copy(l.url, l.key)} className="bg-blue-600 text-white px-3 py-1 rounded text-sm">{copied === l.key ? 'تم النسخ' : 'نسخ'}</button>
              </div>
            ))}
            <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded">إغلاق</button>
          </div>
        )}
      </div>
    </div>
  );
}
