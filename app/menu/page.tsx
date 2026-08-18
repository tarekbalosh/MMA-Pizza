'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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
import {
  menuItems,
  categories,
  emptyCategoryIds,
  withCheeseVariant,
  withSizeVariant,
  withMeatVariant,
  sizePrice,
  meatPrice,
  MEAT_TYPE_LABELS,
  SandwichSize,
  MeatType
} from '@/lib/menuData';
import { useApp } from '@/app/providers';
import TiltCard from '@/components/TiltCard';
import ImageHover from '@/components/ImageHover';

export default function MenuPage() {
  const { addToCart, cart } = useApp();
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
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.englishName.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  return (
    <SharedLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-10 relative z-10 text-[#333333]">
        
        {/* Section Header */}
        <div className="text-right max-w-2xl ml-auto mb-6">
          <div className="inline-flex items-center gap-1.5 text-[#A52A2A] text-xs sm:text-sm font-bold uppercase tracking-wider mb-2">
            <Utensils className="w-4 h-4 text-[#A52A2A]" />
            <span>قائمة الضيافة الملكية</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-[#333333] font-sans leading-tight">
            استكشف <span className="text-[#A52A2A]">قائمة الطعام</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#333333]/70 mt-1 leading-relaxed">
            شاورما الدجاج، شاورما اللحم، الدجاج المشوي والبروستد والكرسبي، والإضافات. أضف الوجبات المفضلة لديك لتأكيد طلبك عبر الواتساب.
          </p>
        </div>

        {/* Filter and Search Bar Section */}
        <div className="space-y-6 bg-white rounded-md p-6 sm:p-8 border border-[#E5E5E5] shadow-xl text-right">
          
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            
            {/* Search Input */}
            <div className="w-full md:max-w-md relative">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن وجبتك المفضلة..."
                className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-5 py-3.5 pr-12 text-sm text-[#333333] placeholder-[#333333]/40 focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                dir="rtl"
              />
              <div className="absolute top-1/2 right-4 -translate-y-1/2 text-[#333333]/40">
                <Search className="w-4 h-4" />
              </div>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 left-4 -translate-y-1/2 text-xs text-[#A52A2A] hover:underline"
                >
                  مسح
                </button>
              )}
            </div>

            <div dir="rtl" className="shrink-0 text-xs text-[#333333]/70 font-semibold">
              تصفية حسب الرغبة والتصنيف:
            </div>
          </div>

          {/* Categories Tab Selector */}
          {/* dir=rtl so the strip starts at the right edge and scrolls leftwards, like the rest of the page */}
          <div dir="rtl" className="flex overflow-x-auto flex-nowrap scrollbar-hide gap-2.5 justify-start pb-2">
            {categories.map((cat) => {
              // Sections still waiting on their dishes are shown, but dimmed and un-clickable.
              const comingSoon = emptyCategoryIds.has(cat.id);

              return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                disabled={comingSoon}
                aria-disabled={comingSoon}
                title={comingSoon ? 'قريباً' : undefined}
                className={`shrink-0 whitespace-nowrap px-5 py-3 rounded-md text-xs sm:text-sm font-bold tracking-wide transition-all duration-300 ${
                  comingSoon
                    ? 'bg-[#FFFFFF] text-[#333333]/35 border border-dashed border-[#E5E5E5] cursor-not-allowed'
                    : activeCategory === cat.id
                    ? 'bg-[#333333] text-white border border-[#A52A2A]/35 shadow-md cursor-pointer'
                    : 'bg-[#FFFFFF] text-[#333333]/70 hover:bg-[#E5E5E5] border border-[#E5E5E5] cursor-pointer'
                }`}
              >
                <span className="block">{cat.name}</span>
                <span className="block text-[9px] sm:text-[10px] font-mono uppercase tracking-wide opacity-60">
                  {comingSoon ? 'قريباً / Soon' : cat.englishName}
                </span>
              </button>
              );
            })}
          </div>

        </div>

        {/* Menu Items Grid with framer-motion */}
        <div className="relative min-h-[400px]">
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-md border border-[#E5E5E5]">
              <div className="w-16 h-16 bg-[#FFFFFF] border border-[#E5E5E5] text-[#A52A2A] rounded-md flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#333333]">لم نجد وجبات مطابقة لبحثك</h3>
              <p className="text-xs text-[#333333]/50 mt-1 max-w-sm mx-auto">يرجى تجربة كلمات بحث بديلة أو مراجعة التصنيف النشط حالياً.</p>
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
                  const inCartCount = cart.find(i => i.menuItem.id === orderedItem.id)?.quantity || 0;

                  return (
                    <div
                      key={item.id}
                      className="h-full"
                    >
                      <TiltCard innerClassName="flex flex-col text-right h-full">
                        {/* Item Image Container */}
                        <div className="relative h-48 w-full overflow-hidden">
                          <ImageHover 
                            src={item.image} 
                            alt={item.name}
                          />
                        
                        {/* Highlight Tags */}
                        {item.tag && (
                          <span className="absolute top-3 right-3 whitespace-nowrap px-2.5 py-1 text-[9px] sm:text-[10px] font-extrabold bg-[#A52A2A] text-white rounded-md shadow-md pointer-events-none z-10">
                            {item.tag}
                          </span>
                        )}

                      </div>

                      {/* Item Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between text-right">
                        <div className="space-y-2">
                          {/* Price & Name Title */}
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[#A52A2A] font-bold text-sm sm:text-base font-mono tracking-tight shrink-0">
                              {orderedItem.price.toFixed(2)} RM
                            </span>
                            <h3 className="font-extrabold text-sm sm:text-base text-[#333333] group-hover:text-[#A52A2A] transition-colors leading-snug">
                              {item.name}
                            </h3>
                          </div>
                          
                          {/* English Translation */}
                          <p className="text-[10px] text-[#333333]/50 font-mono tracking-wide uppercase">
                            {item.englishName}
                          </p>

                          {/* Size picker: small or large sandwich */}
                          {item.hasSizeOption && (
                            <div dir="rtl" className="pt-1 space-y-1.5">
                              <p className="text-[10px] font-bold text-[#333333]/70">اختر الحجم (Choose size):</p>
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
                                    <span className="block">{option === 'small' ? 'صغيرة' : 'كبيرة'}</span>
                                    <span className="block text-[9px] font-mono opacity-70">
                                      {sizePrice(item, option).toFixed(2)} RM
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Meat picker: beef or lamb */}
                          {item.hasMeatOption && (
                            <div dir="rtl" className="pt-1 space-y-1.5">
                              <p className="text-[10px] font-bold text-[#333333]/70">اختر نوع اللحم (Choose meat):</p>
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
                                    <span className="block">{MEAT_TYPE_LABELS[option].name}</span>
                                    <span className="block text-[9px] font-mono opacity-70">
                                      {meatPrice(sizedItem, option).toFixed(2)} RM
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Second price: served with cheese */}
                          {item.cheesePrice !== undefined && (
                            <p className="text-xs text-[#333333]/70 font-bold">
                              مع جبن (With Cheese):{' '}
                              <span className="text-[#A52A2A] font-mono">
                                {item.cheesePrice.toFixed(2)} RM
                              </span>
                            </p>
                          )}
                        </div>

                        {/* Actions button */}
                        <div className="pt-4 mt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-2">
                          {inCartCount > 0 && (
                            <span className="text-[10px] bg-[#A52A2A]/10 border border-[#A52A2A]/30 text-[#A52A2A] px-2 py-1 rounded-md font-bold shrink-0">
                              مضاف ({inCartCount})
                            </span>
                          )}
                          <button
                            onClick={() => addToCart(orderedItem)}
                            className="flex-1 min-w-[104px] min-h-[44px] py-2 bg-[#A52A2A] hover:bg-[#8B0000] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer shadow-sm hover:shadow"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>أضف للطلب</span>
                          </button>
                          {item.cheesePrice !== undefined && (
                            <button
                              onClick={() => addToCart(withCheeseVariant(orderedItem))}
                              className="flex-1 min-w-[104px] min-h-[44px] py-2 bg-white hover:bg-[#E5E5E5] text-[#A52A2A] border border-[#A52A2A]/40 font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>أضف مع جبن</span>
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
