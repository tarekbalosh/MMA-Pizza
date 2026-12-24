import React from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import SharedLayout from '@/components/SharedLayout';
import { Flame } from 'lucide-react';

export default function NotFound() {
  const t = useTranslations('common');

  return (
    <SharedLayout>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-28">
        <div className="max-w-md w-full bg-[#272220] border border-[#FFF6E9]/12 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D7261E]/20 border border-[#FF6A13]/35 text-[#FF6A13] flex items-center justify-center">
            <Flame className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="font-display text-5xl font-bold text-[#FF6A13] block">404</span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#FFF6E9]">
              {t('notFoundTitle')}
            </h1>
            <p className="text-sm text-[#CFC3B8] leading-relaxed">{t('notFoundBody')}</p>
          </div>
          <Link
            href="/"
            className="btn-fire inline-flex items-center justify-center px-7 py-3 rounded-xl font-extrabold text-sm"
          >
            {t('backHome')}
          </Link>
        </div>
      </div>
    </SharedLayout>
  );
}
