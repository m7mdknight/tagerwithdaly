import { getDb, ensureInitialized } from '@/db';
import { catalogProducts, branches } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: { slug: string } }) {
  await ensureInitialized();
  const db = getDb();
  const [p] = await db.select().from(catalogProducts).where(eq(catalogProducts.slug, params.slug)).limit(1);
  const brs = await db.select().from(branches);
  const images = (p?.images || []) as string[];
  const discount = p?.compareAtPrice ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;
  return (
    <div dir="rtl" className="min-h-screen bg-black text-white p-6">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
        <div>
          <img src={images[0] || 'https://placehold.co/600'} className="w-full rounded-2xl" />
          <div className="flex gap-2 mt-3">{images.map((img:string,i:number)=><img key={i} src={img} className="w-16 h-16 object-cover rounded-lg"/>)}</div>
        </div>
        <div>
          <h1 className="text-3xl font-bold text-amber-400">{p?.title}</h1>
          <p className="text-white/60 mt-1">{p?.subtitle}</p>
          <div className="mt-3 text-3xl font-black text-amber-400">{p?.price} EGP {p?.compareAtPrice && <span className="line-through text-white/40 text-lg mr-2">{p.compareAtPrice}</span>}</div>
          {discount>0 && <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">-{discount}%</span>}
          <div className="mt-4 flex flex-wrap gap-2">
            {(p?.branchStock||[]).map((b:any,i:number)=><span key={i} className="bg-white/10 px-3 py-1 rounded-full text-xs">{b.branch}: {b.qty}</span>)}
          </div>
          <button onClick={() => {
            try {
              const raw = localStorage.getItem('tager_cart'); const cart = raw?JSON.parse(raw):[];
              cart.push({id:p.id,title:p.title,price:p.price,qty:1,image:images[0]});
              localStorage.setItem('tager_cart',JSON.stringify(cart));
            } catch {}
          }} className="mt-6 w-full bg-amber-500 text-black font-bold py-3 rounded-xl">أضف للسلة</button>
          <a href="/checkout" className="block mt-3 text-center text-amber-400 underline">إتمام الشراء</a>
        </div>
      </div>
    </div>
  );
}
