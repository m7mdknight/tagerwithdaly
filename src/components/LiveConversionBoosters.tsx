'use client';
import { useEffect, useState } from 'react';

export function LiveViewersBadge({ min = 12, max = 48 }: { min?: number; max?: number }) {
  const [count, setCount] = useState(Math.floor((min + max) / 2));
  useEffect(() => {
    const tick = () => {
      setCount((c) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.min(max, Math.max(min, c + delta));
      });
    };
    const t = setInterval(tick, 7000);
    return () => clearInterval(t);
  }, [min, max]);
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-sm">
      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
      🔥 {count} شخص يشاهدون هذا المتجر الآن
    </div>
  );
}

const NAMES = ['كريم', 'أحمد', 'سارة', 'فاطمة', 'محمد', 'نور', 'ياسين', 'ليلى'];
const GOVS = ['الإسكندرية', 'القاهرة', 'الجيزة', 'المنصورة', 'أسوان', 'السويس', 'طنطا'];
const TIMES = ['منذ دقيقة', 'منذ 2 دقيقة', 'منذ 3 دقائق'];

export function LiveFakeOrdersPopup({ products = [] }: { products?: any[] }) {
  const [show, setShow] = useState(false);
  const [data, setData] = useState({ name: '', gov: '', product: '', time: '' });

  useEffect(() => {
    const fire = () => {
      const name = NAMES[Math.floor(Math.random() * NAMES.length)];
      const gov = GOVS[Math.floor(Math.random() * GOVS.length)];
      const prod = products.length ? (products[Math.floor(Math.random() * products.length)]?.title || 'منتج') : 'منتج';
      const time = TIMES[Math.floor(Math.random() * TIMES.length)];
      setData({ name, gov, product: prod, time });
      setShow(true);
      setTimeout(() => setShow(false), 6000);
    };
    const t = setInterval(fire, 18000);
    const first = setTimeout(fire, 4000);
    return () => { clearInterval(t); clearTimeout(first); };
  }, [products]);

  if (!show) return null;
  return (
    <div dir="rtl" className="fixed bottom-20 left-4 z-30 bg-zinc-900/95 backdrop-blur border border-amber-500/30 rounded-2xl shadow-2xl p-3 max-w-xs">
      <button onClick={() => setShow(false)} className="absolute top-1 left-2 text-white/50 hover:text-white text-xs">✕</button>
      <div className="flex items-center gap-2">
        <span className="text-2xl">🛒</span>
        <div>
          <div className="text-sm font-bold">{data.name} من {data.gov} طلب الآن</div>
          <div className="text-xs text-white/60">{data.product} — {data.time}</div>
          <div className="text-[10px] text-green-400 mt-0.5">✓ طلب موثق</div>
        </div>
      </div>
    </div>
  );
}
