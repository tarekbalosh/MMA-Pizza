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
  variant?: 'header' | 'drawer';
  dark?: boolean;
  onSwitched?: () => void;
}

export default function LanguageSwitcher({ variant = 'header', onSwitched }: Props) {
  const t = useTranslations('nav');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const activeIndex = LOCALES.findIndex(l => l.code === locale);

  function switchTo(next: Locale) {
    if (next === locale || isPending) return;

    const { search, hash } = window.location;

    const navigate = () => {
      startTransition(() => {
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
      className={`lang-pill relative shrink-0 grid grid-cols-2 items-center rounded-lg border select-none bg-[#272220] border-[#FFF6E9]/15 ${
        isDrawer ? 'w-full h-11 text-sm' : 'w-[74px] h-[44px] text-xs'
      }`}
    >
      {/* Sliding fiery indicator */}
      <span
        aria-hidden="true"
        className="lang-pill-indicator absolute top-[3px] bottom-[3px] w-[calc(50%-3px)] rounded-[6px] bg-gradient-to-r from-[#D7261E] to-[#FF6A13] pointer-events-none shadow-sm"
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
            className={`relative z-10 h-full w-full flex items-center justify-center font-extrabold rounded-[6px] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A13] ${
              active
                ? 'text-[#FFF6E9]'
                : 'text-[#CFC3B8] hover:text-[#FFF6E9]'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
