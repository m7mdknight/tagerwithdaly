import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getDb, ensureInitialized } from '@/db';
import { socialAutomations, chatLeads } from '@/db/schema';
import { eq, desc, sql } from 'drizzle-orm';

function auth(req: NextRequest) { return verifyAdminSession(req.cookies.get('matager_admin')?.value); }

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const rows = await db.select().from(socialAutomations).orderBy(desc(socialAutomations.createdAt));
  return NextResponse.json({ rules: rows });
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const body = await req.json();
  if (body.action === 'simulate') {
    const { type, text, userName } = body;
    const rules = await db.select().from(socialAutomations).where(eq(socialAutomations.isActive, true));
    let matched: any = null;
    for (const r of rules as any[]) {
      const kws = (r.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean);
      const lower = (text || '').toLowerCase();
      if (kws.some((k: string) => lower.includes(k.toLowerCase()))) {
        if (!r.triggerType || r.triggerType === type || r.triggerType === 'both') matched = r;
        if (matched) break;
      }
    }
    if (matched) {
      await db.update(socialAutomations).set({ hitsCount: sql`${socialAutomations.hitsCount} + 1` }).where(eq(socialAutomations.id, matched.id));
      await db.insert(chatLeads).values({ name: userName || 'Lead', source: 'meta-webhook', notes: text });
    }
    return NextResponse.json({ matched: !!matched, rule: matched, publicReply: matched?.publicCommentReply, privateDm: matched?.privateDmReply });
  }
  const [row] = await db.insert(socialAutomations).values(body).returning();
  return NextResponse.json({ rule: row });
}

export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureInitialized();
  const db = getDb();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await db.delete(socialAutomations).where(eq(socialAutomations.id, Number(id)));
  return NextResponse.json({ ok: true });
}