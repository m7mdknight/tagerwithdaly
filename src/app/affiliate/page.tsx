'use client';

import { useState } from 'react';

type PayoutMethod = 'Vodafone Cash' | 'InstaPay';

interface Affiliate {
  code: string;
  name: string;
  phone: string;
  clicks: number;
  ordersCount: number;
  deliveredCount: number;
  totalEarned: number;
  pendingBalance: number;
  referredOrders: { id: string; status: string; amount: number }[];
  payouts: { id: string; amount: number; method: string; status: string; date: string }[];
}

interface LoginResponse {
  ok: boolean;
  affiliate?: Affiliate;
  error?: string;
}

export default function AffiliatePortalPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('Vodafone Cash');
  const [payoutDetails, setPayoutDetails] = useState('');
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function login() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/affiliate/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', identifier, pin }),
      });
      const data = (await res.json()) as LoginResponse;
      if (!res.ok || !data.ok || !data.affiliate) {
        setError(data.error ?? 'فشل تسجيل الدخول');
        return;
      }
      setAffiliate(data.affiliate);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطأ غير معروف');
    } finally {
      setLoading(false);
    }
  }

  async function register() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/affiliate/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          name,
          phone,
          code,
          pin,
          payoutMethod,
          payoutDetails,
        }),
      });
      const data = (await res.json()) as LoginResponse;
      if (!res.ok || !data.ok || !data.affiliate) {
        setError(data.error ?? 'فشل التسجيل');
        return;
      }
      setAffiliate(data.affiliate);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطأ غير معروف');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setAffiliate(null);
    setIdentifier('');
    setPin('');
  }

  function copyLink() {
    if (!affiliate) return;
    const link = `${window.location.origin}/?ref=${affiliate.code}`;
    navigator.clipboard.writeText(link).catch(() => {});
  }

  if (affiliate) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">بوابة الشريك</h1>
            <button onClick={logout} className="px-4 py-2 rounded-lg bg-red-500 text-white">
              تسجيل الخروج
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <Kpi label="النقرات" value={affiliate.clicks} />
            <Kpi label="الطلبات" value={affiliate.ordersCount} />
            <Kpi label="المسلّمة" value={affiliate.deliveredCount} />
            <Kpi label="إجمالي المكتسب" value={`${affiliate.totalEarned} EGP`} />
            <Kpi label="الرصيد المعلق" value={`${affiliate.pendingBalance} EGP`} />
          </div>
          <button onClick={copyLink} className="mb-6 px-4 py-2 rounded-lg bg-blue-600 text-white">
            نسخ رابط الإحالة
          </button>
          <h2 className="text-xl font-semibold mb-2">الطلبات المُحالة</h2>
          <table className="w-full bg-white rounded-xl shadow mb-6">
            <thead>
              <tr>
                <th className="p-2 text-right">المعرف</th>
                <th className="p-2 text-right">الحالة</th>
                <th className="p-2 text-right">المبلغ</th>
              </tr>
            </thead>
            <tbody>
              {affiliate.referredOrders.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="p-2">{o.id}</td>
                  <td className="p-2">{o.status}</td>
                  <td className="p-2">{o.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2 className="text-xl font-semibold mb-2">المدفوعات</h2>
          <table className="w-full bg-white rounded-xl shadow">
            <thead>
              <tr>
                <th className="p-2 text-right">المعرف</th>
                <th className="p-2 text-right">المبلغ</th>
                <th className="p-2 text-right">الطريقة</th>
                <th className="p-2 text-right">الحالة</th>
                <th className="p-2 text-right">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {affiliate.payouts.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="p-2">{p.id}</td>
                  <td className="p-2">{p.amount}</td>
                  <td className="p-2">{p.method}</td>
                  <td className="p-2">{p.status}</td>
                  <td className="p-2">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-6">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab('login')}
            className={`flex-1 py-2 rounded-lg ${tab === 'login' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
          >
            تسجيل الدخول
          </button>
          <button
            onClick={() => setTab('register')}
            className={`flex-1 py-2 rounded-lg ${tab === 'register' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
          >
            إنشاء حساب
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        {tab === 'login' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void login();
            }}
            className="space-y-3"
          >
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full border rounded-lg p-3"
              placeholder="الرمز أو رقم الهاتف"
            />
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full border rounded-lg p-3"
              placeholder="الرمز السري"
            />
            <button disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg">
              {loading ? 'جارٍ...' : 'دخول'}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void register();
            }}
            className="space-y-3"
          >
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-lg p-3" placeholder="الاسم" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-lg p-3" placeholder="رقم الهاتف" />
            <input value={code} onChange={(e) => setCode(e.target.value)} className="w-full border rounded-lg p-3" placeholder="الرمز" />
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} className="w-full border rounded-lg p-3" placeholder="الرمز السري" />
            <select value={payoutMethod} onChange={(e) => setPayoutMethod(e.target.value as PayoutMethod)} className="w-full border rounded-lg p-3">
              <option value="Vodafone Cash">Vodafone Cash</option>
              <option value="InstaPay">InstaPay</option>
            </select>
            <input value={payoutDetails} onChange={(e) => setPayoutDetails(e.target.value)} className="w-full border rounded-lg p-3" placeholder="تفاصيل الدفع" />
            <button disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg">
              {loading ? 'جارٍ...' : 'تسجيل'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-lg font-bold">{value}</div>
    </div>
  );
}
