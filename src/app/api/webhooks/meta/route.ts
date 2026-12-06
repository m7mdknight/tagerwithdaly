import { NextRequest, NextResponse } from 'next/server';
import { getDb, ensureInitialized } from '@/db';
import { socialAutomations, chatLeads } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode');
  const token = req.nextUrl.searchParams.get('hub.verify_token');
  const challenge = req.nextUrl.searchParams.get('hub.challenge');
  const expected = process.env.META_WEBHOOK_VERIFY_TOKEN || 'tagerwithdaly_verify';
  if (mode === 'subscribe' && token === expected) {
    return new Response(challenge || '', { status: 200 });
  }
  return NextResponse.json({ error: 'forbidden' }, { status: 403 });
}

async function replyGraph(commentId: string, message: string) {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) return;
  try {
    await fetch(`https://graph.facebook.com/v21.0/${commentId}/comments?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
  } catch {}
}

async function dmGraph(recipientId: string, message: string) {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) return;
  try {
    await fetch(`https://graph.facebook.com/v21.0/me/messages?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient: { id: recipientId }, message: { text: message } }),
    });
  } catch {}
}

export async function POST(req: NextRequest) {
  await ensureInitialized();
  const db = getDb();
  let body: any = {};
  try { body = await req.json(); } catch { return NextResponse.json({ ok: true }); }
  const entries = body.entry || [];
  for (const entry of entries) {
    const changes = entry.changes || [];
    for (const c of changes) {
      const val = c.value || {};
      if (c.field === 'feed' && val.item === 'comment') {
        const text = val.message || '';
        const from = val.from || {};
        const commentId = val.comment_id;
        const rules = await db.select().from(socialAutomations).where(eq(socialAutomations.isActive, true));
        for (const r of rules as any[]) {
          const kws = (r.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean);
          if (kws.some((k: string) => text.toLowerCase().includes(k.toLowerCase()))) {
            await db.update(socialAutomations).set({ hitsCount: sql`${socialAutomations.hitsCount} + 1` }).where(eq(socialAutomations.id, r.id));
            await db.insert(chatLeads).values({ name: from.name || 'Commenter', source: 'meta-comment', notes: text });
            if (process.env.META_PAGE_ACCESS_TOKEN) {
              if (r.publicCommentReply && commentId) await replyGraph(commentId, r.publicCommentReply);
              if (r.privateDmReply && from.id) await dmGraph(from.id, r.privateDmReply);
            }
          }
        }
      }
    }
    const messaging = entry.messaging || [];
    for (const m of messaging) {
      const text = m.message?.text || '';
      const sender = m.sender?.id;
      const rules = await db.select().from(socialAutomations).where(eq(socialAutomations.isActive, true));
      for (const r of rules as any[]) {
        const kws = (r.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean);
        if (kws.some((k: string) => text.toLowerCase().includes(k.toLowerCase()))) {
          await db.update(socialAutomations).set({ hitsCount: sql`${socialAutomations.hitsCount} + 1` }).where(eq(socialAutomations.id, r.id));
          await db.insert(chatLeads).values({ name: sender || 'DM', source: 'meta-dm', notes: text });
          if (process.env.META_PAGE_ACCESS_TOKEN && r.privateDmReply && sender) await dmGraph(sender, r.privateDmReply);
        }
      }
    }
  }
  return NextResponse.json({ ok: true });
}