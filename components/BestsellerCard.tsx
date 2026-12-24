'use client';

import React from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import {
  MenuItem,
  PizzaSize,
  PIZZA_SIZES,
  getItemPrice,
  formatStars,
  getLocalized,
  displayNames
} from '@/lib/menuData';
import { formatPrice } from '@/lib/format';
import { useApp } from '@/app/providers';

interface BestsellerCardProps {
  item: MenuItem;
  locale: Locale;
  size: PizzaSize;
  onSizeChange: (size: PizzaSize) => void;
}

export default function BestsellerCard({
  item,
  locale,
  size,
  onSizeChange
}: BestsellerCardProps) {
  const t = useTranslations('home');
  const tm = useTranslations('menu');
  const { addToCart } = useApp();

  const currentPrice = getItemPrice(item, {
    size: item.sizePrices ? size : undefined
  });
  const names = displayNames(item.name, locale);
  const options = {
    baseId: item.id,
    size: item.sizePrices ? size : undefined
  };

  return (
    <div
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className="relative flex flex-col h-full rounded-[28px] p-6 pt-32 text-center bg-[#272220] transition-all hover:-translate-y-2 duration-300 shadow-[0_14px_40px_rgba(0,0,0,0.6)] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/45"
    >
      {/* Floating Circular Image */}
      <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 w-44 h-44 pointer-events-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.75)] z-10">
        <div className="relative w-full h-full rounded-full overflow-hidden border-[4px] border-[#272220] ring-2 ring-[#FF6A13]/30 bg-[#1B1918]">
          <Image
            src={item.image}
            alt={names.primary}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 180px, 200px"
          />
        </div>
        {item.stars && (
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-20">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-[#1B1918] text-[#F2B32B] border border-[#F2B32B]/40 rounded-full shadow-md tracking-widest">
              {formatStars(item.stars)}
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="font-display font-bold text-xl text-[#FFF6E9] tracking-wide">
            {names.primary}
          </h3>

          {names.secondary && (
            <p className="bidi-follow text-[11px] text-[#CFC3B8] font-medium leading-none">
              {names.secondary}
            </p>
          )}

          {item.ingredients && (
            <p className="text-xs text-[#CFC3B8] line-clamp-2 leading-relaxed pt-1">
              {getLocalized(item.ingredients, locale)}
            </p>
          )}

          {item.notes && (
            <p className="text-[11px] font-bold text-[#F2B32B] pt-0.5">
              {getLocalized(item.notes, locale)}
            </p>
          )}

          <div className="flex justify-center items-center pt-1">
            <span className="num text-[#FF6A13] font-black text-lg font-mono">
              {formatPrice(currentPrice, locale)}
            </span>
          </div>

          {/* S / M / L Size Picker on Tiered Pizzas */}
          {item.sizePrices && (
            <div className="pt-2">
              <p className="text-[10px] font-bold text-[#CFC3B8] mb-1.5 uppercase tracking-wider">
                {tm('chooseSize')}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {PIZZA_SIZES.map(option => {
                  const isSelected = size === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onSizeChange(option)}
                      aria-pressed={isSelected}
                      className={`px-2 py-1.5 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer flex flex-col items-center justify-center ${
                        isSelected
                          ? 'bg-[#D7261E] text-[#FFF6E9] border-[#FF6A13] shadow-sm'
                          : 'bg-[#1B1918] text-[#FFF6E9] border-[#FFF6E9]/12 hover:border-[#FF6A13]/45'
                      }`}
                    >
                      <span className={isSelected ? 'text-[#FFF6E9]' : 'text-[#FF6A13]'}>
                        {option}
                      </span>
                      <span className="num text-[10px] font-mono opacity-90">
                        {formatPrice(item.sizePrices![option], locale)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => addToCart(options)}
          className="w-full py-3 btn-fire font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer mt-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addToOrder')}</span>
        </button>
      </div>
    </div>
  );
}
