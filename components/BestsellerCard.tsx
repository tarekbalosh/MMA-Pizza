'use client';

import React from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import { 
  MenuItem, 
  SandwichSize, 
  withSizeVariant, 
  sizePrice, 
  getLocalized, 
  displayNames 
} from '@/lib/menuData';
import { formatPrice } from '@/lib/format';
import { useApp } from '@/app/providers';

interface BestsellerCardProps {
  item: MenuItem;
  locale: Locale;
  size: SandwichSize;
  onSizeChange: (size: SandwichSize) => void;
}

const pastelColors = ['bg-[#FFFBEA]', 'bg-[#F2F8EE]', 'bg-[#FDF0F3]', 'bg-[#FFF6ED]', 'bg-[#F4F7EB]'];

export default function BestsellerCard({ item, locale, size, onSizeChange }: BestsellerCardProps) {
  const t = useTranslations('home');
  const tm = useTranslations('menu');
  const { addToCart } = useApp();

  const orderedItem = withSizeVariant(item, size);
  const names = displayNames(item.name, locale);
  const options = {
    baseId: item.id,
    size: item.hasSizeOption ? size : undefined
  };

  // Derive a consistent pastel color based on the item id
  const charCode = item.id.charCodeAt(item.id.length - 1) || 0;
  const bgColor = pastelColors[charCode % pastelColors.length];

  return (
    <div 
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`relative flex flex-col h-full rounded-[32px] p-6 pt-32 text-center ${bgColor} transition-transform hover:-translate-y-2 duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-black/5`}
    >
      {/* Floating Circular Image */}
      <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 w-44 h-44 pointer-events-none drop-shadow-xl z-10">
        <div className="relative w-full h-full rounded-full overflow-hidden border-[6px] border-white shadow-sm bg-white">
          <Image
            src={item.image}
            alt={names.primary}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 200px"
          />
        </div>
        {item.tag && (
          <div className="absolute top-2 right-2 z-20 rtl:right-2 ltr:left-2 rtl:left-auto">
            <span className="px-2 py-0.5 text-[9px] font-bold bg-[#A52A2A] text-white rounded-full shadow-sm">
              {getLocalized(item.tag, locale)}
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1 flex flex-col justify-between space-y-5">
        <div className="space-y-3">
          <h3 className="font-extrabold text-lg sm:text-xl text-[#333333] tracking-tight">{names.primary}</h3>
          
          <div className="flex justify-center items-center gap-2">
            <span className="num text-[#A52A2A] font-bold text-lg font-mono">{formatPrice(orderedItem.price, locale)}</span>
          </div>
          
          {names.secondary && (
            <p className="bidi-follow text-[11px] sm:text-xs text-[#333333]/60 font-mono uppercase tracking-widest leading-none mt-1">
              {names.secondary}
            </p>
          )}
          
          {/* Size picker */}
          {item.hasSizeOption && (
            <div className="pt-3">
              <p className="text-[10px] font-bold text-[#333333]/50 mb-2">{tm('chooseSize')}:</p>
              <div className="flex gap-2 justify-center">
                {(['small', 'large'] as SandwichSize[]).map((option) => {
                  const isSelected = size === option;
                  return (
                    <button
                      key={option}
                      onClick={() => onSizeChange(option)}
                      aria-pressed={isSelected}
                      className={`min-w-[70px] px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        isSelected
                          ? 'bg-[#A52A2A] text-white border-[#A52A2A] shadow-sm'
                          : 'bg-white/60 text-[#333333] border-white hover:bg-white'
                      }`}
                    >
                      <span>{option === 'small' ? 'صغيرة' : 'كبيرة'}</span>
                      <span className="num text-[10px] font-mono opacity-80 mt-0.5">
                        {formatPrice(sizePrice(item, option), locale)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => addToCart(options)}
          className="w-full py-3 bg-white hover:bg-[#A52A2A] text-[#A52A2A] hover:text-white border border-[#A52A2A]/20 hover:border-[#A52A2A] font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm mt-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addToOrder')}</span>
        </button>
      </div>
    </div>
  );
}
