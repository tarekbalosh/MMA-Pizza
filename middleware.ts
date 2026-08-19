import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/**
 * Resolution order is next-intl's default and matches what we want:
 * `NEXT_LOCALE` cookie -> `Accept-Language` header -> `ar`.
 */
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals, and anything with a file extension
  // (images, fonts, sitemap.xml, robots.txt) so static assets are untouched.
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)'
};
