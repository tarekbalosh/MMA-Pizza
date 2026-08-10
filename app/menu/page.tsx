'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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
import { menuItems, categories, MenuItem } from '@/lib/menuData';
import { useApp } from '@/app/providers';
import TiltCard from '@/components/TiltCard';
import ImageHover from '@/components/ImageHover';

export default function MenuPage() {
  const { addToCart, cart } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Handle filtering
  const filteredItems = menuItems.filter(item => {
    // Category check
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    
    // Search query check (search across name, englishName, and description)
    const normalizedQuery = searchQuery.toLowerCase().trim();
    const matchesSearch = !normalizedQuery || 
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.englishName.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery);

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
            استكشف <span className="text-[#A52A2A]">المنيو الكامل</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#333333]/70 mt-1 leading-relaxed">
            تصفح وجبات الشاورما الشهية، ومندي لحم الحنيذ والمندي الملكي، والبيتزا والمعجنات الحجرية والبطاطا المقرمشة. أضف الوجبات المفضلة لديك لتأكيد طلبك عبر الواتساب.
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
                placeholder="ابحث عن وجبتك المفضلة (شاورما، مندي، كريسبي...)"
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

            <div className="shrink-0 text-xs text-[#333333]/70 font-semibold">
              تصفية حسب الرغبة والتصنيف:
            </div>
          </div>

          {/* Categories Tab Selector */}
          <div className="flex overflow-x-auto flex-nowrap scrollbar-hide gap-2.5 justify-start md:justify-end pb-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-3 rounded-md text-xs sm:text-sm font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#333333] text-white border border-[#A52A2A]/35 shadow-md'
                    : 'bg-[#FFFFFF] text-[#333333]/70 hover:bg-[#E5E5E5] border border-[#E5E5E5]'
                }`}
              >
                {cat.name}
              </button>
            ))}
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
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item) => {
                  const inCartCount = cart.find(i => i.menuItem.id === item.id)?.quantity || 0;
 
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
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
                          <span className="absolute top-3 right-3 px-2.5 py-1 text-[9px] sm:text-[10px] font-extrabold bg-[#A52A2A] text-white rounded-md shadow-md pointer-events-none z-10">
                            {item.tag}
                          </span>
                        )}

                        {item.spicy && (
                          <span className="absolute top-3 left-3 px-2 py-0.5 text-[10px] font-bold bg-red-600/90 text-white rounded-md shadow-md flex items-center gap-0.5 pointer-events-none z-10">
                            🌶️ حار
                          </span>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between text-right">
                        <div className="space-y-2">
                          {/* Price & Name Title */}
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[#A52A2A] font-bold text-sm sm:text-base font-mono tracking-tight shrink-0">
                              {item.price.toFixed(2)} RM
                            </span>
                            <h3 className="font-extrabold text-sm sm:text-base text-[#333333] group-hover:text-[#A52A2A] transition-colors leading-snug">
                              {item.name}
                            </h3>
                          </div>
                          
                          {/* English Translation */}
                          <p className="text-[10px] text-[#333333]/50 font-mono tracking-wide uppercase">
                            {item.englishName}
                          </p>

                          {/* Description */}
                          <p className="text-xs text-[#333333]/70 leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        {/* Actions button */}
                        <div className="pt-4 mt-4 border-t border-[#E5E5E5] flex items-center gap-2">
                          {inCartCount > 0 && (
                            <span className="text-[10px] bg-[#A52A2A]/10 border border-[#A52A2A]/30 text-[#A52A2A] px-2 py-1 rounded-md font-bold shrink-0">
                              مضاف ({inCartCount})
                            </span>
                          )}
                          <button 
                            onClick={() => addToCart(item)}
                            className="flex-1 min-h-[44px] py-2 bg-[#A52A2A] hover:bg-[#8B0000] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer shadow-sm hover:shadow"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>أضف للطلب</span>
                          </button>
                        </div>
                      </div>
                    </TiltCard>
                  </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

      </div>
    </SharedLayout>
  );
}
