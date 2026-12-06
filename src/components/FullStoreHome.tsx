'use client';
import { useState } from 'react';
import Link from 'next/link';
import StoreHeader from './StoreHeader';
import ChatBotWidget from './ChatBotWidget';
import MobileBottomNav from './MobileBottomNav';
import { LiveViewersBadge, LiveFakeOrdersPopup } from './LiveConversionBoosters';

export default function FullStoreHome({ settings, product, categories, products, branches, landingPages }: any) {
  const [q, setQ] = useState('');
  const addToCart = (p: any) => {
    try {
      const raw = localStorage.getItem('tager_cart');
      const cart = raw ? JSON.parse(raw) : [];
      cart.push({ id: p.id, title: p.title, price: p.price, qty: 1, image: (p.images || [])[0] });
      localStorage.setItem('tager_cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('storage'));
    } catch {}
  };
  const filtered = (products || []).filter((p: any) => !q || (p.title || '').toLowerCase().includes(q.toLowerCase()));
  const shown = filtered.slice(0, 12);
  return (
    <div dir="rtl" className="min-h-screen bg-black text-white pb-20 md:pb-0">
      <StoreHeader />
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-900/40 via-black/60 to-black" />
        <div className="relative text-center px-4">
          <h1 className="text-5xl md:text-7xl font-black text-amber-400">{settings?.storeName || 'TagerWithDaly'}</h1>
          <p className="mt-4 text-xl text-white/80">{settings?.tagline || 'متجرك المتكامل'}</p>
          <div className="mt-6"><LiveViewersBadge /></div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {['توصيل سريع', 'دفع آمن', 'ضمان جودة', 'دعم 24/7'].map((t) => (
            <div key={t} className="bg-white/5 border border-amber-500/20 rounded-xl p-3 text-center text-sm">{t}</div>
          ))}
        </div>
      </section>
      <section id="categories" className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-amber-400 mb-6">الأقسام</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(categories || []).map((c: any) => (
            <Link key={c.id} href={`/categories/${c.slug}`} className="bg-white/5 border border-amber-500/20 rounded-2xl p-6 text-center hover:border-amber-400 transition">
              {c.imageUrl && <img src={c.imageUrl} className="w-full h-32 object-cover rounded-xl mb-3" />}
              <div className="font-bold">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6 gap-4">
          <h2 className="text-2xl font-bold text-amber-400">المنتجات المميزة</h2>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث..." className="bg-white/5 border border-amber-500/20 rounded-full px-4 py-1.5 text-sm text-white" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {shown.map((p: any) => {
            const oldPrice = p.compareAtPrice || p.oldPrice;
            const disc = oldPrice ? Math.round(((oldPrice - p.price) / oldPrice) * 100) : 0;
            return (
              <div key={p.id} className="bg-white/5 border border-amber-500/20 rounded-2xl p-4">
                <Link href={`/products/${p.slug}`}>
                  <div className="relative">
                    <img src={(p.images || [])[0] || 'https://placehold.co/400'} className="w-full h-40 object-cover rounded-xl" />
                    {disc > 0 && <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{disc}%</span>}
                  </div>
                  <div className="mt-2 font-bold">{p.title}</div>
                  <div className="text-amber-400 font-black">{p.price} {settings?.currency}</div>
                </Link>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => addToCart(p)} className="flex-1 bg-amber-500 text-black font-bold py-2 rounded-xl text-sm">أضف للسلة</button>
                  <Link href={`/products/${p.slug}`} className="px-3 py-2 bg-white/10 rounded-xl text-sm">عرض</Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {(landingPages || []).length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-amber-400 mb-6">العروض</h2>
          <div className="flex gap-4 overflow-x-auto">
            {landingPages.map((lp: any) => (
              <Link key={lp.id} href={`/p/${lp.slug}`} className="shrink-0 w-72 bg-white/5 border border-amber-500/20 rounded-2xl p-4">
                <div className="font-bold">{lp.heroHeadline || lp.title || lp.slug}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-amber-400 mb-6">الفروع</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(branches || []).map((b: any) => (
            <Link key={b.id} href="/branches" className="bg-white/5 border border-amber-500/20 rounded-2xl p-4">
              <div className="font-bold">{b.name}</div>
              <div className="text-sm text-white/60">{b.governorate} — {b.address}</div>
            </Link>
          ))}
        </div>
      </section>
      {settings?.chatWidgetEnabled !== false && <ChatBotWidget settings={settings} product={product} />}
      <LiveFakeOrdersPopup products={products} />
      <MobileBottomNav />
    </div>
  );
}
