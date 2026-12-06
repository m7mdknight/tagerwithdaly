'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type CartItem = { id: any; title: string; price: any; qty: number; image?: string };

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);

  const read = () => {
    try {
      const raw = localStorage.getItem('tager_cart');
      const arr = raw ? JSON.parse(raw) : [];
      setItems(Array.isArray(arr) ? arr : []);
    } catch { setItems([]); }
  };

  useEffect(() => {
    read();
    const onStorage = () => read();
    window.addEventListener('storage', onStorage);
    const t = setInterval(read, 1000);
    const onOpen = () => { read(); setOpen(true); };
    window.addEventListener('open-cart-drawer', onOpen);
    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(t);
      window.removeEventListener('open-cart-drawer', onOpen);
    };
  }, []);

  const write = (next: CartItem[]) => {
    setItems(next);
    localStorage.setItem('tager_cart', JSON.stringify(next));
    window.dispatchEvent(new Event('storage'));
  };

  const inc = (i: number) => { const n = [...items]; n[i].qty = (n[i].qty || 1) + 1; write(n); };
  const dec = (i: number) => { const n = [...items]; n[i].qty = Math.max(1, (n[i].qty || 1) - 1); write(n); };
  const remove = (i: number) => { const n = items.filter((_, idx) => idx !== i); write(n); };

  const total = items.reduce((s, it) => s + (Number(it.price) || 0) * (it.qty || 1), 0);
  const freeShipThreshold = 500;
  const progress = Math.min(100, (total / freeShipThreshold) * 100);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside dir="rtl" className="absolute top-0 left-0 h-full w-80 max-w-[90vw] bg-zinc-900 border-r border-amber-500/30 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-amber-500/20">
              <h2 className="text-amber-400 font-bold text-lg">سلة التسوق</h2>
              <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white text-xl">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 && <div className="text-white/50 text-center mt-10">السلة فارغة</div>}
              {items.map((it, i) => (
                <div key={i} className="flex gap-3 bg-white/5 rounded-xl p-2">
                  {it.image && <img src={it.image} alt="" className="w-16 h-16 object-cover rounded-lg" />}
                  <div className="flex-1">
                    <div className="font-bold text-sm">{it.title}</div>
                    <div className="text-amber-400 text-sm">{it.price} EGP</div>
                    <div className="flex items-center gap-2 mt-1">
                      <button onClick={() => dec(i)} className="w-7 h-7 bg-white/10 rounded">-</button>
                      <span>{it.qty || 1}</span>
                      <button onClick={() => inc(i)} className="w-7 h-7 bg-white/10 rounded">+</button>
                      <button onClick={() => remove(i)} className="ml-auto text-red-400 text-xs">حذف</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-amber-500/20 space-y-3">
              <div>
                <div className="text-xs text-white/60 mb-1">شحن مجاني عند {freeShipThreshold} EGP</div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="flex justify-between font-bold">
                <span>الإجمالي</span>
                <span className="text-amber-400">{total.toFixed(2)} EGP</span>
              </div>
              <Link href="/checkout" onClick={() => setOpen(false)} className="block w-full text-center bg-amber-500 text-black font-bold py-2 rounded-xl">إتمام الطلب</Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
export function openCartDrawer() { if (typeof window !== 'undefined') window.dispatchEvent(new Event('open-cart-drawer')); }
