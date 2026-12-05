'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function StoreHeader() {
  const [count, setCount] = useState(0);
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
    { href: '/checkout', label: 'الدفع' },
    { href: '/affiliate', label: 'التسويق' },
    { href: '/dashboard', label: 'لوحة التحكم' },
  ];
  return (
    <header dir="rtl" className="sticky top-0 z-50 bg-black/90 backdrop-blur border-b border-amber-500/30">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-extrabold text-amber-400 tracking-wide">TagerWithDaly</Link>
        <nav className="hidden md:flex gap-6">
          {links.map(l => <Link key={l.href} href={l.href} className="text-sm text-white/80 hover:text-amber-400 transition">{l.label}</Link>)}
        </nav>
        <Link href="/checkout" className="relative text-white">
          <span className="text-2xl">🛒</span>
          {count > 0 && <span className="absolute -top-2 -right-2 bg-amber-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{count}</span>}
        </Link>
      </div>
    </header>
  );
}
