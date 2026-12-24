import { NextRequest, NextResponse } from 'next/server';
import {
  RATELIMIT_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  checkLoginRateLimit,
  clearLoginRateLimit,
  createSessionToken,
  extractClientIp,
  getAdminUsername,
  isAuthConfigured,
  rateLimitCookieOptions,
  recordLoginFailure,
  sessionCookieOptions,
  verifyPassword
} from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          'Admin authentication is not configured yet. Set ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET in environment variables.'
      },
      { status: 503 }
    );
  }

  const ip = extractClientIp(request);
  const rlCookie = request.cookies.get(RATELIMIT_COOKIE_NAME)?.value;
  const rate = checkLoginRateLimit(ip, rlCookie);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: 'Too many failed login attempts. Please try again later.',
        retryAfterSec: rate.retryAfterSec
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSec) }
      }
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const password = typeof body.password === 'string' ? body.password : '';

  if (!password || password.length > 200) {
    return NextResponse.json({ error: 'Invalid password.' }, { status: 400 });
  }

  const expectedUser = getAdminUsername();
  const storedHash = process.env.ADMIN_PASSWORD_HASH!.trim();
  const passwordOk = verifyPassword(password, storedHash);

  if (!passwordOk) {
    // Small delay to further slow brute-force attempts
    await new Promise(resolve => setTimeout(resolve, 350));
    const fail = recordLoginFailure(ip, rlCookie);
    const res = NextResponse.json(
      {
        error: fail.locked
          ? 'Too many failed attempts. Login temporarily locked.'
          : 'كلمة المرور غير صحيحة / Invalid password.',
        remainingAttempts: fail.remaining,
        retryAfterSec: fail.retryAfterSec
      },
      {
        status: fail.locked ? 429 : 401,
        headers: fail.locked ? { 'Retry-After': String(fail.retryAfterSec) } : undefined
      }
    );
    if (fail.signedCookie) {
      res.cookies.set(RATELIMIT_COOKIE_NAME, fail.signedCookie, rateLimitCookieOptions());
    }
    return res;
  }

  clearLoginRateLimit(ip);
  const sessionToken = createSessionToken(expectedUser);

  const res = NextResponse.json({ ok: true, username: expectedUser });
  res.cookies.set(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions());
  res.cookies.delete(RATELIMIT_COOKIE_NAME);
  return res;
}
