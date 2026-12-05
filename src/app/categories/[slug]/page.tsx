import { getDb, ensureInitialized } from '@/db';
import { categories, catalogProducts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { slug: string } }) {
  await ensureInitialized();
  const db = getDb();
  const [cat] = await db.select().from(categories).where(eq(categories.slug, params.slug)).limit(1);
  const prods = await db.select().from(catalogProducts).where(eq(catalogProducts.categoryId, cat?.id));
  return (
    <div dir="rtl" className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold text-amber-400 mb-2">{cat?.name}</h1>
      <p className="text-white/60 mb-6">{cat?.description}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {prods.map((p:any) => (
          <Link key={p.id} href={`/products/${p.slug}`} className="bg-white/5 border border-amber-500/20 rounded-2xl p-4">
            <img src={(p.images||[])[0]||'https://placehold.co/400'} className="w-full h-40 object-cover rounded-xl" />
            <div className="mt-2 font-bold">{p.title}</div>
            <div className="text-amber-400 font-black">{p.price}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
