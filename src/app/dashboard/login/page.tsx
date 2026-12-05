'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    setLoading(false);
    if (res.ok) router.push('/dashboard'); else setErr('كلمة المرور غير صحيحة');
  }
  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-gray-100">
        <div className="flex items-center justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white">
            <ShieldCheck size={28} />
          </div>
        </div>
        <h1 className="text-2xl font-extrabold text-center mb-1">لوحة التحكم</h1>
        <p className="text-sm text-gray-500 text-center mb-6">تسجيل دخول المدير</p>
        <div className="relative mb-3">
          <Lock size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} className="w-full border rounded-xl pr-10 pl-3 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="كلمة المرور" />
        </div>
        {err && <p className="text-red-500 text-sm mb-3">{err}</p>}
        <button disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 rounded-xl hover:opacity-90 disabled:opacity-50">
          {loading ? 'جارٍ الدخول...' : 'دخول'}
        </button>
      </form>
    </div>
  );
}
