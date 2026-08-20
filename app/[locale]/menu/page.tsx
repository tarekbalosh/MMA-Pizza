'use client';

import React, { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Utensils, 
  Search, 
  Plus, 
  Clock, 
  MapPin, 
  ChevronRight, 
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import SharedLayout from '@/components/SharedLayout';
import PageHero from '@/components/PageHero';
import {
  menuItems,
  categories,
  emptyCategoryIds,
  withSizeVariant,
  withMeatVariant,
  sizePrice,
  meatPrice,
  getLocalized,
  displayNames,
  entryKey,
  MEAT_TYPE_LABELS,
  SandwichSize,
  MeatType
} from '@/lib/menuData';
import { formatPrice } from '@/lib/format';
import type { Locale } from '@/i18n/routing';
import { useApp } from '@/app/providers';
import TiltCard from '@/components/TiltCard';
import ImageHover from '@/components/ImageHover';

export default function MenuPage() {
  const { addToCart, cart } = useApp();
  const locale = useLocale() as Locale;
  const t = useTranslations('menu');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  // Chosen size per sandwich card; anything not listed defaults to the small size.
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SandwichSize>>({});
  // Chosen cut per meat dish; anything not listed defaults to beef.
  const [selectedMeats, setSelectedMeats] = useState<Record<string, MeatType>>({});

  // Handle filtering
  const filteredItems = menuItems.filter(item => {
    // Category check
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    
    // Search query check (search across the Arabic and English names)
    const normalizedQuery = searchQuery.toLowerCase().trim();
    const matchesSearch = !normalizedQuery ||
      item.name.ar.toLowerCase().includes(normalizedQuery) ||
      item.name.en.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  return (
    <SharedLayout>
      <PageHero
        badge={t('badge')}
        titleLead={t('titleLead')}
        titleAccent={t('titleAccent')}
        lead={t('lead')}
        icon={Utensils}
        image="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=50"
        imageAlt={t('heroImageAlt')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 space-y-10 relative z-10 text-[#333333]">

        {/* Filter and Search Bar Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="space-y-6 bg-white/90 backdrop-blur-xl rounded-2xl p-6 sm:p-8 border border-white/50 shadow-xl shadow-black/5 text-start relative overflow-hidden"
        >
          {/* Subtle gradient background decoration */}
          <div className="absolute -top-24 -end-24 w-48 h-48 bg-[#A52A2A]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -start-24 w-48 h-48 bg-[#333333]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row gap-4 items-center justify-between relative z-10">
            
            <div className="shrink-0 flex items-center gap-2 text-sm text-[#333333] font-extrabold tracking-wide">
              <Sparkles className="w-4 h-4 text-[#A52A2A]" />
              {t('filterLabel')}
            </div>
            {/* Search Input */}
            <div className="w-full md:max-w-md relative group">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full bg-white/80 backdrop-blur-sm border border-[#E5E5E5] rounded-xl px-5 py-3.5 pe-12 text-sm text-[#333333] placeholder-[#333333]/40 focus:border-[#A52A2A] focus:ring-4 focus:ring-[#A52A2A]/10 focus:outline-none text-start transition-all duration-300 shadow-sm group-hover:shadow-md"
              />
              <div className="absolute top-1/2 end-4 -translate-y-1/2 text-[#333333]/40 transition-colors duration-300 group-focus-within:text-[#A52A2A]">
                <Search className="w-4 h-4" />
              </div>
              <AnimatePresence>
                {searchQuery && (
                  <motion.button 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => setSearchQuery('')}
                    className="absolute top-1/2 start-4 -translate-y-1/2 text-[11px] font-bold bg-[#A52A2A]/10 text-[#A52A2A] hover:bg-[#A52A2A] hover:text-white px-2 py-1 rounded-md transition-colors"
                  >
                    {t('clearSearch')}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Categories Tab Selector */}
          {/* The strip starts at the reading edge and scrolls away from it. */}
          <div className="flex overflow-x-auto flex-nowrap scrollbar-hide gap-3 justify-start pb-2 pt-2 relative z-10 px-1">
            {categories.map((cat) => {
              // Sections still waiting on their dishes are shown, but dimmed and un-clickable.
              const comingSoon = emptyCategoryIds.has(cat.id);
              const isActive = activeCategory === cat.id;

              return (
              <motion.button
                key={cat.id}
                whileHover={!comingSoon ? { y: -2 } : {}}
                whileTap={!comingSoon ? { scale: 0.95 } : {}}
                onClick={() => setActiveCategory(cat.id)}
                disabled={comingSoon}
                aria-disabled={comingSoon}
                title={comingSoon ? t('comingSoon') : undefined}
                className={`relative shrink-0 whitespace-nowrap px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-colors duration-300 ${
                  comingSoon
                    ? 'bg-[#F9F9F9] text-[#333333]/30 border border-dashed border-[#E5E5E5] cursor-not-allowed'
                    : isActive
                    ? 'text-white shadow-lg shadow-[#A52A2A]/20'
                    : 'bg-white text-[#333333]/70 hover:bg-[#F5F5F5] border border-[#E5E5E5] hover:border-[#D5D5D5] cursor-pointer'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeCategoryIndicator"
                    className="absolute inset-0 bg-gradient-to-r from-[#A52A2A] to-[#8B0000] rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex flex-col items-center">
                  <span className="block">{getLocalized(cat.name, locale)}</span>
                  <span className={`block text-[9px] sm:text-[10px] font-mono uppercase tracking-wide mt-0.5 ${isActive ? 'opacity-80 text-white' : 'opacity-50'}`}>
                    {comingSoon ? t('comingSoonBadge') : displayNames(cat.name, locale).secondary}
                  </span>
                </div>
              </motion.button>
              );
            })}
          </div>

        </motion.div>

        {/* Menu Items Grid with framer-motion */}
        <div className="relative min-h-[400px]">
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-md border border-[#E5E5E5]">
              <div className="w-16 h-16 bg-[#FFFFFF] border border-[#E5E5E5] text-[#A52A2A] rounded-md flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#333333]">{t('emptyTitle')}</h3>
              <p className="text-xs text-[#333333]/50 mt-1 max-w-sm mx-auto">{t('emptyBody')}</p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
              
                {filteredItems.map((item) => {
                  const size: SandwichSize = selectedSizes[item.id] ?? 'small';
                  const meat: MeatType = selectedMeats[item.id] ?? 'beef';
                  const sizedItem = withSizeVariant(item, size);
                  const orderedItem = withMeatVariant(sizedItem, meat);
                  const names = displayNames(item.name, locale);
                  // What this card would add: the dish plus the options picked on it.
                  const options = {
                    baseId: item.id,
                    size: item.hasSizeOption ? size : undefined,
                    meat: item.hasMeatOption ? meat : undefined
                  };
                  const orderedKey = entryKey(options);
                  const inCartCount = cart.find(line => line.key === orderedKey)?.quantity || 0;

                  return (
                    <div
                      key={item.id}
                      className="h-full"
                    >
                      <TiltCard innerClassName="flex flex-col text-start h-full">
                        {/* Item Image Container */}
                        <div className="relative h-48 w-full overflow-hidden">
                          <ImageHover 
                            src={item.image} 
                            alt={names.primary}
                          />
                        
                        {/* Highlight Tags */}
                        {item.tag && (
                          <span className="absolute top-3 end-3 whitespace-nowrap px-2.5 py-1 text-[9px] sm:text-[10px] font-extrabold bg-[#A52A2A] text-white rounded-md shadow-md pointer-events-none z-10">
                            {getLocalized(item.tag, locale)}
                          </span>
                        )}

                      </div>

                      {/* Item Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between text-start">
                        <div className="space-y-2">
                          {/* Price & Name Title */}
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-extrabold text-sm sm:text-base text-[#333333] group-hover:text-[#A52A2A] transition-colors leading-snug">
                              {names.primary}
                            </h3>
                            <span className="num text-[#A52A2A] font-bold text-sm sm:text-base font-mono tracking-tight shrink-0">
                              {formatPrice(orderedItem.price, locale)}
                            </span>
                          </div>
                          
                          {/* The other language, as a secondary line */}
                          <p className="bidi-follow text-[10px] text-[#333333]/50 font-mono tracking-wide uppercase">
                            {names.secondary}
                          </p>

                          {/* Size picker: small or large sandwich */}
                          {item.hasSizeOption && (
                            <div className="pt-1 space-y-1.5">
                              <p className="text-[10px] font-bold text-[#333333]/70">{t('chooseSize')}:</p>
                              <div className="flex gap-2">
                                {(['small', 'large'] as SandwichSize[]).map((option) => (
                                  <button
                                    key={option}
                                    onClick={() => setSelectedSizes(prev => ({ ...prev, [item.id]: option }))}
                                    aria-pressed={size === option}
                                    className={`flex-1 min-h-[40px] px-2 py-1.5 rounded-md text-[11px] font-bold border transition-all duration-300 cursor-pointer ${
                                      size === option
                                        ? 'bg-[#A52A2A] text-white border-[#A52A2A] shadow-sm'
                                        : 'bg-white text-[#333333]/70 border-[#E5E5E5] hover:bg-[#E5E5E5]'
                                    }`}
                                  >
                                    <span className="block">{option === 'small' ? t('sizeSmall') : t('sizeLarge')}</span>
                                    <span className="num block text-[9px] font-mono opacity-70">
                                      {formatPrice(sizePrice(item, option), locale)}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Meat picker: beef or lamb */}
                          {item.hasMeatOption && (
                            <div className="pt-1 space-y-1.5">
                              <p className="text-[10px] font-bold text-[#333333]/70">{t('chooseMeat')}:</p>
                              <div className="flex gap-2">
                                {(['beef', 'lamb'] as MeatType[]).map((option) => (
                                  <button
                                    key={option}
                                    onClick={() => setSelectedMeats(prev => ({ ...prev, [item.id]: option }))}
                                    aria-pressed={meat === option}
                                    className={`flex-1 min-h-[40px] px-2 py-1.5 rounded-md text-[11px] font-bold border transition-all duration-300 cursor-pointer ${
                                      meat === option
                                        ? 'bg-[#A52A2A] text-white border-[#A52A2A] shadow-sm'
                                        : 'bg-white text-[#333333]/70 border-[#E5E5E5] hover:bg-[#E5E5E5]'
                                    }`}
                                  >
                                    <span className="block">{getLocalized(MEAT_TYPE_LABELS[option], locale)}</span>
                                    <span className="num block text-[9px] font-mono opacity-70">
                                      {formatPrice(meatPrice(sizedItem, option), locale)}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Second price: served with cheese */}
                          {item.cheesePrice !== undefined && (
                            <p className="text-xs text-[#333333]/70 font-bold">
                              {t('withCheeseLabel')}:{' '}
                              <span className="num text-[#A52A2A] font-mono">
                                {formatPrice(item.cheesePrice, locale)}
                              </span>
                            </p>
                          )}
                        </div>

                        {/* Actions button */}
                        <div className="pt-4 mt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-2">
                          {inCartCount > 0 && (
                            <span className="text-[10px] bg-[#A52A2A]/10 border border-[#A52A2A]/30 text-[#A52A2A] px-2 py-1 rounded-md font-bold shrink-0">
                              {t('inCart', { count: inCartCount })}
                            </span>
                          )}
                          <button
                            onClick={() => addToCart(options)}
                            className="flex-1 min-w-[104px] min-h-[44px] py-2 bg-[#A52A2A] hover:bg-[#8B0000] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer shadow-sm hover:shadow"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{t('addToOrder')}</span>
                          </button>
                          {item.cheesePrice !== undefined && (
                            <button
                              onClick={() => addToCart({ ...options, cheese: true })}
                              className="flex-1 min-w-[104px] min-h-[44px] py-2 bg-white hover:bg-[#E5E5E5] text-[#A52A2A] border border-[#A52A2A]/40 font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>{t('addWithCheese')}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </TiltCard>
                  </div>
                  );
                })}
            </div>
          )}
        </div>

      </div>
    </SharedLayout>
  );
}
