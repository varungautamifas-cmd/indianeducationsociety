import { NextRequest, NextResponse } from 'next/server';
import { createEditorCookieValue, editorCookieName, editorSessionSeconds } from '@/lib/editor-session';

export async function POST(req: NextRequest) {
  const secret = process.env.EDITOR_ACTION_SECRET;
  if (!secret) return NextResponse.json({ error: 'Editor login is not configured on the server.' }, { status: 503 });
  let body: { password?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Enter your editor password.' }, { status: 400 }); }
  if (!body.password || body.password !== secret) return NextResponse.json({ error: 'Incorrect editor password.' }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(editorCookieName, createEditorCookieValue(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: editorSessionSeconds,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(editorCookieName, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}
