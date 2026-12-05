'use client';
import { useEffect, useState } from 'react';

const GOVERNORATES = ['القاهرة','الجيزة','الإسكندرية'];

export default function CheckoutPage() {
  const [cart, setCart] = useState<any[]>([]);
  const [mode, setMode] = useState<'delivery'|'pickup'>('delivery');
  const [branch, setBranch] = useState('');
  const [form, setForm] = useState({ customerName:'', phone:'', governorate:'القاهرة', address:'', notes:'' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<any>(null);
  useEffect(() => {
    try { const raw = localStorage.getItem('tager_cart'); setCart(raw ? JSON.parse(raw) : []); } catch {}
  }, []);
  const total = cart.reduce((s,i)=>s + (i.price||0)*(i.qty||1),0);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ customerName: form.customerName, phone: form.phone, governorate: form.governorate, address: mode==='pickup' ? `استلام من فرع: ${branch}` : form.address, notes: form.notes, bundleLabel: cart.map(i=>i.title).join(', '), qty: cart.reduce((s,i)=>s+(i.qty||1),0), subtotal: total, shipping: 0, total }) });
      const data = await res.json();
      if (data.ok) { localStorage.removeItem('tager_cart'); setCart([]); setDone(data); }
    } finally { setSubmitting(false); }
  }
  return (
    <div dir="rtl" className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold text-amber-400 mb-6">إتمام الطلب</h1>
      {done ? <div className="bg-white/5 p-6 rounded-2xl">تم الطلب! {done.orderNumber}</div> : (
        <form onSubmit={submit} className="max-w-2xl space-y-3">
          <div className="flex gap-2">
            <button type="button" onClick={()=>setMode('delivery')} className={`px-4 py-2 rounded-xl ${mode==='delivery'?'bg-amber-500 text-black':'bg-white/10'}`}>توصيل</button>
            <button type="button" onClick={()=>setMode('pickup')} className={`px-4 py-2 rounded-xl ${mode==='pickup'?'bg-amber-500 text-black':'bg-white/10'}`}>استلام من فرع</button>
          </div>
          {mode==='pickup' && <input placeholder="اسم الفرع" value={branch} onChange={e=>setBranch(e.target.value)} className="w-full bg-white/10 p-3 rounded-xl" />}
          <input required placeholder="الاسم" value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})} className="w-full bg-white/10 p-3 rounded-xl" />
          <input required placeholder="الهاتف" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="w-full bg-white/10 p-3 rounded-xl" />
          {mode==='delivery' && <>
            <select value={form.governorate} onChange={e=>setForm({...form,governorate:e.target.value})} className="w-full bg-white/10 p-3 rounded-xl">{GOVERNORATES.map(g=><option key={g}>{g}</option>)}</select>
            <input required placeholder="العنوان" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="w-full bg-white/10 p-3 rounded-xl" />
          </>}
          <textarea placeholder="ملاحظات" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} className="w-full bg-white/10 p-3 rounded-xl" />
          <div className="font-bold">الإجمالي: {total} EGP</div>
          <button disabled={submitting} className="w-full bg-amber-500 text-black font-bold py-3 rounded-xl">{submitting?'...':'تأكيد الطلب (COD)'}</button>
        </form>
      )}
    </div>
  );
}
