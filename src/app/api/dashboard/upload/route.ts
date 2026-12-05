import { NextResponse, NextRequest } from 'next/server';
import { getDb, ensureInitialized } from '@/db';
import { verifyAdminSession } from '@/lib/auth';

function auth(req: NextRequest) {
  return verifyAdminSession(req.cookies.get('matager_admin')?.value);
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'file required' }, { status: 400 });

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // R2 binding via Cloudflare context if available
  let bucket: any = null;
  try {
    const { getRequestContext } = await import('@cloudflare/next-on-pages' as any);
    const ctx = getRequestContext();
    bucket = (ctx?.env as any)?.IMAGES_BUCKET;
  } catch {}
  if (!bucket) {
    bucket = (process.env as any)?.IMAGES_BUCKET;
  }

  if (bucket && typeof bucket.put === 'function') {
    const key = `${Date.now()}-${file.name}`;
    await bucket.put(key, buffer, { httpMetadata: { contentType: file.type } });
    const publicUrl = process.env.R2_PUBLIC_URL ? `${process.env.R2_PUBLIC_URL}/${key}` : key;
    return NextResponse.json({ url: publicUrl, key });
  }

  // fallback base64 data URL
  const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
  return NextResponse.json({ url: dataUrl });
}
