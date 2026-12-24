'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function ErrorPage({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('common');

  return (
    <div className="min-h-screen bg-[#1B1918] text-[#FFF6E9] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-[#272220] border border-[#FFF6E9]/12 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D7261E]/20 border border-[#D7261E]/40 text-[#FF6A13] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#FFF6E9]">
            {t('errorTitle')}
          </h1>
          <p className="text-sm text-[#CFC3B8] leading-relaxed">{t('errorBody')}</p>
        </div>
        <button
          type="button"
          onClick={() => reset()}
          className="btn-fire inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-extrabold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t('errorRetry')}</span>
        </button>
      </div>
    </div>
  );
}
