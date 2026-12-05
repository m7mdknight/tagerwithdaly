import { getDb, ensureInitialized } from '@/db';
import { branches } from '@/db/schema';
export const dynamic = 'force-dynamic';
export default async function Page() {
  await ensureInitialized();
  const db = getDb();
  const brs = await db.select().from(branches);
  return (
    <div dir="rtl" className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold text-amber-400 mb-6">فروعنا</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {brs.map((b:any) => (
          <div key={b.id} className="bg-white/5 border border-amber-500/20 rounded-2xl p-5">
            <div className="font-bold text-xl">{b.name}</div>
            <div className="text-white/60 text-sm mt-1">{b.governorate}</div>
            <div className="text-white/80 text-sm mt-1">{b.address}</div>
            <div className="text-white/60 text-sm mt-1">{b.workingHours}</div>
            {b.pickupEnabled && <span className="inline-block mt-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full">استلام من الفرع</span>}
            {b.whatsapp && <a href={`https://wa.me/${b.whatsapp}`} className="block mt-3 bg-green-500 text-white text-center py-2 rounded-xl font-bold">واتساب</a>}
          </div>
        ))}
      </div>
    </div>
  );
}
