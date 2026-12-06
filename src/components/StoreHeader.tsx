'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import CartDrawer from './CartDrawer';

export default function StoreHeader() {
  const [count, setCount] = useState(0);
  const [q, setQ] = useState('');
  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem('tager_cart');
        const items = raw ? JSON.parse(raw) : [];
        setCount(Array.isArray(items) ? items.reduce((s:any,i:any)=>s+(i.qty||1),0) : 0);
      } catch { setCount(0); }
    };
    read();
    window.addEventListener('storage', read);
    const t = setInterval(read, 1000);
    return () => { window.removeEventListener('storage', read); clearInterval(t); };
  }, []);
  const links = [
    { href: '/', label: 'الرئيسية' },
    { href: '/branches', label: 'الفروع' },
    { href: '/dashboard', label: 'لوحة التحكم' },
  ];
  return (
    <>
      <CartDrawer />
      <header dir="rtl" className="sticky top-0 z-50 bg-black/90 backdrop-blur border-b border-amber-500/30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-xl font-extrabold text-amber-400 tracking-wide shrink-0">TagerWithDaly</Link>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث عن منتج..." className="flex-1 bg-white/5 border border-amber-500/20 rounded-full px-4 py-1.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-amber-400" />
          <nav className="hidden md:flex gap-6">
            {links.map(l => <Link key={l.href} href={l.href} className="text-sm text-white/80 hover:text-amber-400 transition">{l.label}</Link>)}
          </nav>
          <button onClick={() => window.dispatchEvent(new Event('open-cart-drawer'))} className="relative text-white">
            <span className="text-2xl">🛒</span>
            {count > 0 && <span className="absolute -top-2 -right-2 bg-amber-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{count}</span>}
          </button>
        </div>
      </header>
    </>
  );
}
