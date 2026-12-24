'use client';

import React, { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import { getVisibleItems, PizzaSize } from '@/lib/menuData';
import { useApp } from '@/app/providers';
import BestsellerCard from './BestsellerCard';

export default function BestsellersSlider() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home');
  const { menu } = useApp();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, PizzaSize>>({});

  const bestsellers = getVisibleItems(menu).filter(item => item.featured && !item.soldOut);
  if (bestsellers.length === 0) return null;
  const marqueeItems = [...bestsellers, ...bestsellers];

  return (
    <section className="space-y-8 text-start relative select-none">
      <div className="max-w-xl">
        <span className="text-xs font-bold text-[#FF6A13] tracking-widest uppercase block mb-1.5">
          {t('bestsellersBadge')}
        </span>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-wide text-[#FFF6E9]">
          {t('bestsellersTitle')}
        </h2>
        <p className="text-sm sm:text-base text-[#CFC3B8] mt-2">
          {t('bestsellersLead')}
        </p>
      </div>

      {/* Marquee Wrapper */}
      <div dir="ltr" className="relative overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 py-8">
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#1B1918] via-[#1B1918]/80 to-transparent z-20 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#1B1918] via-[#1B1918]/80 to-transparent z-20 pointer-events-none" />

        <div
          dir="ltr"
          className="flex gap-6 w-max animate-marquee hover:[animation-play-state:paused] pt-4"
        >
          {marqueeItems.map((item, index) => {
            const size: PizzaSize = selectedSizes[item.id] ?? 'S';
            return (
              <div
                key={`${item.id}-${index}`}
                className="flex-none w-[290px] sm:w-[320px] mx-3"
              >
                <BestsellerCard
                  item={item}
                  locale={locale}
                  size={size}
                  onSizeChange={newSize =>
                    setSelectedSizes(prev => ({ ...prev, [item.id]: newSize }))
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 45s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-marquee {
            animation: none;
          }
        }
      `
        }}
      />
    </section>
  );
}
