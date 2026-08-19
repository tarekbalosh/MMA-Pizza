'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { 
  MapPin, 
  Phone, 
  Clock, 
  ShoppingBag, 
  Plus, 
  Calendar, 
  Check, 
  Utensils, 
  Leaf, 
  ArrowLeft,
  MessageCircle,
  Award,
  Users,
  Compass,
  ArrowRight
} from 'lucide-react';
import SharedLayout from '@/components/SharedLayout';
import {
  menuItems,
  withSizeVariant,
  sizePrice,
  entryKey,
  getLocalized,
  displayNames,
  SandwichSize
} from '@/lib/menuData';
import { formatPrice } from '@/lib/format';
import type { Locale } from '@/i18n/routing';
import { useApp } from '@/app/providers';
import TiltCard from '@/components/TiltCard';
import ImageHover from '@/components/ImageHover';
import ReviewSlider from '@/components/ReviewSlider';

// Split by word first, then by letter, so a word never breaks across two lines
// and Arabic letters stay joined.
function splitLatin(phrase: string) {
  let offset = 0;
  return phrase.split(' ').map((word) => {
    const chars = word.split('').map((char, i) => ({ char, index: offset + i }));
    offset += word.length + 1; // +1 keeps the space in the delay cadence
    return chars;
  });
}

export default function Home() {
  const { addToCart, setReservationOpen } = useApp();
  const locale = useLocale() as Locale;
  const t = useTranslations('home');
  const tm = useTranslations('menu');
  const tc = useTranslations('common');

  const arabicWords = t('heroWords').split(' ');
  const latinWordChars = splitLatin(t('heroLatin'));
  // Chosen size per sandwich card; anything not listed defaults to the small size.
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SandwichSize>>({});

  // Selected elegant showpieces (3 items)
  const bestsellers = menuItems.filter(item => item.tag).slice(0, 3);

  return (
    <SharedLayout>
      {/* IMMERSIVE FULL-WIDTH DARK HERO BANNER */}
      <section 
        id="hero" 
        className="relative w-full h-[100vh] min-h-[600px] flex items-center justify-center overflow-hidden"
      >
        {/* Full Screen Background Image */}
        <Image
          src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1920&q=50"
          alt={t('heroImageAlt')}
          priority
          fill
          sizes="100vw"
          quality={50}
          className="absolute inset-0 object-cover"
          referrerPolicy="no-referrer"
        />
        {/* Dark crimson/black overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#1a0505]/90 via-black/60 to-black/70 z-0" />
        
        {/* Localized center radial gradient to enhance text legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.55)_0%,transparent_60%)] z-0" />

        {/* Content Container (Center Aligned) */}
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center text-white pt-16">
          <div className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold text-white tracking-wide uppercase mb-6">
            <Leaf className="w-4 h-4 text-[#A52A2A]" />
            <span>{t('heroBadge')}</span>
          </div>
          
          <h1 className="hero-title-float text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight tracking-tight text-white font-sans text-balance">
            {/* Arabic line: split by WORD (letters must stay connected in Arabic) */}
            <span dir="rtl" className="relative block">
              <span className="hero-glow-pulse block" style={{ textShadow: '0px 2px 8px rgba(0,0,0,0.75)' }}>
                {arabicWords.map((word, i) => (
                  <span
                    key={`ar-${i}`}
                    className="hero-word"
                    style={{ animationDelay: `${0.15 + i * 0.18}s` }}
                  >
                    {word}
                    {i < arabicWords.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
              {/* Aligned copy of the same text carrying the endless golden sweep */}
              <span aria-hidden="true" className="hero-sheen absolute inset-0 block">
                {arabicWords.map((word, i) => (
                  <span key={`ars-${i}`} className="hero-word-static">
                    {word}
                    {i < arabicWords.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </span>

            {/* Animated gold rule between the two lines */}
            <span className="hero-gold-line block h-[2px] w-40 sm:w-56 md:w-72 mx-auto my-4 rounded-full bg-gradient-to-r from-transparent via-[#e9c874] to-transparent" />

            {/* Latin line: split by WORD, then by LETTER, so no word breaks mid-air.
                Each letter is its own inline box, so the line has to be pinned
                LTR — under the Arabic layout the boxes would otherwise lay out
                right-to-left and spell the name backwards. */}
            <span dir="ltr" className="relative block text-3xl sm:text-4xl md:text-5xl font-bold uppercase text-balance">
              <span className="hero-glow-pulse block opacity-95" style={{ textShadow: '0px 2px 8px rgba(0,0,0,0.75)' }}>
                {latinWordChars.map((chars, w) => (
                  <React.Fragment key={`enw-${w}`}>
                    <span className="inline-block whitespace-nowrap">
                      {chars.map(({ char, index }) => (
                        <span
                          key={`en-${index}`}
                          className="hero-letter"
                          style={{ animationDelay: `${0.9 + index * 0.035}s` }}
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                    {w < latinWordChars.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </span>
              <span aria-hidden="true" className="hero-sheen hero-sheen-delayed absolute inset-0 block">
                {latinWordChars.map((chars, w) => (
                  <React.Fragment key={`ensw-${w}`}>
                    <span className="inline-block whitespace-nowrap">
                      {chars.map(({ char, index }) => (
                        <span key={`ens-${index}`} className="hero-word-static">
                          {char}
                        </span>
                      ))}
                    </span>
                    {w < latinWordChars.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </span>
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-white/95 max-w-[640px] mx-auto leading-relaxed mt-6 mb-10 text-balance" style={{ textShadow: '0px 2px 8px rgba(0,0,0,0.7)' }}>
            {t.rich('heroLead', { b: (chunks) => <strong>{chunks}</strong> })}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <Link 
              href="/menu" 
              className="w-full sm:w-auto inline-block px-10 py-4 bg-[#A52A2A] hover:bg-[#8B0000] text-white rounded-md font-bold text-base sm:text-lg shadow-[0_4px_20px_rgba(165,42,42,0.4)] hover:shadow-[0_0_15px_rgba(165,42,42,0.8)] transition-all duration-300 ease-out hover:scale-[1.03] text-center cursor-pointer"
            >
              {t('heroCtaMenu')}
            </Link>
            <button 
              onClick={() => setReservationOpen(true)}
              className="w-full sm:w-auto px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/40 hover:bg-white/20 hover:text-white text-white/90 rounded-md font-bold text-base sm:text-lg transition-all duration-300 cursor-pointer text-center"
            >
              {t('heroCtaReserve')}
            </button>
          </div>
        </div>

        {/* Floating Scroll Indicator */}
        <div className="hidden sm:flex absolute bottom-8 left-1/2 transform -translate-x-1/2 flex-col items-center gap-2 z-20 cursor-pointer" onClick={() => {
            const nextSection = document.getElementById('philosophy-section');
            if (nextSection) {
              nextSection.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
            }
          }}>
          <span className="text-white/60 text-xs tracking-widest uppercase font-semibold">{t('scrollHint')}</span>
          <div className="w-6 h-10 rounded-full border border-white/30 flex justify-center p-1 backdrop-blur-sm bg-black/20">
            <div className="w-1 h-1.5 rounded-full bg-white/80 mt-1" />
          </div>
        </div>
      </section>

      {/* Main Container for the rest of the content */}
      <div id="philosophy-section" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-24 relative z-10 text-[#333333]">
        {/* THE DIWAN PHILOSOPHY & STORY */}
        <section className="bg-white rounded-md p-8 sm:p-14 border border-[#E5E5E5] hover:border-[#A52A2A]/40 text-start card-shadow hover:shadow-2xl hover:shadow-[#A52A2A]/5 transition-all duration-500 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Visual story accent */}
            <div className="lg:col-span-4 relative h-[250px] rounded-md overflow-hidden border border-[#E5E5E5]">
              <ImageHover
                src="https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80"
                alt={t('storyImageAlt')}
              />
            </div>

            {/* Narrative text */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-2 text-[#A52A2A] font-bold text-xs">
                <Award className="w-4 h-4 text-[#A52A2A]" />
                <span>{t('storyBadge')}</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-[#333333] leading-snug">
                {t('storyTitle')}
              </h2>
              
              <p className="text-base sm:text-lg text-[#333333]/85 leading-relaxed">
              {t('storyBody')}
            </p>

              <div className="pt-3 flex flex-wrap gap-6 justify-start text-xs text-[#333333]/80 font-bold">
                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-[#A52A2A]" /> {t('pillFresh')}</span>
                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-[#A52A2A]" /> {t('pillBread')}</span>
                <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-[#A52A2A]" /> {t('pillHalal')}</span>
              </div>
            </div>

          </div>
        </section>

        {/* CURATED MASTERPIECES SHOWCASE */}
        <section className="space-y-10 text-start">
          <div className="max-w-xl me-auto">
            <span className="text-xs font-bold text-[#A52A2A] tracking-wider uppercase block mb-1">{t('bestsellersBadge')}</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#333333]">{t('bestsellersTitle')}</h2>
            <p className="text-sm sm:text-base text-[#333333]/75 mt-1.5">{t('bestsellersLead')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {bestsellers.map((item) => {
              const size: SandwichSize = selectedSizes[item.id] ?? 'small';
              const orderedItem = withSizeVariant(item, size);
              const names = displayNames(item.name, locale);
              const options = {
                baseId: item.id,
                size: item.hasSizeOption ? size : undefined
              };

              return (
              <TiltCard
                key={item.id}
                className="h-full"
                innerClassName="flex flex-col"
              >
                {/* Photo container */}
                <div className="relative h-48 w-full overflow-hidden">
                  <ImageHover
                    src={item.image}
                    alt={names.primary}
                  />
                  {item.tag && (
                    <span className="absolute top-3 end-3 z-10 pointer-events-none whitespace-nowrap px-2 py-0.5 text-[9px] font-bold bg-[#A52A2A] text-white rounded-md shadow-sm">
                      {getLocalized(item.tag, locale)}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-extrabold text-base sm:text-lg text-[#333333] group-hover:text-[#A52A2A] transition-colors">{names.primary}</h3>
                      <span className="num text-[#A52A2A] font-bold text-base font-mono">{formatPrice(orderedItem.price, locale)}</span>
                    </div>
                    <p className="bidi-follow text-xs sm:text-sm text-[#333333]/60 font-mono uppercase tracking-wide mt-1">{names.secondary}</p>

                    {/* Size picker: small or large sandwich */}
                    {item.hasSizeOption && (
                      <div className="pt-2 space-y-1.5">
                        <p className="text-[10px] font-bold text-[#333333]/70">{tm('chooseSize')}:</p>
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
                              <span className="block">{option === 'small' ? tm('sizeSmall') : tm('sizeLarge')}</span>
                              <span className="num block text-[9px] font-mono opacity-70">
                                {formatPrice(sizePrice(item, option), locale)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => addToCart(options)}
                    className="w-full py-2.5 bg-[#A52A2A] hover:bg-[#8B0000] text-white font-bold text-xs rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm hover:shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('addToOrder')}</span>
                  </button>
                </div>
              </TiltCard>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <Link href="/menu" className="inline-flex items-center gap-2 text-[#A52A2A] hover:text-[#8B0000] font-extrabold text-base transition-colors group">
            {t('viewFullMenu')}
            <ArrowRight className="w-5 h-5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
          </Link>
          </div>
        </section>

        {/* SERENE TESTIMONIAL & AMBIANCE ACCENT */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center text-start">

          {/* Guest reviews slider (Google screenshots) */}
          <div className="md:col-span-7">
            <ReviewSlider />
          </div>

          {/* Quick Location & Map Accent */}
          <a
            href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
            target="_blank"
            rel="noreferrer"
            className="md:col-span-5 bg-[#333333] rounded-md border border-[#A52A2A]/20 hover:border-[#A52A2A]/60 overflow-hidden relative flex flex-col justify-end min-h-[280px] p-8 text-start shadow-lg hover:shadow-2xl hover:shadow-[#A52A2A]/10 transition-all duration-500 text-white group"
          >
            <div className="absolute inset-0 z-0">
              <Image 
                src="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80" 
                alt={t('mapImageAlt')}
                fill
                className="object-cover object-center grayscale opacity-10 brightness-[0.4]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#333333] via-[#333333]/80 to-transparent z-10" />
            </div>

            <div className="relative z-20 space-y-2">
              <div className="w-8 h-8 bg-white/10 rounded-md flex items-center justify-center mb-1 text-[#A52A2A]">
                <MapPin className="w-4 h-4 animate-bounce" />
              </div>
              <h4 className="font-extrabold text-base sm:text-lg text-white">{t('locationTitle')}</h4>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {t('locationBody')}
              </p>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#A52A2A] font-bold mt-2">
                <span>{tc('mapsLabel')}</span>
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0 ltr:rotate-180" />
              </div>
            </div>
          </a>

        </section>

        {/* INTERACTIVE RESERVATION BANNER */}
        <section className="bg-white rounded-md p-8 sm:p-12 border border-[#E5E5E5] hover:border-[#A52A2A]/40 text-center sm:text-start relative flex flex-col sm:flex-row items-center justify-between gap-8 card-shadow hover:shadow-2xl hover:shadow-[#A52A2A]/5 transition-all duration-500">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-xl sm:text-2xl font-black text-[#333333]">{t('reserveBannerTitle')}</h3>
            <p className="text-sm sm:text-base text-[#333333]/80 leading-relaxed">
              {t('reserveBannerBody')}
            </p>
          </div>
          
          <div className="shrink-0">
            <button 
              onClick={() => setReservationOpen(true)}
              className="px-10 py-4 bg-[#333333] hover:bg-[#A52A2A] text-white font-extrabold text-base sm:text-lg rounded-md transition-all shadow-md cursor-pointer border border-[#A52A2A]/20"
            >
              {t('reserveBannerCta')}
            </button>
          </div>
        </section>

      </div>
    </SharedLayout>
  );
}

