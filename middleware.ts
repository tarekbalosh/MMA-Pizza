import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/**
 * Resolution order is next-intl's default and matches what we want:
 * `NEXT_LOCALE` cookie -> `Accept-Language` header -> `ar`.
 */
export default createMiddleware(routing);

export const config = {
  // Skip API routes, /admin dashboard, Next internals, and static files.
  matcher: '/((?!api|admin|_next|_vercel|.*\\..*).*)'
};
