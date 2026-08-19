'use client';

import React, { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { type Locale } from '@/i18n/routing';

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'ar', label: 'ع' },
  { code: 'en', label: 'EN' }
];

interface Props {
  /** `header` sits beside the cart; `drawer` is the wider mobile-menu version. */
  variant?: 'header' | 'drawer';
  /** Header colours invert over the dark hero. */
  dark?: boolean;
  onSwitched?: () => void;
}

/**
 * Sliding-pill locale switch.
 *
 * Both languages stay visible and the pill is a fixed width, so the header
 * never reflows when the label changes length. The red indicator is a single
 * transformed element; the labels sit above it in `mix-blend-mode: difference`
 * so they invert as it passes rather than needing a per-label colour swap.
 *
 * Switching keeps the current path, query string and hash, and touches nothing
 * but the locale — the cart lives in a provider above this component and is
 * keyed by dish id, so it is carried across untouched.
 */
export default function LanguageSwitcher({ variant = 'header', dark = false, onSwitched }: Props) {
  const t = useTranslations('nav');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const activeIndex = LOCALES.findIndex(l => l.code === locale);

  function switchTo(next: Locale) {
    if (next === locale || isPending) return;

    // Read the query and hash straight off the URL at click time. Using the
    // `useSearchParams` hook instead would opt every page that renders the
    // header into client-side rendering, since the header sits in the shared
    // layout and the hook forces a prerender bailout.
    //
    // Both ride along in a single string href: the router's object form has no
    // `hash` field, and assigning `location.hash` after the call would race the
    // navigation and be dropped.
    const { search, hash } = window.location;

    const navigate = () => {
      startTransition(() => {
        // `pathname` is locale-agnostic ('/menu'); next-intl re-prefixes it for
        // the target locale, so `/menu` becomes `/en/menu` and back.
        router.replace(`${pathname}${search}${hash}`, {
          locale: next,
          scroll: false
        });
      });
      onSwitched?.();
    };

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // A light cross-fade on the content only. Browsers without View
    // Transitions (Safari <18) simply navigate — the pill still slides.
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    if (!reduced && typeof doc.startViewTransition === 'function') {
      document.documentElement.dataset.langDirection =
        next === 'ar' ? 'rtl' : 'ltr';
      doc.startViewTransition(navigate);
    } else {
      navigate();
    }
  }

  const isDrawer = variant === 'drawer';

  return (
    <div
      role="group"
      aria-label={t('switchLanguage')}
      className={`lang-pill relative shrink-0 grid grid-cols-2 items-center rounded-md border select-none ${
        isDrawer ? 'w-full h-11 text-sm' : 'w-[72px] h-[44px] text-xs'
      } ${
        dark
          ? 'bg-white/10 border-white/20 backdrop-blur-sm'
          : 'bg-[#E5E5E5] border-[#E5E5E5]'
      }`}
    >
      {/* Sliding indicator */}
      <span
        aria-hidden="true"
        className="lang-pill-indicator absolute top-[3px] bottom-[3px] w-[calc(50%-3px)] rounded-[5px] bg-[#A52A2A] pointer-events-none"
        style={{
          insetInlineStart: '3px',
          transform: `translateX(calc(var(--lang-dir) * ${activeIndex * 100}%))`
        }}
      />

      {LOCALES.map(({ code, label }) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            onClick={() => switchTo(code)}
            aria-pressed={active}
            aria-label={code === locale ? undefined : t('switchLanguage')}
            className={`lang-pill-label relative z-10 h-full w-full flex items-center justify-center font-extrabold rounded-[5px] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#A52A2A] ${
              dark ? 'focus-visible:ring-offset-transparent' : 'focus-visible:ring-offset-white'
            } ${
              active
                ? 'text-white'
                : dark
                  ? 'text-white/70 hover:text-white'
                  : 'text-[#333333]/60 hover:text-[#333333]'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
