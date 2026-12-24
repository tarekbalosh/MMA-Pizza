import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'mma_admin_session';
export const RATELIMIT_COOKIE_NAME = 'mma_login_rl';

const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export interface AdminSession {
  username: string;
  exp: number;
}

interface RateLimitState {
  fails: number;
  resetAt: number;
  lockedUntil: number;
}

// Best-effort per-instance IP map (complements the signed cookie on serverless)
const ipAttempts = new Map<string, RateLimitState>();

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error('ADMIN_SESSION_SECRET is missing or shorter than 32 characters.');
  }
  return secret;
}

export function isAuthConfigured(): boolean {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? '';
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() ?? '';
  return hash.startsWith('scrypt:') && hash.split(':').length === 3 && secret.length >= 32;
}

export function getAdminUsername(): string {
  return (process.env.ADMIN_USERNAME?.trim() || 'admin').toLowerCase();
}

/** Hash a password with Node's built-in scrypt (N=16384, r=8, p=1). */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

/** Constant-time verification against `scrypt:<saltHex>:<hashHex>`. */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.trim().split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
}

function verifySignedToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!sig) return null;
  try {
    const expected = signPayload(payloadB64);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

function createSignedToken(payload: object): string {
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${payloadB64}.${signPayload(payloadB64)}`;
}

export function createSessionToken(username: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  return createSignedToken({ username, exp });
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!isAuthConfigured()) return null;
  const data = verifySignedToken<AdminSession>(token);
  if (!data || typeof data.username !== 'string' || typeof data.exp !== 'number') {
    return null;
  }
  if (data.exp <= Math.floor(Date.now() / 1000)) return null;
  if (data.username.toLowerCase() !== getAdminUsername()) return null;
  return data;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isAuthConfigured()) return null;
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  };
}

/* ------------------------------------------------------------------ *
 * Serverless-safe Dual-Layer Login Rate Limiting
 * Combines:
 *   1. In-memory per-IP window (fast on warm serverless instances)
 *   2. HMAC-signed httpOnly cookie (persists across cold starts & lambdas)
 * ------------------------------------------------------------------ */

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function pruneExpired(state: RateLimitState | null | undefined, now: number): RateLimitState {
  if (!state) return { fails: 0, resetAt: now + LOCKOUT_WINDOW_MS, lockedUntil: 0 };
  if (state.lockedUntil > now) return state;
  if (state.resetAt <= now) {
    return { fails: 0, resetAt: now + LOCKOUT_WINDOW_MS, lockedUntil: 0 };
  }
  return state;
}

export function checkLoginRateLimit(
  ip: string,
  cookieToken: string | undefined
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const now = Date.now();
  const ipState = pruneExpired(ipAttempts.get(ip), now);
  const cookieState = isAuthConfigured()
    ? pruneExpired(verifySignedToken<RateLimitState>(cookieToken), now)
    : { fails: 0, resetAt: now + LOCKOUT_WINDOW_MS, lockedUntil: 0 };

  const lockedUntil = Math.max(ipState.lockedUntil, cookieState.lockedUntil);
  if (lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((lockedUntil - now) / 1000)),
      remaining: 0
    };
  }

  const maxFails = Math.max(ipState.fails, cookieState.fails);
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, MAX_LOGIN_ATTEMPTS - maxFails)
  };
}

export function recordLoginFailure(
  ip: string,
  cookieToken: string | undefined
): { locked: boolean; retryAfterSec: number; remaining: number; signedCookie: string } {
  const now = Date.now();
  const ipState = pruneExpired(ipAttempts.get(ip), now);
  const cookieState = isAuthConfigured()
    ? pruneExpired(verifySignedToken<RateLimitState>(cookieToken), now)
    : { fails: 0, resetAt: now + LOCKOUT_WINDOW_MS, lockedUntil: 0 };

  const nextFails = Math.max(ipState.fails, cookieState.fails) + 1;
  const locked = nextFails >= MAX_LOGIN_ATTEMPTS;
  const nextState: RateLimitState = {
    fails: nextFails,
    resetAt: now + LOCKOUT_WINDOW_MS,
    lockedUntil: locked ? now + LOCKOUT_WINDOW_MS : 0
  };

  ipAttempts.set(ip, nextState);
  // Keep memory bounded
  if (ipAttempts.size > 1000) {
    const firstKey = ipAttempts.keys().next().value;
    if (firstKey) ipAttempts.delete(firstKey);
  }

  const signedCookie = isAuthConfigured() ? createSignedToken(nextState) : '';
  return {
    locked,
    retryAfterSec: locked ? Math.ceil(LOCKOUT_WINDOW_MS / 1000) : 0,
    remaining: Math.max(0, MAX_LOGIN_ATTEMPTS - nextFails),
    signedCookie
  };
}

export function clearLoginRateLimit(ip: string): void {
  ipAttempts.delete(ip);
}

export function rateLimitCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/api/admin/login',
    maxAge: Math.ceil(LOCKOUT_WINDOW_MS / 1000)
  };
}
