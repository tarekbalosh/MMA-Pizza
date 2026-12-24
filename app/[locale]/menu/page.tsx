'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import {
  Utensils,
  Search,
  Plus,
  Check,
  Flame,
  ShoppingBag,
  X
} from 'lucide-react';
import SharedLayout from '@/components/SharedLayout';
import PageHero from '@/components/PageHero';
import {
  PIZZA_SIZES,
  STAR_TIERS,
  MenuItem,
  CategoryId,
  PizzaSize,
  getVisibleCategories,
  getVisibleItems,
  getLocalized,
  displayNames,
  getItemPrice,
  formatStars,
  entryKey
} from '@/lib/menuData';
import { formatPrice } from '@/lib/format';
import type { Locale } from '@/i18n/routing';
import { useApp } from '@/app/providers';

export default function MenuPage() {
  const { menu, addToCart, cart, totalCartCount, totalCartPrice, setCartOpen, rotiSummary } = useApp();
  const locale = useLocale() as Locale;
  const t = useTranslations('menu');

  const activeMenuCategories = useMemo(() => getVisibleCategories(menu), [menu]);
  const activeMenuItems = useMemo(() => getVisibleItems(menu), [menu]);
  const { settings } = menu;

  const [activeCategory, setActiveCategory] = useState<CategoryId>(
    activeMenuCategories[0]?.id ?? 'pizza'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, PizzaSize>>({});
  const [selectedCheese, setSelectedCheese] = useState<Record<string, boolean>>({});
  const [headerHeight, setHeaderHeight] = useState<number>(76);

  // Keep sticky category bar pinned flush beneath #app-header across resize & scroll transitions
  useEffect(() => {
    const header = document.getElementById('app-header');
    if (!header) return;
    const update = () => setHeaderHeight(Math.round(header.getBoundingClientRect().height));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(header);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);

  // Filter items by search query across English & Arabic names, ingredients, and notes
  const normalizedQuery = searchQuery.toLowerCase().trim();
  const filteredItems = useMemo(() => {
    if (!normalizedQuery) return activeMenuItems;
    return activeMenuItems.filter(item => {
      const inName =
        item.name.en.toLowerCase().includes(normalizedQuery) ||
        item.name.ar.toLowerCase().includes(normalizedQuery);
      const inIngredients =
        item.ingredients &&
        (item.ingredients.en.toLowerCase().includes(normalizedQuery) ||
          item.ingredients.ar.toLowerCase().includes(normalizedQuery));
      const inNotes =
        item.notes &&
        (item.notes.en.toLowerCase().includes(normalizedQuery) ||
          item.notes.ar.toLowerCase().includes(normalizedQuery));
      return Boolean(inName || inIngredients || inNotes);
    });
  }, [activeMenuItems, normalizedQuery]);

  // Visible categories
  const visibleCategories = useMemo(
    () =>
      activeMenuCategories.filter(cat =>
        filteredItems.some(item => item.category === cat.id)
      ),
    [activeMenuCategories, filteredItems]
  );

  // Scroll-spy to highlight the active category in the sticky bar
  useEffect(() => {
    const handleScroll = () => {
      const offset = 200;
      let current: CategoryId = visibleCategories[0]?.id ?? 'pizza';
      for (const cat of visibleCategories) {
        const el = document.getElementById(`section-${cat.id}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = cat.id;
          }
        }
      }
      setActiveCategory(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleCategories]);

  const scrollToCategory = (catId: CategoryId) => {
    setActiveCategory(catId);
    const el = document.getElementById(`section-${catId}`);
    if (el) {
      const yOffset = -(headerHeight + 76);
      const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const renderItemCard = (item: MenuItem) => {
    const size: PizzaSize = selectedSizes[item.id] ?? 'S';
    const withCheese = Boolean(selectedCheese[item.id]);
    const currentPrice = getItemPrice(item, {
      size: item.sizePrices ? size : undefined,
      cheese: item.cheeseAddonPrice ? withCheese : undefined
    });
    const names = displayNames(item.name, locale);
    const cartOpts = {
      baseId: item.id,
      size: item.sizePrices ? size : undefined,
      cheese: item.cheeseAddonPrice && withCheese ? true : undefined
    };
    const currentKey = entryKey(cartOpts);
    const inCartCount = cart.find(line => line.key === currentKey)?.quantity ?? 0;

    const isSoldOut = Boolean(item.soldOut);

    return (
      <article
        key={item.id}
        data-item-id={item.id}
        className={`group bg-[#272220] rounded-2xl border border-[#FFF6E9]/10 shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-all duration-300 flex flex-col overflow-hidden text-start h-full ${
          isSoldOut
            ? 'opacity-75'
            : 'hover:border-[#FF6A13]/45 hover:shadow-[0_16px_40px_rgba(215,38,30,0.16)]'
        }`}
      >
        {/* Photo Header */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1B1918]">
          <Image
            src={item.image}
            alt={names.primary}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover transition-transform duration-500 ease-out ${
              isSoldOut ? 'grayscale-[55%]' : 'group-hover:scale-105'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1918]/70 via-transparent to-[#1B1918]/20 pointer-events-none" />

          {isSoldOut && (
            <div className="absolute inset-0 z-20 bg-[#1B1918]/55 flex items-center justify-center">
              <span className="px-4 py-1.5 rounded-xl bg-[#D7261E] text-[#FFF6E9] font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-lg border border-[#FFF6E9]/25">
                {locale === 'ar' ? 'نفد حالياً' : 'Sold Out'}
              </span>
            </div>
          )}

          {/* Star Tier Badge on Pizzas (Gold reserved for star tiers) */}
          {item.stars && (
            <div className="absolute top-3 start-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1B1918]/90 backdrop-blur-sm border border-[#F2B32B]/40 shadow-md">
              <span className="text-[#F2B32B] text-xs sm:text-sm tracking-widest leading-none">
                {formatStars(item.stars)}
              </span>
            </div>
          )}

          {/* Spicy Badge */}
          {item.spicy && (
            <div className="absolute top-3 end-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D7261E] text-[#FFF6E9] text-[11px] font-extrabold uppercase tracking-wide shadow-md">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>🌶️ {t('spicyBadge')}</span>
            </div>
          )}

          {/* Roti Bundle Pill */}
          {item.isRoti && (
            <div className="absolute top-3 start-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B1918]/90 text-[#F2B32B] text-[11px] font-extrabold tracking-wide shadow-md border border-[#F2B32B]/35">
              <span className="num">
                1 pc {formatPrice(settings.rotiSinglePrice)} · {settings.rotiBundleSize} pcs{' '}
                {formatPrice(settings.rotiBundlePrice)}
              </span>
            </div>
          )}

          {/* In-Cart Counter Badge */}
          {inCartCount > 0 && (
            <div className="absolute bottom-3 end-3 z-10 px-2.5 py-1 rounded-lg btn-fire text-[11px] font-extrabold">
              {t('inCart', { count: inCartCount })}
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            {/* Title & Live Price */}
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#FFF6E9] group-hover:text-[#FF6A13] transition-colors leading-snug tracking-wide">
                  {names.primary}
                  {item.spicy && (
                    <span className="ms-1.5 inline-block text-xs font-sans font-bold text-[#FF6A13]">
                      🌶️ {t('spicyInline')}
                    </span>
                  )}
                </h3>
                <p
                  dir={locale === 'ar' ? 'ltr' : 'rtl'}
                  className="text-[11px] text-[#CFC3B8] font-medium mt-0.5 text-start"
                >
                  {names.secondary}
                </p>
              </div>
              <span
                data-testid={`price-${item.id}`}
                className="num shrink-0 px-2.5 py-1 rounded-lg bg-[#D7261E]/20 border border-[#D7261E]/35 text-[#FFF6E9] font-black text-sm sm:text-base font-mono tracking-tight"
              >
                {formatPrice(currentPrice, locale)}
              </span>
            </div>

            {/* Ingredients */}
            {item.ingredients && (
              <p className="text-xs sm:text-[13px] text-[#CFC3B8] leading-relaxed pt-0.5">
                {getLocalized(item.ingredients, locale)}
              </p>
            )}

            {/* Notes (e.g. "serves 5") */}
            {item.notes && (
              <p className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F2B32B]/15 border border-[#F2B32B]/30 text-[11px] font-bold text-[#F2B32B]">
                {getLocalized(item.notes, locale)}
              </p>
            )}
          </div>

          {/* Interactive Controls & Add to Cart */}
          <div className="space-y-3 pt-3 border-t border-[#FFF6E9]/10">
            {/* S / M / L Size Selector for Tiered Pizzas */}
            {item.sizePrices && (
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-[#CFC3B8] uppercase tracking-wider">
                  {t('chooseSize')}
                </span>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t('chooseSize')}>
                  {PIZZA_SIZES.map(option => {
                    const active = size === option;
                    const optPrice = item.sizePrices![option];
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setSelectedSizes(prev => ({ ...prev, [item.id]: option }))
                        }
                        aria-pressed={active}
                        className={`min-h-[42px] px-2 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex flex-col items-center justify-center ${
                          active
                            ? 'bg-[#D7261E] text-[#FFF6E9] border-[#FF6A13] shadow-sm'
                            : 'bg-[#1B1918] text-[#FFF6E9] border-[#FFF6E9]/12 hover:border-[#FF6A13]/45'
                        }`}
                      >
                        <span className={active ? 'text-[#FFF6E9]' : 'text-[#FF6A13]'}>
                          {option}
                        </span>
                        <span className="num text-[11px] font-mono opacity-90">
                          {formatPrice(optPrice, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Shawarma Optional Cheese Add-on (+RM2) */}
            {item.cheeseAddonPrice !== undefined && (
              <button
                type="button"
                onClick={() =>
                  setSelectedCheese(prev => ({ ...prev, [item.id]: !prev[item.id] }))
                }
                aria-pressed={withCheese}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                  withCheese
                    ? 'bg-[#D7261E]/25 text-[#FFF6E9] border-[#FF6A13]'
                    : 'bg-[#1B1918] text-[#FFF6E9] border-[#FFF6E9]/12 hover:border-[#FF6A13]/45'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border ${
                      withCheese
                        ? 'bg-[#D7261E] border-[#FF6A13] text-[#FFF6E9]'
                        : 'bg-[#272220] border-[#FFF6E9]/25'
                    }`}
                  >
                    {withCheese && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span>{t('cheeseAddonLabel')}</span>
                </span>
                <span className="num font-mono font-extrabold text-[#F2B32B]">
                  +{formatPrice(item.cheeseAddonPrice, locale)}
                </span>
              </button>
            )}

            {/* Action Buttons */}
            {isSoldOut ? (
              <button
                type="button"
                disabled
                className="w-full min-h-[44px] py-2.5 px-4 bg-[#1B1918] text-[#CFC3B8]/60 border border-[#FFF6E9]/10 font-extrabold text-xs sm:text-sm rounded-xl cursor-not-allowed"
              >
                {locale === 'ar' ? 'غير متوفر حالياً' : 'Currently Sold Out'}
              </button>
            ) : item.isRoti ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => addToCart(cartOpts, 1)}
                  className="min-h-[44px] px-3 py-2.5 btn-fire font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="num">
                    {locale === 'ar'
                      ? `1 قطعة (${formatPrice(settings.rotiSinglePrice)})`
                      : `1 pc (${formatPrice(settings.rotiSinglePrice)})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(cartOpts, settings.rotiBundleSize)}
                  className="min-h-[44px] px-3 py-2.5 bg-[#1B1918] hover:bg-[#332C29] text-[#FFF6E9] border border-[#F2B32B]/45 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#F2B32B] shrink-0" />
                  <span className="num">
                    {locale === 'ar'
                      ? `${settings.rotiBundleSize} قطع (${formatPrice(settings.rotiBundlePrice)})`
                      : `${settings.rotiBundleSize} pcs (${formatPrice(settings.rotiBundlePrice)})`}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(cartOpts)}
                className="w-full min-h-[44px] py-2.5 px-4 btn-fire font-extrabold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t('addToOrder')}</span>
                <span className="num font-mono opacity-95">
                  · {formatPrice(currentPrice, locale)}
                </span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <SharedLayout>
      <PageHero
        badge={t('badge')}
        titleLead={t('titleLead')}
        titleAccent={t('titleAccent')}
        lead={t('lead')}
        icon={Utensils}
        image="/images/menu/pizza-super-supreme-beef.webp"
        imageAlt={t('heroImageAlt')}
      />

      {/* STICKY CATEGORY NAVIGATION BAR */}
      <div
        id="sticky-category-nav"
        style={{ top: `${headerHeight}px` }}
        className="sticky z-30 bg-[#1B1918]/95 backdrop-blur-md border-y border-[#FFF6E9]/10 shadow-lg transition-[top] duration-200"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3">
          <nav
            aria-label={t('filterLabel')}
            className="flex items-center gap-2 overflow-x-auto scrollbar-hide"
          >
            {activeMenuCategories.map(cat => {
              const isActive = activeCategory === cat.id;
              const hasMatches = visibleCategories.some(v => v.id === cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  disabled={!hasMatches}
                  onClick={() => scrollToCategory(cat.id)}
                  className={`shrink-0 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                    !hasMatches
                      ? 'opacity-35 cursor-not-allowed text-[#CFC3B8]/50 bg-[#272220]'
                      : isActive
                      ? 'btn-fire'
                      : 'bg-[#272220] text-[#FFF6E9] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/45'
                  }`}
                >
                  {getLocalized(cat.name, locale)}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-28 space-y-12 relative z-10 text-[#FFF6E9]">
        {/* Search Bar */}
        <div className="bg-[#272220] rounded-2xl p-4 sm:p-5 border border-[#FFF6E9]/10 shadow-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full bg-[#1B1918] border border-[#FFF6E9]/12 rounded-xl px-4 py-3 pe-11 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:ring-2 focus:ring-[#FF6A13]/20 focus:outline-none text-start transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('clearSearch')}
                className="absolute top-1/2 end-3 -translate-y-1/2 p-1.5 rounded-lg bg-[#272220] hover:bg-[#D7261E] text-[#CFC3B8] hover:text-[#FFF6E9] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Search className="w-4 h-4 text-[#CFC3B8] absolute top-1/2 end-4 -translate-y-1/2 pointer-events-none" />
            )}
          </div>
          <div className="text-xs font-bold text-[#CFC3B8] px-1 shrink-0 text-start sm:text-end">
            {t('showingCount', { count: filteredItems.length })}
          </div>
        </div>

        {/* Empty Search State */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-[#272220] rounded-2xl border border-[#FFF6E9]/10">
            <div className="w-14 h-14 bg-[#D7261E]/15 text-[#FF6A13] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#FFF6E9]">{t('emptyTitle')}</h3>
            <p className="text-xs text-[#CFC3B8] mt-1 max-w-sm mx-auto">{t('emptyBody')}</p>
          </div>
        ) : (
          <div className="space-y-16">
            {visibleCategories.map(cat => {
              const sectionItems = filteredItems.filter(item => item.category === cat.id);
              const catNames = displayNames(cat.name, locale);

              return (
                <section
                  key={cat.id}
                  id={`section-${cat.id}`}
                  className="scroll-mt-44 space-y-6"
                >
                  {/* Section Banner Header */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#FFF6E9]/15">
                    <div className="space-y-1 text-start">
                      <div className="inline-flex items-center gap-2.5">
                        <span className="w-2.5 h-7 rounded-sm bg-gradient-to-b from-[#D7261E] to-[#FF6A13] inline-block" />
                        <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#FFF6E9]">
                          {catNames.primary}
                        </h2>
                        <span className="bidi-follow text-xs sm:text-sm font-bold text-[#CFC3B8] uppercase tracking-wider">
                          / {catNames.secondary}
                        </span>
                      </div>
                      {cat.subtitle && (
                        <p className="text-xs sm:text-sm font-bold text-[#FF6A13] ps-5">
                          {getLocalized(cat.subtitle, locale)}
                        </p>
                      )}
                    </div>

                    {/* Live Roti Mix-and-Match Status Pill */}
                    {cat.id === 'roti' && rotiSummary.totalRotiQty > 0 && (
                      <div className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#272220] border border-[#F2B32B]/40 text-[#FFF6E9] text-xs font-bold flex items-center gap-2">
                        <span className="text-[#F2B32B] num">
                          {rotiSummary.totalRotiQty} pcs
                        </span>
                        <span className="text-[#CFC3B8]">·</span>
                        <span className="num">
                          {formatPrice(rotiSummary.bundleTotal, locale)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Pizza Section Grouped by Star Tiers (3★, 4★, 5★) */}
                  {cat.id === 'pizza' ? (
                    <div className="space-y-10">
                      {STAR_TIERS.map(tier => {
                        const tierItems = sectionItems.filter(i => i.stars === tier);
                        if (!tierItems.length) return null;
                        const prices = settings.pizzaTierPrices[String(tier) as '3' | '4' | '5'];

                        return (
                          <div key={tier} className="space-y-5">
                            {/* Star Tier Bar — Crown Gold strictly for stars */}
                            <div
                              className={`rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-md border ${
                                tier === 5
                                  ? 'bg-[#272220] border-[#F2B32B]/45'
                                  : tier === 4
                                  ? 'bg-[#272220] border-[#FF6A13]/40'
                                  : 'bg-[#272220] border-[#FFF6E9]/12'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-display font-bold text-xl sm:text-2xl uppercase tracking-wide text-[#FFF6E9]">
                                  {t('pizzaTierHeading')}
                                </span>
                                <span className="text-[#F2B32B] text-lg sm:text-xl tracking-widest leading-none">
                                  {formatStars(tier)}
                                </span>
                              </div>
                              <div className="num flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-mono font-extrabold text-[#FFF6E9]">
                                <span className="px-2.5 py-1 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10">
                                  S {formatPrice(prices.S)}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10">
                                  M {formatPrice(prices.M)}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10">
                                  L {formatPrice(prices.L)}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                              {tierItems.map(renderItemCard)}
                            </div>
                          </div>
                        );
                      })}
                      {sectionItems.some(i => !i.stars) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {sectionItems.filter(i => !i.stars).map(renderItemCard)}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {sectionItems.map(renderItemCard)}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom Cart Summary Bar */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-5 start-5 end-24 sm:end-auto sm:start-6 z-40 max-w-md">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-[#272220] hover:bg-[#332C29] text-[#FFF6E9] shadow-[0_14px_40px_rgba(0,0,0,0.8)] border border-[#FF6A13]/45 flex items-center justify-between gap-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg btn-fire font-black text-xs flex items-center justify-center">
                {totalCartCount}
              </span>
              <span className="font-extrabold text-xs sm:text-sm flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-[#FF6A13]" />
                {t('viewOrderBar')}
              </span>
            </div>
            <span className="num font-mono font-black text-sm sm:text-base text-[#F2B32B]">
              {formatPrice(totalCartPrice, locale)}
            </span>
          </button>
        </div>
      )}
    </SharedLayout>
  );
}
