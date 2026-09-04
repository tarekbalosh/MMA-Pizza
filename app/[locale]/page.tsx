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
  
  Check, 
  Utensils, 
  Leaf, 
  ArrowLeft,
  MessageCircle,
  Award,
  Users,
  Compass,
  ArrowRight,
  Flame,
  ShieldCheck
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
import BestsellersSlider from '@/components/BestsellersSlider';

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
  const { addToCart } = useApp();
  const locale = useLocale() as Locale;
  const t = useTranslations('home');
  const tm = useTranslations('menu');
  const tc = useTranslations('common');

  const arabicWords = t('heroWords').split(' ');
  const latinWordChars = splitLatin(t('heroLatin'));

  return (
    <SharedLayout>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          opacity: 0;
        }
        @keyframes kenBurns {
          0% { transform: scale(1) translateX(0); }
          100% { transform: scale(1.06) translateX(-1%); }
        }
        .hero-ken-burns {
          animation: kenBurns 22s ease-in-out infinite alternate;
        }
        @keyframes statCountIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .stat-item {
          animation: statCountIn 0.7s cubic-bezier(0.4, 0, 0.2, 1) both;
        }
        @keyframes shimmerBar {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .hero-divider-shimmer {
          background: linear-gradient(90deg, transparent, #D4A574 40%, #F5D89A 50%, #D4A574 60%, transparent);
          background-size: 200% 100%;
          animation: shimmerBar 3.5s linear 2s infinite;
        }
      `}</style>
      {/* IMMERSIVE FULL-WIDTH LIGHT HERO BANNER */}
      <section 
        id="hero" 
        className="relative w-full h-[100vh] min-h-[640px] flex flex-col items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #FFFDF9 0%, #FDF8F0 35%, #FAF4E8 60%, #FBF7F0 100%)' }}
      >
        {/* Full Screen Background Image - fades softly into the cream bg */}
        <Image
          src="/images/shawarma-hero.jpg"
          alt={t('heroImageAlt')}
          priority
          fill
          sizes="100vw"
          quality={55}
          className="absolute inset-0 object-cover hero-ken-burns"
          referrerPolicy="no-referrer"
        />

        {/* Multi-layer overlay: strong white fade on sides, gentle cream veil across center */}
        <div className="absolute inset-0 z-0" style={{
          background: 'linear-gradient(180deg, rgba(255,253,249,0.97) 0%, rgba(253,248,240,0.82) 30%, rgba(250,244,232,0.76) 55%, rgba(251,247,240,0.91) 80%, rgba(255,253,249,0.98) 100%)'
        }} />
        {/* Radial vignette: bright in the center, soft warm edges */}
        <div className="absolute inset-0 z-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 20%, rgba(255,253,249,0.45) 60%, rgba(255,252,245,0.88) 100%)'
        }} />

        {/* Grain/noise texture layer */}
        <div 
          className="absolute inset-0 z-0 opacity-[0.025] mix-blend-multiply pointer-events-none" 
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} 
        />

        {/* Decorative arabesque corner accents */}
        <div className="absolute top-0 left-0 w-56 h-56 opacity-[0.04] pointer-events-none" style={{ background: 'radial-gradient(circle, #C0392B 0%, transparent 70%)' }} />
        <div className="absolute top-0 right-0 w-56 h-56 opacity-[0.04] pointer-events-none" style={{ background: 'radial-gradient(circle, #D4A574 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-72 h-32 opacity-[0.05] pointer-events-none" style={{ background: 'radial-gradient(ellipse, #D4A574 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-0 w-72 h-32 opacity-[0.05] pointer-events-none" style={{ background: 'radial-gradient(ellipse, #C0392B 0%, transparent 70%)' }} />

        {/* Content Container */}
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center flex flex-col items-center pt-20">

          {/* Badge */}
          <div 
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full text-xs font-bold tracking-[0.12em] uppercase mb-7 animate-fade-in-up"
            style={{
              animationDelay: '0ms',
              background: 'rgba(255,255,255,0.75)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(212,165,116,0.35)',
              color: '#7A3B1E',
              boxShadow: '0 2px 16px rgba(212,165,116,0.12), inset 0 1px 0 rgba(255,255,255,0.9)'
            }}
          >
            <span style={{ color: '#C0392B' }}>✦</span>
            <span>{t('heroBadge')}</span>
            <span style={{ color: '#C0392B' }}>✦</span>
          </div>
          
          {/* Main Title */}
          <h1 className="hero-title-float text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight tracking-tight font-sans text-balance animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            {/* Arabic line */}
            <span dir="rtl" className="relative block" style={{ color: '#1A1008' }}>
              <span className="hero-glow-pulse block" style={{ textShadow: 'none' }}>
                {arabicWords.map((word, i) => (
                  <span
                    key={`ar-${i}`}
                    className="hero-word"
                    style={{ animationDelay: `${0.15 + i * 0.18}s` }}
                  >
                    {word}
                    {i < arabicWords.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
              <span aria-hidden="true" className="hero-sheen absolute inset-0 block">
                {arabicWords.map((word, i) => (
                  <span key={`ars-${i}`} className="hero-word-static">
                    {word}
                    {i < arabicWords.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </span>

            {/* Decorative gold divider line */}
            <span className="hero-gold-line hero-divider-shimmer block h-[2px] w-36 sm:w-52 md:w-64 mx-auto my-3 rounded-full animate-fade-in-up" style={{ animationDelay: '200ms' }} />

            {/* Latin subtitle */}
            <span dir="ltr" className="relative block text-xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-widest text-balance animate-fade-in-up" style={{ animationDelay: '300ms', color: '#5C3A1E', letterSpacing: '0.18em' }}>
              <span className="hero-glow-pulse block opacity-90" style={{ textShadow: 'none' }}>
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
                    {w < latinWordChars.length - 1 ? ' ' : ''}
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
                    {w < latinWordChars.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </span>
            </span>
          </h1>

          {/* Lead text */}
          <p 
            className="text-base sm:text-lg text-balance max-w-[600px] mx-auto leading-relaxed mt-6 mb-8 animate-fade-in-up"
            style={{ animationDelay: '400ms', color: '#6B4A2A' }}
          >
            {t.rich('heroLead', { b: (chunks) => <strong style={{ color: '#C0392B', fontWeight: 700 }}>{chunks}</strong> })}
          </p>
          
          {/* CTA Buttons */}
          <div className="flex justify-center items-center mb-10 animate-fade-in-up" style={{ animationDelay: '500ms' }}>
            <Link 
              href="/menu" 
              className="inline-flex items-center justify-center gap-2 px-10 py-4 rounded-xl font-bold text-base text-white cursor-pointer transition-all duration-300 hover:-translate-y-1"
              style={{
                background: 'linear-gradient(135deg, #C0392B 0%, #96281B 100%)',
                boxShadow: '0 8px 28px rgba(192,57,43,0.28), 0 2px 8px rgba(192,57,43,0.15), inset 0 1px 0 rgba(255,255,255,0.15)'
              }}
            >
              <Utensils className="w-4 h-4" />
              {t('heroCtaMenu')}
            </Link>
          </div>

          {/* Stats Row */}
          <div 
            className="flex items-stretch justify-center gap-0 animate-fade-in-up"
            style={{ animationDelay: '650ms' }}
          >
            {[
              { num: t('statDishesNum'), label: t('statDishesLabel') },
              { num: t('statRatingNum'), label: t('statRatingLabel') },
              { num: t('statYearsNum'), label: t('statYearsLabel') },
            ].map((stat, i) => (
              <div 
                key={i}
                className="stat-item flex-1 flex flex-col items-center justify-center px-6 py-4 relative"
                style={{
                  animationDelay: `${700 + i * 100}ms`,
                  borderRight: i < 2 ? '1px solid rgba(212,165,116,0.3)' : 'none',
                }}
              >
                <span 
                  className="text-2xl sm:text-3xl font-black leading-none mb-1"
                  style={{ color: '#C0392B', fontVariantNumeric: 'tabular-nums' }}
                >
                  {stat.num}
                </span>
                <span 
                  className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-center"
                  style={{ color: '#8C5A35', letterSpacing: '0.1em' }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Scroll Indicator */}
        <div 
          className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 z-20 cursor-pointer animate-fade-in-up" 
          style={{ animationDelay: '800ms' }}
          onClick={() => {
            const nextSection = document.getElementById('philosophy-section');
            if (nextSection) nextSection.scrollIntoView({ behavior: 'smooth' });
            else window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
          }}
        >
          <span className="text-xs tracking-widest uppercase font-semibold" style={{ color: '#B5622A' }}>{t('scrollHint')}</span>
          <div 
            className="w-6 h-10 rounded-full flex justify-center p-1"
            style={{
              border: '1.5px solid rgba(192,57,43,0.35)',
              background: 'rgba(255,255,255,0.5)',
              backdropFilter: 'blur(4px)'
            }}
          >
            <div className="w-1 h-1.5 rounded-full mt-1 animate-pulse" style={{ background: '#C0392B' }} />
          </div>
        </div>
      </section>

      {/* Main Container for the rest of the content */}
      <div id="philosophy-section" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24 space-y-14 sm:space-y-20 lg:space-y-24 relative z-10 text-[#333333]">
        {/* THE DIWAN PHILOSOPHY & STORY */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#FAF8F5] via-[#FCFAF7] to-white rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-16 border border-[#EBE6DD] shadow-[0_12px_40px_rgba(165,42,42,0.03)] hover:shadow-[0_20px_50px_rgba(165,42,42,0.08)] hover:border-[#A52A2A]/20 transition-all duration-700 group/section">
          {/* Subtle Arabesque Watermark Ornament Background */}
          <div className="absolute -right-16 -bottom-16 w-64 h-64 opacity-[0.02] pointer-events-none select-none text-[#A52A2A]">
            <Compass className="w-full h-full rotate-45" />
          </div>
          <div className="absolute -left-16 -top-16 w-64 h-64 opacity-[0.02] pointer-events-none select-none text-[#A52A2A]">
            <Compass className="w-full h-full -rotate-12" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Visual story accent with premium overlapping images & animations */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              {/* Back Gold/Bronze Decorative Frame Accent */}
              <div className="absolute -inset-3 rounded-[2.5rem] border-[1.5px] border-[#D4AC0D]/20 scale-95 group-hover/section:scale-100 transition-all duration-700 ease-out" />
              
              {/* Main Image Container */}
              <div className="relative w-full aspect-[4/3] sm:aspect-[1.1] md:aspect-[1.2] lg:aspect-square rounded-[2rem] overflow-hidden border border-[#E5E5E5] shadow-xl z-10">
                <ImageHover
                  src="/images/menu/arabi.webp"
                  alt={t('storyImageAlt')}
                  imageClassName="object-cover"
                />
              </div>

              {/* Overlapping Secondary Image: hidden on xs to avoid overflow when stacked */}
              <div className="hidden sm:block absolute bottom-[-24px] right-[-16px] rtl:right-auto rtl:left-[-16px] w-[140px] h-[140px] sm:w-[160px] sm:h-[160px] lg:w-[170px] lg:h-[170px] rounded-2xl overflow-hidden border-4 border-white shadow-2xl z-20 transition-all duration-500 hover:scale-105 group-hover/section:translate-y-[-8px]">
                <Image
                  src="/images/menu/shawarma-sandwich.webp"
                  alt="Shawarma"
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Floating Gold/Red Circular Stamp Badge */}
              <div className="absolute -top-6 -left-4 rtl:left-auto rtl:-right-4 w-20 h-20 bg-[#C0392B] rounded-full border-2 border-[#D4AC0D]/30 flex flex-col items-center justify-center text-white shadow-lg rotate-[-12px] group-hover/section:rotate-0 transition-transform duration-500 ease-out z-20 select-none">
                <Compass className="w-5 h-5 text-[#D4AC0D] animate-[spin_12s_linear_infinite] mb-0.5" />
                <span className="text-[10px] font-bold tracking-wider font-sans uppercase text-[#D4AC0D]">مذاق عربي</span>
              </div>
            </div>

            {/* Narrative text & details */}
            <div className="lg:col-span-7 space-y-6 text-start">
              
              {/* Premium Badge framed by Gold Lines */}
              <div className="flex items-center gap-3 text-[#A52A2A] font-bold text-xs uppercase tracking-widest select-none">
                <span className="w-8 h-[1px] bg-gradient-to-r from-transparent to-[#A52A2A]/40" />
                <Award className="w-4 h-4 text-[#A52A2A] shrink-0" />
                <span>{t('storyBadge')}</span>
                <span className="w-8 h-[1px] bg-gradient-to-l from-transparent to-[#A52A2A]/40" />
              </div>
              
              {/* Heading with styled highlight */}
              <h2 className="text-3xl sm:text-4xl font-extrabold font-sans text-[#2A2A2A] leading-tight">
                {t('storyTitle')}
              </h2>
              
              {/* Beautiful paragraph */}
              <p className="text-base sm:text-lg text-[#555555] leading-relaxed">
                {t('storyBody')}
              </p>

              {/* Features grid with modern styled cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#EBE6DD]">
                
                {/* Card 1: Fresh meat */}
                <div className="bg-white/60 border border-[#EBE6DD] rounded-2xl p-5 flex flex-col gap-3 hover:bg-white hover:border-[#A52A2A]/30 hover:shadow-lg transition-all duration-300 group/card">
                  <div className="w-10 h-10 rounded-xl bg-[#A52A2A]/8 text-[#A52A2A] flex items-center justify-center group-hover/card:bg-[#A52A2A] group-hover/card:text-white transition-colors duration-300">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm sm:text-base text-[#2A2A2A]">
                      {t('pillFresh')}
                    </h3>
                    <p className="text-xs text-[#666666] leading-normal font-medium">
                      {t('pillFreshDesc')}
                    </p>
                  </div>
                </div>

                {/* Card 2: Hot Bread */}
                <div className="bg-white/60 border border-[#EBE6DD] rounded-2xl p-5 flex flex-col gap-3 hover:bg-white hover:border-[#A52A2A]/30 hover:shadow-lg transition-all duration-300 group/card">
                  <div className="w-10 h-10 rounded-xl bg-[#A52A2A]/8 text-[#A52A2A] flex items-center justify-center group-hover/card:bg-[#A52A2A] group-hover/card:text-white transition-colors duration-300">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm sm:text-base text-[#2A2A2A]">
                      {t('pillBread')}
                    </h3>
                    <p className="text-xs text-[#666666] leading-normal font-medium">
                      {t('pillBreadDesc')}
                    </p>
                  </div>
                </div>

                {/* Card 3: Halal Certified */}
                <div className="bg-white/60 border border-[#EBE6DD] rounded-2xl p-5 flex flex-col gap-3 hover:bg-white hover:border-[#A52A2A]/30 hover:shadow-lg transition-all duration-300 group/card">
                  <div className="w-10 h-10 rounded-xl bg-[#A52A2A]/8 text-[#A52A2A] flex items-center justify-center group-hover/card:bg-[#A52A2A] group-hover/card:text-white transition-colors duration-300">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm sm:text-base text-[#2A2A2A]">
                      {t('pillHalal')}
                    </h3>
                    <p className="text-xs text-[#666666] leading-normal font-medium">
                      {t('pillHalalDesc')}
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* CURATED MASTERPIECES SHOWCASE & MENU CTA */}
        <div className="relative">
          <BestsellersSlider />

          <div className="text-center -mt-4 sm:-mt-6 relative z-30 flex justify-center">
            <Link href="/menu" className="inline-flex items-center gap-3 px-8 py-3.5 bg-white border border-[#EBE6DD] hover:border-[#A52A2A] text-[#A52A2A] rounded-full font-extrabold text-sm sm:text-base transition-all duration-500 shadow-lg hover:shadow-xl group hover:-translate-y-1">
              <span>{t('viewFullMenu')}</span>
              <div className="w-8 h-8 rounded-full bg-[#A52A2A]/10 flex items-center justify-center group-hover:bg-[#A52A2A] text-[#A52A2A] group-hover:text-white transition-colors duration-300">
                <ArrowRight className="w-4 h-4 rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
              </div>
            </Link>
          </div>
        </div>

        {/* SERENE TESTIMONIAL & AMBIANCE ACCENT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch text-start">

          {/* Guest reviews slider (Google screenshots) */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
            <ReviewSlider />
          </div>

          {/* Quick Location & Map Accent */}
          <a
            href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
            target="_blank"
            rel="noreferrer"
            className="lg:col-span-5 xl:col-span-4 bg-[#111111] rounded-[2rem] overflow-hidden relative flex flex-col justify-end p-8 sm:p-10 text-start shadow-[0_20px_50px_rgba(0,0,0,0.15)] hover:shadow-[0_20px_60px_rgba(165,42,42,0.2)] hover:-translate-y-1 transition-all duration-500 text-white group h-full min-h-[360px]"
          >
            <div className="absolute inset-0 z-0">
              <Image 
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80" 
                alt={t('mapImageAlt')}
                fill
                className="object-cover object-center opacity-40 brightness-50 group-hover:scale-105 transition-transform duration-700 ease-out"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#111111]/80 to-transparent z-10" />
              <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-transparent to-[#A52A2A]/20 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            </div>

            <div className="relative z-20 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start">
                 <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 text-[#D4AC0D] shadow-lg group-hover:rotate-12 transition-transform duration-500">
                   <MapPin className="w-7 h-7" />
                 </div>
                 <div className="w-10 h-10 bg-[#C0392B] rounded-full flex items-center justify-center shadow-lg shadow-[#C0392B]/30 group-hover:bg-[#A93226] group-hover:scale-110 transition-all duration-300">
                   <ArrowRight className="w-4 h-4 text-white ltr:-rotate-45 rtl:rotate-[135deg]" />
                 </div>
              </div>
              <div className="space-y-4 mt-auto pt-16">
                <h4 className="font-extrabold text-2xl sm:text-3xl text-white tracking-tight">{t('locationTitle')}</h4>
                <p className="text-base text-gray-300 leading-relaxed font-medium">
                  {t('locationBody')}
                </p>
                <div className="inline-flex items-center gap-2 text-sm text-[#D4AC0D] font-bold mt-2 uppercase tracking-widest group-hover:translate-x-2 rtl:group-hover:-translate-x-2 transition-transform">
                  <span>{tc('mapsLabel')}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </div>
              </div>
            </div>
          </a>

        </section>



      </div>
    </SharedLayout>
  );
}

