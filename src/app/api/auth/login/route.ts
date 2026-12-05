import { NextResponse, NextRequest } from 'next/server';
import { isValidPassword, setAdminCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  if (!isValidPassword(password)) return NextResponse.json({ error: 'invalid' }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  setAdminCookie(res as any, 'true');
  return res;
}