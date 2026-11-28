import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';

const COOKIE_NAME = 'ies_editor_session';
const SESSION_SECONDS = 60 * 60 * 12; // 12 hours

function signature(expiry: string, secret: string) {
  return createHmac('sha256', secret).update(`ies-editor:${expiry}`).digest('hex');
}

export function createEditorCookieValue(secret: string) {
  const expiry = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${expiry}.${signature(expiry, secret)}`;
}

export function isEditorRequest(req: NextRequest) {
  const secret = process.env.EDITOR_ACTION_SECRET;
  if (!secret) return false;
  const value = req.cookies.get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [expiry, supplied] = value.split('.');
  if (!expiry || !supplied || !/^\d+$/.test(expiry)) return false;
  if (Number(expiry) <= Math.floor(Date.now() / 1000)) return false;
  const expected = signature(expiry, secret);
  if (supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}

export const editorCookieName = COOKIE_NAME;
export const editorSessionSeconds = SESSION_SECONDS;
