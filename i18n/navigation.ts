import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/**
 * Locale-aware replacements for `next/link` and `next/navigation`. Every
 * `<Link href="/menu">` resolves to `/menu` in Arabic and `/en/menu` in
 * English without the caller ever spelling out the prefix.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
