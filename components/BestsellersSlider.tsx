'use client';

import React, { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import { menuItems, SandwichSize } from '@/lib/menuData';
import BestsellerCard from './BestsellerCard';

export default function BestsellersSlider() {
  const locale = useLocale() as Locale;
  const t = useTranslations('home');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SandwichSize>>({});

  // Get all bestseller items (those with a tag)
  const bestsellers = menuItems.filter(item => item.tag);

  // Duplicate the bestsellers list to create a seamless marquee loop
  const marqueeItems = [...bestsellers, ...bestsellers];

  return (
    <section className="space-y-8 text-start relative select-none">
      <div className="max-w-xl">
        <span className="text-xs font-bold text-[#A52A2A] tracking-wider uppercase block mb-1">
          {t('bestsellersBadge')}
        </span>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#333333]">
          {t('bestsellersTitle')}
        </h2>
        <p className="text-sm sm:text-base text-[#333333]/75 mt-1.5">
          {t('bestsellersLead')}
        </p>
      </div>

      {/* Marquee Wrapper */}
      <div dir="ltr" className="relative overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 py-8">
        {/* Gradient shadows on the sides to fade out the edges for a premium look */}
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#FFFDFA] via-[#FFFDFA]/80 to-transparent z-20 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#FFFDFA] via-[#FFFDFA]/80 to-transparent z-20 pointer-events-none" />

        {/* Marquee Container */}
        <div 
          dir="ltr"
          className="flex gap-6 w-max animate-marquee hover:[animation-play-state:paused] pt-4"
        >
          {marqueeItems.map((item, index) => {
            const size: SandwichSize = selectedSizes[item.id] ?? 'small';
            return (
              <div 
                key={`${item.id}-${index}`} 
                className="flex-none w-[280px] sm:w-[320px] mx-3"
              >
                <BestsellerCard
                  item={item}
                  locale={locale}
                  size={size}
                  onSizeChange={(newSize) => setSelectedSizes(prev => ({ ...prev, [item.id]: newSize }))}
                />
              </div>
            );
          })}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 45s linear infinite;
        }
      `}} />
    </section>
  );
}
