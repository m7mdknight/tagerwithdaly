'use client';
import { useEffect, useState, FormEvent } from 'react';
import PageBuilder from '@/components/PageBuilder';
import QuickSetupWizard from '@/components/QuickSetupWizard';

type Order = { id: number; customerName?: string; phone?: string; governorate?: string; bundleLabel?: string; total?: number; status?: string; affiliateCode?: string; orderNumber?: string; qty?: number };
type Item = { id: number; name?: string; sku?: string; stockQty?: number; minStock?: number; costPerUnit?: number };
type Movement = { id: number; itemId?: number; type?: string; qtyChange?: number; reason?: string; createdAt?: string };
type Affiliate = { id: number; name?: string; phone?: string; code?: string; status?: string; clicks?: number; ordersCount?: number; totalEarned?: number; totalPaid?: number; pendingBalance?: number; commissionType?: string; commissionValue?: number };

export default function DashboardPage() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [tab, setTab] = useState<string>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState<string>('');
  const [settings, setSettings] = useState<any>({});
  const [product, setProduct] = useState<any>({});
  const [items, setItems] = useState<Item[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [accounting, setAccounting] = useState<any>({});
  const [expenses, setExpenses] = useState<any[]>([]);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [newItem, setNewItem] = useState<any>({ name: '', sku: '', stockQty: 0, minStock: 5, costPerUnit: 0 });
  const [newExpense, setNewExpense] = useState<any>({ category: 'ads', amount: 0, description: '' });
  const [newAff, setNewAff] = useState<any>({ name: '', phone: '', code: '', pin: '', commissionType: 'percent', commissionValue: 10, payoutMethod: 'cash', payoutDetails: '' });
  const [saving, setSaving] = useState<boolean>(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [branches, setBranches] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<any[]>([]);
  const [landingPages, setLandingPages] = useState<any[]>([]);
  const [newBranch, setNewBranch] = useState<any>({ name: '', slug: '', governorate: '', address: '', phone: '', workingHours: '', pickupEnabled: true });
  const [newCategory, setNewCategory] = useState<any>({ name: '', slug: '', imageUrl: '' });
  const [newProduct, setNewProduct] = useState<any>({ title: '', slug: '', categoryId: '', price: 0, compareAtPrice: 0, imageUrl: '', featured: false });
  const [newLanding, setNewLanding] = useState<any>({ title: '', slug: '', productId: '', templateId: '', heroHeadline: '', customPixelId: '', orderBumpPrice: 0 });
  const [simpleMode, setSimpleMode] = useState(true);
  const [testRes, setTestRes] = useState<any>(null);

  async function loadAll() {
    const r = await fetch('/api/dashboard/orders');
    if (r.status === 401) { window.location.href = '/dashboard/login'; return; }
    const d = await r.json(); setOrders(d.orders || []); setAuthorized(true);
    const s = await fetch('/api/dashboard/settings').then(x => x.json()); setSettings(s.settings || {});
    const p = await fetch('/api/dashboard/product').then(x => x.json()); setProduct(p.product || {});
    const inv = await fetch('/api/dashboard/inventory').then(x => x.json()); setItems(inv.items || []); setMovements(inv.movements || []);
    const acc = await fetch('/api/dashboard/accounting').then(x => x.json()); setAccounting(acc); setExpenses(acc.expenses || []);
    const af = await fetch('/api/dashboard/affiliates').then(x => x.json()); setAffiliates(af.affiliates || []);
    try { const b = await fetch('/api/dashboard/branches').then(x => x.json()); setBranches(b.branches || b || []); } catch {}
    try { const c = await fetch('/api/dashboard/categories').then(x => x.json()); setCategories(c.categories || c || []); } catch {}
    try { const cat = await fetch('/api/dashboard/catalog').then(x => x.json()); setCatalog(cat.catalog || cat.products || cat || []); } catch {}
    try { const lp = await fetch('/api/dashboard/landing-pages').then(x => x.json()); setLandingPages(lp.landingPages || lp || []); } catch {}
  }
  useEffect(() => { loadAll(); }, []);

  async function saveSettings() {
    setSaving(true);
    await fetch('/api/dashboard/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
    setSaving(false);
  }
  async function saveProduct() {
    await fetch('/api/dashboard/product', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(product) });
    alert('تم الحفظ');
  }
  async function updateStatus(id: number, status: string) {
    await fetch('/api/dashboard/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    setOrders(o => o.map(x => x.id === id ? { ...x, status } : x));
  }
  async function addItem() {
    await fetch('/api/dashboard/inventory', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newItem) });
    loadAll();
  }
  async function adjust(id: number, qtyChange: number) {
    await fetch('/api/dashboard/inventory', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'adjust', id, qtyChange, reason: 'adjustment' }) });
    loadAll();
  }
  async function updateItem(id: number, patch: any) {
    await fetch('/api/dashboard/inventory', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...patch }) });
    loadAll();
  }
  async function addExpense(e: FormEvent) {
    e.preventDefault();
    await fetch('/api/dashboard/accounting', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newExpense) });
    loadAll();
  }
  async function deleteExpense(id: number) {
    await fetch(`/api/dashboard/accounting?id=${id}`, { method: 'DELETE' });
    loadAll();
  }
  async function createAffiliate(e: FormEvent) {
    e.preventDefault();
    await fetch('/api/dashboard/affiliates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create_affiliate', ...newAff }) });
    loadAll();
  }
  async function toggleAffiliate(id: number, status: string) {
    await fetch('/api/dashboard/affiliates', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    loadAll();
  }
  async function recordPayout(affiliateId: number) {
    const amt = prompt('المبلغ:');
    if (!amt) return;
    await fetch('/api/dashboard/affiliates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'record_payout', affiliateId, amount: Number(amt), method: 'cash', reference: '' }) });
    loadAll();
  }
  async function testConn(endpoint: string) {
    const r = await fetch(endpoint, { method: 'POST' });
    setTestRes(await r.json());
  }

  if (authorized === null) return <div className="p-8">جاري التحميل...</div>;

  const filteredOrders = orders.filter((o) => !search || (o.customerName || '').includes(search) || (o.phone || '').includes(search));
  const lowStock = items.filter((i) => (i.stockQty ?? 0) <= (i.minStock ?? 0));

  const allSections = [
    { id: 'orders', label: 'الطلبات وKPIs' },
    { id: 'builder', label: 'بناء الصفحة' },
    { id: 'product', label: 'المنتج والباقات' },
    { id: 'warehouse', label: 'المستودع' },
    { id: 'accounting', label: 'المحاسبة' },
    { id: 'affiliates', label: 'المسوّقون' },
    { id: 'pixels', label: 'البيكسلات' },
    { id: 'store', label: 'المتجر وManyChat' },
    { id: 'branches', label: 'الفروع' },
    { id: 'catalog', label: 'الأقسام والكتالوج' },
    { id: 'landing', label: 'صفحات الهبوط' },
  ];
  const sections = simpleMode ? allSections.filter(s => ['orders','builder','product','store'].includes(s.id)) : allSections;

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-l p-4 hidden md:block">
        <h1 className="font-bold mb-4 text-xl tracking-tight">TagerWithDaly</h1>
        <div className="flex gap-2 mb-3">
          <button onClick={() => setSimpleMode(true)} className={`flex-1 px-2 py-1 rounded text-xs ${simpleMode ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>وضع المبتدئ</button>
          <button onClick={() => setSimpleMode(false)} className={`flex-1 px-2 py-1 rounded text-xs ${!simpleMode ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>الوضع الاحترافي</button>
        </div>
        <nav className="space-y-1">
          {sections.map(s => <button key={s.id} onClick={() => setTab(s.id)} className={`w-full text-right px-3 py-2 rounded ${tab === s.id ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}>{s.label}</button>)}
        </nav>
        <div className="mt-4 space-y-2">
          <button onClick={() => { navigator.clipboard.writeText(window.location.origin + '/'); }} className="w-full bg-gray-100 px-3 py-2 rounded text-xs">نسخ رابط المتجر</button>
          <button onClick={() => { navigator.clipboard.writeText(window.location.origin + '/affiliate'); }} className="w-full bg-gray-100 px-3 py-2 rounded text-xs">نسخ رابط المسوقين</button>
        </div>
        <button onClick={() => { fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/dashboard/login'; }} className="mt-6 w-full bg-red-500 text-white px-3 py-2 rounded">خروج</button>
      </aside>
      <main className="flex-1 p-6 space-y-6">
        <div className="bg-white rounded shadow p-3 flex gap-2 items-center">
          <span className="font-bold">وضع المتجر:</span>
          <button onClick={async () => { const sm = 'full'; setSettings((s:any)=>({...s,storeMode:sm})); await fetch('/api/dashboard/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...settings,storeMode:sm})}); }} className={`px-3 py-1 rounded ${settings.storeMode==='full'?'bg-blue-600 text-white':'bg-gray-100'}`}>وضع المتجر الكامل (فروع + أقسام)</button>
          <button onClick={async () => { const sm = 'single'; setSettings((s:any)=>({...s,storeMode:sm})); await fetch('/api/dashboard/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...settings,storeMode:sm})}); }} className={`px-3 py-1 rounded ${settings.storeMode==='single'?'bg-blue-600 text-white':'bg-gray-100'}`}>وضع الصفحة الواحدة</button>
        </div>
        <div className="md:hidden flex gap-2 overflow-x-auto mb-4">
          {sections.map(s => <button key={s.id} onClick={() => setTab(s.id)} className={`px-3 py-1 rounded whitespace-nowrap ${tab === s.id ? 'bg-blue-600 text-white' : 'bg-white'}`}>{s.label}</button>)}
        </div>

        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">إجمالي الطلبات</div><div className="text-2xl font-bold">{orders.length}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">الإيراد</div><div className="text-2xl font-bold">{orders.reduce((a, o) => a + (o.total || 0), 0)}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">جديد</div><div className="text-2xl font-bold">{orders.filter(o => o.status === 'new').length}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">تم التسليم</div><div className="text-2xl font-bold">{orders.filter(o => o.status === 'delivered').length}</div></div>
            </div>
            <div className="bg-white rounded shadow p-4">
              <div className="flex justify-between mb-3 gap-2">
                <input className="border rounded p-2 flex-1" placeholder="بحث..." value={search} onChange={(e: any) => setSearch(e.target.value)} />
                <a href="/api/dashboard/orders?format=csv" className="bg-green-600 text-white px-3 py-2 rounded">تصدير CSV</a>
              </div>
              <table className="w-full text-sm">
                <thead><tr><th>العميل</th><th>المحافظة</th><th>الباقة</th><th>الإجمالي</th><th>الحالة</th><th>مسوّق</th><th>واتساب</th></tr></thead>
                <tbody>
                  {filteredOrders.map(o => (
                    <tr key={o.id} className="border-t">
                      <td>{o.customerName}<br/>{o.phone}</td>
                      <td>{o.governorate}</td>
                      <td>{o.bundleLabel}</td>
                      <td>{o.total}</td>
                      <td><select value={o.status || 'new'} onChange={(e: any) => updateStatus(o.id, e.target.value)} className="border rounded p-1"><option value="new">جديد</option><option value="processing">قيد المعالجة</option><option value="shipped">تم الشحن</option><option value="delivered">تم التسليم</option><option value="cancelled">ملغي</option></select></td>
                      <td>{o.affiliateCode ? <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs">{o.affiliateCode}</span> : '-'}</td>
                      <td><a href={`https://wa.me/${o.phone}`} target="_blank" rel="noreferrer" className="text-green-600">💬</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'builder' && (
          <div className="bg-white rounded shadow p-4">
            <PageBuilder settings={settings} onChangeSettings={(patch: any) => setSettings((s: any) => ({ ...s, ...patch }))} onSave={saveSettings} saving={saving} />
          </div>
        )}

        {tab === 'product' && (
          <div className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="font-bold">المنتج والباقات</h2>
            <input className="w-full border p-2 rounded" placeholder="العنوان" value={product.title || ''} onChange={(e: any) => setProduct({ ...product, title: e.target.value })} />
            <textarea className="w-full border p-2 rounded" placeholder="الوصف" value={product.description || ''} onChange={(e: any) => setProduct({ ...product, description: e.target.value })} />
            <div className="flex gap-2">
              <input type="number" className="border p-2 rounded" placeholder="السعر" value={product.price || ''} onChange={(e: any) => setProduct({ ...product, price: Number(e.target.value) })} />
              <input type="number" className="border p-2 rounded" placeholder="سعر المقارنة" value={product.compareAtPrice || ''} onChange={(e: any) => setProduct({ ...product, compareAtPrice: Number(e.target.value) })} />
            </div>
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!product.showCountdown} onChange={(e: any) => setProduct({ ...product, showCountdown: e.target.checked })} /> تفعيل العد التنازلي</label>
            <button onClick={saveProduct} className="bg-blue-600 text-white px-4 py-2 rounded">حفظ</button>
          </div>
        )}

        {tab === 'warehouse' && (
          <div className="space-y-4">
            {lowStock.length > 0 && <div className="bg-red-100 text-red-700 p-3 rounded">تنبيه: {lowStock.length} أصناف منخفضة المخزون</div>}
            <div className="bg-white rounded shadow p-4 space-y-2">
              <h2 className="font-bold">الأصناف</h2>
              <div className="flex gap-2 flex-wrap">
                <input className="border p-2 rounded" placeholder="اسم" value={newItem.name} onChange={(e: any) => setNewItem({ ...newItem, name: e.target.value })} />
                <input className="border p-2 rounded" placeholder="SKU" value={newItem.sku} onChange={(e: any) => setNewItem({ ...newItem, sku: e.target.value })} />
                <input type="number" className="border p-2 rounded" placeholder="الكمية" value={newItem.stockQty} onChange={(e: any) => setNewItem({ ...newItem, stockQty: Number(e.target.value) })} />
                <input type="number" className="border p-2 rounded" placeholder="حد أدنى" value={newItem.minStock} onChange={(e: any) => setNewItem({ ...newItem, minStock: Number(e.target.value) })} />
                <input type="number" className="border p-2 rounded" placeholder="تكلفة" value={newItem.costPerUnit} onChange={(e: any) => setNewItem({ ...newItem, costPerUnit: Number(e.target.value) })} />
                <button onClick={addItem} className="bg-blue-600 text-white px-3 py-2 rounded">إضافة</button>
              </div>
              <table className="w-full text-sm mt-3">
                <thead><tr><th>اسم</th><th>SKU</th><th>الكمية</th><th>حد أدنى</th><th>تكلفة</th><th>إجراءات</th></tr></thead>
                <tbody>
                  {items.map(i => (
                    <tr key={i.id} className="border-t">
                      <td>{i.name}</td><td>{i.sku}</td><td>{i.stockQty}</td><td>{i.minStock}</td><td>{i.costPerUnit}</td>
                      <td className="space-x-1">
                        <button onClick={() => adjust(i.id, 1)} className="bg-green-500 text-white px-2 py-1 rounded text-xs">+1</button>
                        <button onClick={() => adjust(i.id, -1)} className="bg-red-500 text-white px-2 py-1 rounded text-xs">-1</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-white rounded shadow p-4">
              <h2 className="font-bold mb-2">الحركات</h2>
              <table className="w-full text-sm">
                <thead><tr><th>الصنف</th><th>النوع</th><th>التغيير</th><th>السبب</th><th>التاريخ</th></tr></thead>
                <tbody>
                  {movements.map(m => (
                    <tr key={m.id} className="border-t">
                      <td>{m.itemId}</td><td>{m.type}</td><td>{m.qtyChange}</td><td>{m.reason}</td><td>{m.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'accounting' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">صافي الربح</div><div className="text-2xl font-bold">{accounting.netProfit ?? 0}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">الإيراد</div><div className="text-2xl font-bold">{accounting.totalRevenue ?? 0}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">COGS</div><div className="text-2xl font-bold">{accounting.cogs ?? 0}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">إنفاق الإعلانات</div><div className="text-2xl font-bold">{accounting.adSpend ?? 0}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">عمولات</div><div className="text-2xl font-bold">{accounting.affiliateCommissions ?? 0}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">ROAS</div><div className="text-2xl font-bold">{accounting.roas ?? 0}</div></div>
              <div className="bg-white rounded shadow p-4"><div className="text-sm text-gray-500">CPA</div><div className="text-2xl font-bold">{accounting.cpa ?? 0}</div></div>
            </div>
            <div className="bg-white rounded shadow p-4">
              <h2 className="font-bold mb-2">إضافة مصروف</h2>
              <form onSubmit={addExpense} className="flex gap-2 flex-wrap">
                <select className="border p-2 rounded" value={newExpense.category} onChange={(e: any) => setNewExpense({ ...newExpense, category: e.target.value })}>
                  <option value="ads">إعلانات</option><option value="other">أخرى</option>
                </select>
                <input type="number" className="border p-2 rounded" placeholder="المبلغ" value={newExpense.amount} onChange={(e: any) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })} />
                <input className="border p-2 rounded" placeholder="الوصف" value={newExpense.description} onChange={(e: any) => setNewExpense({ ...newExpense, description: e.target.value })} />
                <button className="bg-blue-600 text-white px-3 py-2 rounded">إضافة</button>
              </form>
            </div>
            <div className="bg-white rounded shadow p-4">
              <h2 className="font-bold mb-2">المصروفات</h2>
              <table className="w-full text-sm">
                <thead><tr><th>التصنيف</th><th>المبلغ</th><th>الوصف</th><th>حذف</th></tr></thead>
                <tbody>
                  {expenses.map((ex: any) => (
                    <tr key={ex.id} className="border-t">
                      <td>{ex.category}</td><td>{ex.amount}</td><td>{ex.description}</td>
                      <td><button onClick={() => deleteExpense(ex.id)} className="text-red-600">حذف</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'affiliates' && (
          <div className="space-y-4">
            <div className="bg-white rounded shadow p-4">
              <h2 className="font-bold mb-2">إنشاء مسوّق</h2>
              <form onSubmit={createAffiliate} className="flex gap-2 flex-wrap">
                <input className="border p-2 rounded" placeholder="اسم" value={newAff.name} onChange={(e: any) => setNewAff({ ...newAff, name: e.target.value })} />
                <input className="border p-2 rounded" placeholder="هاتف" value={newAff.phone} onChange={(e: any) => setNewAff({ ...newAff, phone: e.target.value })} />
                <input className="border p-2 rounded" placeholder="كود" value={newAff.code} onChange={(e: any) => setNewAff({ ...newAff, code: e.target.value })} />
                <input className="border p-2 rounded" placeholder="PIN" value={newAff.pin} onChange={(e: any) => setNewAff({ ...newAff, pin: e.target.value })} />
                <button className="bg-blue-600 text-white px-3 py-2 rounded">إنشاء</button>
              </form>
            </div>
            <div className="bg-white rounded shadow p-4">
              <h2 className="font-bold mb-2">المسوّقون</h2>
              <table className="w-full text-sm">
                <thead><tr><th>اسم</th><th>كود</th><th>نقرات</th><th>طلبات</th><th>مكتسب</th><th>مدفوع</th><th>معلق</th><th>الحالة</th><th>إجراءات</th></tr></thead>
                <tbody>
                  {affiliates.map(a => (
                    <tr key={a.id} className="border-t">
                      <td>{a.name}</td><td>{a.code}</td><td>{a.clicks}</td><td>{a.ordersCount}</td><td>{a.totalEarned}</td><td>{a.totalPaid}</td><td>{a.pendingBalance}</td>
                      <td>{a.status}</td>
                      <td className="space-x-1">
                        <button onClick={() => toggleAffiliate(a.id, a.status === 'active' ? 'inactive' : 'active')} className="bg-gray-500 text-white px-2 py-1 rounded text-xs">تبديل</button>
                        <button onClick={() => recordPayout(a.id)} className="bg-green-500 text-white px-2 py-1 rounded text-xs">دفع</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <a href="/affiliate" className="text-blue-600 text-sm mt-2 inline-block">صفحة المسوق</a>
            </div>
          </div>
        )}

        {tab === 'pixels' && (
          <div className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="font-bold">البيكسلات وCAPI</h2>
            <input className="w-full border p-2 rounded" placeholder="Meta Pixel ID" value={settings.metaPixelId || ''} onChange={(e: any) => setSettings({ ...settings, metaPixelId: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="Meta CAPI Access Token" value={settings.metaCapiToken || ''} onChange={(e: any) => setSettings({ ...settings, metaCapiToken: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="TikTok Pixel ID" value={settings.tiktokPixelId || ''} onChange={(e: any) => setSettings({ ...settings, tiktokPixelId: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="Snap Pixel ID" value={settings.snapPixelId || ''} onChange={(e: any) => setSettings({ ...settings, snapPixelId: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="GA4 Measurement ID" value={settings.ga4Id || ''} onChange={(e: any) => setSettings({ ...settings, ga4Id: e.target.value })} />
            <div className="flex gap-2">
              <button onClick={saveSettings} className="bg-blue-600 text-white px-4 py-2 rounded">حفظ</button>
              <button onClick={() => testConn('/api/tracking/test')} className="bg-gray-600 text-white px-4 py-2 rounded">اختبار</button>
            </div>
            {testRes && <pre className="text-xs bg-gray-100 p-2 rounded">{JSON.stringify(testRes)}</pre>}
          </div>
        )}

        {tab === 'branches' && (
          <div className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="font-bold">الفروع</h2>
            <form className="flex gap-2 flex-wrap" onSubmit={async (e)=>{e.preventDefault(); await fetch('/api/dashboard/branches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(newBranch)}); loadAll();}}>
              <input className="border p-2 rounded" placeholder="الاسم" value={newBranch.name} onChange={(e:any)=>setNewBranch({...newBranch,name:e.target.value})} />
              <input className="border p-2 rounded" placeholder="slug" value={newBranch.slug} onChange={(e:any)=>setNewBranch({...newBranch,slug:e.target.value})} />
              <input className="border p-2 rounded" placeholder="المحافظة" value={newBranch.governorate} onChange={(e:any)=>setNewBranch({...newBranch,governorate:e.target.value})} />
              <input className="border p-2 rounded" placeholder="العنوان" value={newBranch.address} onChange={(e:any)=>setNewBranch({...newBranch,address:e.target.value})} />
              <input className="border p-2 rounded" placeholder="الهاتف" value={newBranch.phone} onChange={(e:any)=>setNewBranch({...newBranch,phone:e.target.value})} />
              <input className="border p-2 rounded" placeholder="ساعات العمل" value={newBranch.workingHours} onChange={(e:any)=>setNewBranch({...newBranch,workingHours:e.target.value})} />
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!newBranch.pickupEnabled} onChange={(e:any)=>setNewBranch({...newBranch,pickupEnabled:e.target.checked})} />استلام</label>
              <button className="bg-blue-600 text-white px-3 py-2 rounded">إضافة</button>
            </form>
            <table className="w-full text-sm">
              <thead><tr><th>الاسم</th><th>slug</th><th>المحافظة</th><th>حذف</th></tr></thead>
              <tbody>{branches.map((b:any)=>(
                <tr key={b.id} className="border-t">
                  <td>{b.name}</td><td>{b.slug}</td><td>{b.governorate}</td>
                  <td><button onClick={async ()=>{await fetch(`/api/dashboard/branches?id=${b.id}`,{method:'DELETE'});loadAll();}} className="text-red-600">حذف</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}

        {tab === 'catalog' && (
          <div className="space-y-4">
            <div className="bg-white rounded shadow p-4 space-y-3">
              <h2 className="font-bold">الأقسام</h2>
              <form className="flex gap-2 flex-wrap" onSubmit={async (e)=>{e.preventDefault(); await fetch('/api/dashboard/categories',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(newCategory)}); loadAll();}}>
                <input className="border p-2 rounded" placeholder="الاسم" value={newCategory.name} onChange={(e:any)=>setNewCategory({...newCategory,name:e.target.value})} />
                <input className="border p-2 rounded" placeholder="slug" value={newCategory.slug} onChange={(e:any)=>setNewCategory({...newCategory,slug:e.target.value})} />
                <input className="border p-2 rounded" placeholder="imageUrl" value={newCategory.imageUrl} onChange={(e:any)=>setNewCategory({...newCategory,imageUrl:e.target.value})} />
                <button className="bg-blue-600 text-white px-3 py-2 rounded">إضافة</button>
              </form>
              <table className="w-full text-sm">
                <thead><tr><th>الاسم</th><th>slug</th><th>حذف</th></tr></thead>
                <tbody>{categories.map((c:any)=>(
                  <tr key={c.id} className="border-t">
                    <td>{c.name}</td><td>{c.slug}</td>
                    <td><button onClick={async ()=>{await fetch(`/api/dashboard/categories?id=${c.id}`,{method:'DELETE'});loadAll();}} className="text-red-600">حذف</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <div className="bg-white rounded shadow p-4 space-y-3">
              <h2 className="font-bold">الكتالوج</h2>
              <form className="flex gap-2 flex-wrap" onSubmit={async (e)=>{e.preventDefault(); await fetch('/api/dashboard/catalog',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(newProduct)}); loadAll();}}>
                <input className="border p-2 rounded" placeholder="العنوان" value={newProduct.title} onChange={(e:any)=>setNewProduct({...newProduct,title:e.target.value})} />
                <input className="border p-2 rounded" placeholder="slug" value={newProduct.slug} onChange={(e:any)=>setNewProduct({...newProduct,slug:e.target.value})} />
                <input className="border p-2 rounded" placeholder="categoryId" value={newProduct.categoryId} onChange={(e:any)=>setNewProduct({...newProduct,categoryId:e.target.value})} />
                <input type="number" className="border p-2 rounded" placeholder="السعر" value={newProduct.price} onChange={(e:any)=>setNewProduct({...newProduct,price:Number(e.target.value)})} />
                <input type="number" className="border p-2 rounded" placeholder="سعر المقارنة" value={newProduct.compareAtPrice} onChange={(e:any)=>setNewProduct({...newProduct,compareAtPrice:Number(e.target.value)})} />
                <input className="border p-2 rounded" placeholder="imageUrl" value={newProduct.imageUrl} onChange={(e:any)=>setNewProduct({...newProduct,imageUrl:e.target.value})} />
                <label className="flex items-center gap-2"><input type="checkbox" checked={!!newProduct.featured} onChange={(e:any)=>setNewProduct({...newProduct,featured:e.target.checked})} />مميز</label>
                <button className="bg-blue-600 text-white px-3 py-2 rounded">إضافة</button>
              </form>
              <table className="w-full text-sm">
                <thead><tr><th>العنوان</th><th>slug</th><th>السعر</th><th>حذف</th></tr></thead>
                <tbody>{catalog.map((p:any)=>(
                  <tr key={p.id} className="border-t">
                    <td>{p.title}</td><td>{p.slug}</td><td>{p.price}</td>
                    <td><button onClick={async ()=>{await fetch(`/api/dashboard/catalog?id=${p.id}`,{method:'DELETE'});loadAll();}} className="text-red-600">حذف</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'landing' && (
          <div className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="font-bold">صفحات الهبوط</h2>
            <form className="flex gap-2 flex-wrap" onSubmit={async (e)=>{e.preventDefault(); await fetch('/api/dashboard/landing-pages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(newLanding)}); loadAll();}}>
              <input className="border p-2 rounded" placeholder="العنوان" value={newLanding.title} onChange={(e:any)=>setNewLanding({...newLanding,title:e.target.value})} />
              <input className="border p-2 rounded" placeholder="slug" value={newLanding.slug} onChange={(e:any)=>setNewLanding({...newLanding,slug:e.target.value})} />
              <input className="border p-2 rounded" placeholder="productId" value={newLanding.productId} onChange={(e:any)=>setNewLanding({...newLanding,productId:e.target.value})} />
              <input className="border p-2 rounded" placeholder="templateId" value={newLanding.templateId} onChange={(e:any)=>setNewLanding({...newLanding,templateId:e.target.value})} />
              <input className="border p-2 rounded" placeholder="heroHeadline" value={newLanding.heroHeadline} onChange={(e:any)=>setNewLanding({...newLanding,heroHeadline:e.target.value})} />
              <input className="border p-2 rounded" placeholder="customPixelId" value={newLanding.customPixelId} onChange={(e:any)=>setNewLanding({...newLanding,customPixelId:e.target.value})} />
              <input type="number" className="border p-2 rounded" placeholder="orderBumpPrice" value={newLanding.orderBumpPrice} onChange={(e:any)=>setNewLanding({...newLanding,orderBumpPrice:Number(e.target.value)})} />
              <button className="bg-blue-600 text-white px-3 py-2 rounded">إنشاء</button>
            </form>
            <table className="w-full text-sm">
              <thead><tr><th>العنوان</th><th>slug</th><th>فتح</th><th>نسخ رابط الإعلان</th><th>حذف</th></tr></thead>
              <tbody>{landingPages.map((lp:any)=>(
                <tr key={lp.id} className="border-t">
                  <td>{lp.title}</td><td>{lp.slug}</td>
                  <td><a href={`/p/${lp.slug}`} target="_blank" rel="noreferrer" className="text-blue-600">فتح</a></td>
                  <td><button onClick={()=>{navigator.clipboard.writeText(window.location.origin+`/p/${lp.slug}`);}} className="bg-gray-100 px-2 py-1 rounded text-xs">نسخ رابط الإعلان</button></td>
                  <td><button onClick={async ()=>{await fetch(`/api/dashboard/landing-pages?id=${lp.id}`,{method:'DELETE'});loadAll();}} className="text-red-600">حذف</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {tab === 'store' && (
          <div className="bg-white rounded shadow p-4 space-y-3">
            <h2 className="font-bold">المتجر والشحن</h2>
            <input className="w-full border p-2 rounded" placeholder="اسم المتجر" value={settings.storeName || ''} onChange={(e: any) => setSettings({ ...settings, storeName: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="الشعار" value={settings.tagline || ''} onChange={(e: any) => setSettings({ ...settings, tagline: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="اللون الأساسي" value={settings.primaryColor || ''} onChange={(e: any) => setSettings({ ...settings, primaryColor: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="رقم واتساب" value={settings.whatsappNumber || ''} onChange={(e: any) => setSettings({ ...settings, whatsappNumber: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="Telegram Bot Token" value={settings.telegramBotToken || ''} onChange={(e: any) => setSettings({ ...settings, telegramBotToken: e.target.value })} />
            <input type="number" className="border p-2 rounded" placeholder="شحن القاهرة" value={settings.cairoShipping ?? ''} onChange={(e: any) => setSettings({ ...settings, cairoShipping: Number(e.target.value) })} />
            <input type="number" className="border p-2 rounded" placeholder="شحن المحافظات" value={settings.otherGovShipping ?? ''} onChange={(e: any) => setSettings({ ...settings, otherGovShipping: Number(e.target.value) })} />
            <input type="number" className="border p-2 rounded" placeholder="حد الشحن المجاني" value={settings.freeShippingThreshold ?? ''} onChange={(e: any) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })} />
            <h3 className="font-bold mt-3">ManyChat</h3>
            <input className="w-full border p-2 rounded" placeholder="Webhook URL" value={settings.manychatWebhook || ''} onChange={(e: any) => setSettings({ ...settings, manychatWebhook: e.target.value })} />
            <input className="w-full border p-2 rounded" placeholder="Ref URL" value={settings.refUrl || ''} onChange={(e: any) => setSettings({ ...settings, refUrl: e.target.value })} />
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!settings.widgetEnabled} onChange={(e: any) => setSettings({ ...settings, widgetEnabled: e.target.checked })} /> تفعيل Widget</label>
            <div className="flex gap-2">
              <button onClick={saveSettings} className="bg-blue-600 text-white px-4 py-2 rounded">حفظ</button>
              <button onClick={() => testConn('/api/manychat/test')} className="bg-gray-600 text-white px-4 py-2 rounded">اختبار ManyChat</button>
            </div>
            {testRes && <pre className="text-xs bg-gray-100 p-2 rounded">{JSON.stringify(testRes)}</pre>}
          </div>
        )}
      </main>
    </div>
  );
}
