'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import {
  MapPin,
  Utensils,
  Award,
  ArrowRight,
  Flame,
  ShieldCheck
} from 'lucide-react';
import SharedLayout from '@/components/SharedLayout';
import ImageHover from '@/components/ImageHover';
import ReviewSlider from '@/components/ReviewSlider';
import BestsellersSlider from '@/components/BestsellersSlider';

const HERO_EMBERS = [
  { left: '12%', size: 4, duration: '7.5s', delay: '0s', drift: '18px' },
  { left: '24%', size: 3, duration: '9s', delay: '1.8s', drift: '-14px' },
  { left: '38%', size: 5, duration: '8.2s', delay: '0.7s', drift: '22px' },
  { left: '52%', size: 3, duration: '6.8s', delay: '2.5s', drift: '-18px' },
  { left: '66%', size: 4, duration: '8.8s', delay: '1.1s', drift: '15px' },
  { left: '78%', size: 3, duration: '7.2s', delay: '3.1s', drift: '-20px' },
  { left: '88%', size: 5, duration: '9.4s', delay: '0.4s', drift: '12px' }
];

export default function Home() {
  const t = useTranslations('home');
  const tc = useTranslations('common');

  return (
    <SharedLayout>
      {/* DARK FIERY HERO BANNER */}
      <section
        id="hero"
        className="relative w-full min-h-[100svh] flex flex-col items-center justify-center overflow-hidden bg-[#1B1918] pt-24 pb-16"
      >
        {/* Background Food Photo — held deep behind dark smoky gradient */}
        <Image
          src="/images/shawarma-hero.jpg"
          alt={t('heroImageAlt')}
          priority
          fill
          sizes="100vw"
          quality={55}
          className="absolute inset-0 object-cover opacity-35"
          referrerPolicy="no-referrer"
        />

        {/* Dark smoky overlays */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(27,25,24,0.82) 0%, rgba(27,25,24,0.58) 45%, rgba(27,25,24,0.88) 85%, #1B1918 100%)'
          }}
        />

        {/* Subtle fiery ambient radial glow behind logo */}
        <div
          aria-hidden="true"
          className="hero-flame-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[700px] sm:h-[700px] rounded-full pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(circle, rgba(215,38,30,0.24) 0%, rgba(255,106,19,0.14) 36%, transparent 70%)'
          }}
        />

        {/* Bottom warm ember glow */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-44 pointer-events-none z-0"
          style={{
            background:
              'linear-gradient(0deg, rgba(215,38,30,0.14) 0%, rgba(255,106,19,0.05) 45%, transparent 100%)'
          }}
        />

        {/* Subtle CSS-only rising embers (hidden when prefers-reduced-motion: reduce) */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          {HERO_EMBERS.map((ember, idx) => (
            <span
              key={idx}
              className="hero-ember"
              style={
                {
                  left: ember.left,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  '--ember-duration': ember.duration,
                  '--ember-delay': ember.delay,
                  '--ember-drift': ember.drift
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Hero Content */}
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center flex flex-col items-center">
          {/* Badge */}
          <div
            className="hero-fade-up inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-[0.1em] uppercase mb-6 bg-[#272220]/90 border border-[#FF6A13]/35 text-[#FFF6E9]"
            style={{ animationDelay: '0ms' }}
          >
            <Flame className="w-3.5 h-3.5 text-[#FF6A13]" />
            <span>{t('heroBadge')}</span>
          </div>

          {/* Full MMA Pizza Logo (unstretched, un-recolored) */}
          <div
            className="hero-fade-up relative mb-5"
            style={{ animationDelay: '80ms' }}
          >
            <div className="relative w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-3xl overflow-hidden border border-[#FF6A13]/30 shadow-[0_0_60px_rgba(215,38,30,0.35)] bg-[#1B1918]">
              <Image
                src="/images/mma-pizza-logo.webp"
                alt="MMA Pizza"
                fill
                priority
                sizes="(max-width: 640px) 176px, (max-width: 768px) 224px, 256px"
                className="object-contain"
              />
            </div>
          </div>

          {/* Main Title — "MMA Pizza" kept in Latin letters in both languages */}
          <h1
            className="hero-fade-up font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-wider leading-none text-[#FFF6E9]"
            style={{ animationDelay: '160ms' }}
          >
            <span dir="ltr" className="block">
              {t('heroWords')}
            </span>
          </h1>

          {/* Fiery accent rule */}
          <div
            className="hero-fade-up mt-3 mb-3 flex items-center justify-center gap-3"
            style={{ animationDelay: '220ms' }}
            aria-hidden="true"
          >
            <span className="block h-[2px] w-16 sm:w-24 bg-gradient-to-r from-transparent to-[#D7261E]" />
            <span className="block w-2 h-2 rotate-45 bg-[#FF6A13]" />
            <span className="block h-[2px] w-16 sm:w-24 bg-gradient-to-l from-transparent to-[#FF6A13]" />
          </div>

          {/* Location Subtitle */}
          <p
            className="hero-fade-up text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#CFC3B8]"
            style={{ animationDelay: '260ms' }}
          >
            {t('heroLatin')}
          </p>

          {/* Lead text */}
          <p
            className="hero-fade-up text-base sm:text-lg text-balance max-w-[620px] mx-auto leading-relaxed mt-5 mb-8 text-[#CFC3B8]"
            style={{ animationDelay: '320ms' }}
          >
            {t.rich('heroLead', {
              b: chunks => <strong className="text-[#FFF6E9] font-bold">{chunks}</strong>
            })}
          </p>

          {/* Primary CTA */}
          <div
            className="hero-fade-up flex justify-center items-center mb-10"
            style={{ animationDelay: '380ms' }}
          >
            <Link
              href="/menu"
              className="btn-fire inline-flex items-center justify-center gap-2.5 px-10 py-4 rounded-xl font-extrabold text-base cursor-pointer hover:-translate-y-0.5"
            >
              <Utensils className="w-4 h-4" />
              <span>{t('heroCtaMenu')}</span>
            </Link>
          </div>

          {/* Stats Row */}
          <div
            className="hero-fade-up grid grid-cols-3 divide-x rtl:divide-x-reverse divide-[#FFF6E9]/10 bg-[#272220]/90 border border-[#FFF6E9]/10 rounded-2xl w-full max-w-xl"
            style={{ animationDelay: '440ms' }}
          >
            {[
              { num: t('statDishesNum'), label: t('statDishesLabel'), isGold: false },
              { num: t('statRatingNum'), label: t('statRatingLabel'), isGold: true },
              { num: t('statYearsNum'), label: t('statYearsLabel'), isGold: false }
            ].map((stat, i) => (
              <div
                key={i}
                className="flex flex-col items-center justify-center px-3 sm:px-6 py-4"
              >
                <span
                  className={`num font-display text-2xl sm:text-3xl font-bold leading-none mb-1 ${
                    stat.isGold ? 'text-[#F2B32B]' : 'text-[#FF6A13]'
                  }`}
                >
                  {stat.num}
                </span>
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-center text-[#CFC3B8]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <div
        id="philosophy-section"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 space-y-16 sm:space-y-20 lg:space-y-24 relative z-10 text-[#FFF6E9]"
      >
        {/* STORY & VALUES SECTION */}
        <section className="relative overflow-hidden bg-[#272220] rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-14 border border-[#FFF6E9]/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] hover:border-[#FF6A13]/30 transition-all duration-500 group/section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Visual story accent */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full aspect-[4/3] sm:aspect-[1.1] lg:aspect-square rounded-[1.75rem] overflow-hidden border border-[#FFF6E9]/12 shadow-2xl z-10">
                <ImageHover
                  src="/images/menu/pizza-super-supreme-beef.webp"
                  alt={t('storyImageAlt')}
                  imageClassName="object-cover"
                />
              </div>

              {/* Overlapping Secondary Image */}
              <div className="hidden sm:block absolute bottom-[-20px] end-[-14px] w-[140px] h-[140px] lg:w-[165px] lg:h-[165px] rounded-2xl overflow-hidden border-4 border-[#272220] ring-1 ring-[#FF6A13]/35 shadow-2xl z-20 transition-transform duration-500 hover:scale-105">
                <Image
                  src="/images/menu/shawarma-campur.webp"
                  alt="Shawarma"
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Narrative text & feature cards */}
            <div className="lg:col-span-7 space-y-6 text-start">
              <div className="flex items-center gap-2.5 text-[#FF6A13] font-bold text-xs uppercase tracking-widest select-none">
                <Award className="w-4 h-4 shrink-0" />
                <span>{t('storyBadge')}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-wide text-[#FFF6E9] leading-tight">
                {t('storyTitle')}
              </h2>

              <p className="text-sm sm:text-base text-[#CFC3B8] leading-relaxed">
                {t('storyBody')}
              </p>

              {/* Features grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#FFF6E9]/10">
                <div className="bg-[#1B1918] border border-[#FFF6E9]/10 rounded-2xl p-5 flex flex-col gap-3 hover:border-[#FF6A13]/40 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[#D7261E]/15 text-[#FF6A13] flex items-center justify-center">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-[#FFF6E9]">
                      {t('pillFresh')}
                    </h3>
                    <p className="text-xs text-[#CFC3B8] leading-normal">
                      {t('pillFreshDesc')}
                    </p>
                  </div>
                </div>

                <div className="bg-[#1B1918] border border-[#FFF6E9]/10 rounded-2xl p-5 flex flex-col gap-3 hover:border-[#FF6A13]/40 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[#D7261E]/15 text-[#FF6A13] flex items-center justify-center">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-[#FFF6E9]">
                      {t('pillBread')}
                    </h3>
                    <p className="text-xs text-[#CFC3B8] leading-normal">
                      {t('pillBreadDesc')}
                    </p>
                  </div>
                </div>

                <div className="bg-[#1B1918] border border-[#FFF6E9]/10 rounded-2xl p-5 flex flex-col gap-3 hover:border-[#FF6A13]/40 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-[#D7261E]/15 text-[#FF6A13] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-[#FFF6E9]">
                      {t('pillHalal')}
                    </h3>
                    <p className="text-xs text-[#CFC3B8] leading-normal">
                      {t('pillHalalDesc')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BESTSELLERS SHOWCASE & FULL MENU CTA */}
        <div className="relative">
          <BestsellersSlider />

          <div className="text-center -mt-2 relative z-30 flex justify-center">
            <Link
              href="/menu"
              className="btn-fire inline-flex items-center gap-3 px-8 py-4 rounded-xl font-extrabold text-sm sm:text-base group hover:-translate-y-0.5"
            >
              <span>{t('viewFullMenu')}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* REVIEWS & LOCATION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch text-start">
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
            <ReviewSlider />
          </div>

          <a
            href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
            target="_blank"
            rel="noreferrer"
            className="lg:col-span-5 xl:col-span-4 bg-[#272220] rounded-[2rem] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/45 overflow-hidden relative flex flex-col justify-end p-8 sm:p-10 text-start shadow-[0_20px_50px_rgba(0,0,0,0.55)] hover:-translate-y-1 transition-all duration-300 text-[#FFF6E9] group h-full min-h-[360px]"
          >
            <div className="absolute inset-0 z-0">
              <Image
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80"
                alt={t('mapImageAlt')}
                fill
                className="object-cover object-center opacity-30 brightness-50 group-hover:scale-105 transition-transform duration-700 ease-out"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1918] via-[#272220]/85 to-transparent z-10" />
            </div>

            <div className="relative z-20 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start">
                <div className="w-14 h-14 bg-[#1B1918]/80 backdrop-blur-md rounded-2xl flex items-center justify-center border border-[#FF6A13]/30 text-[#FF6A13] shadow-lg">
                  <MapPin className="w-7 h-7" />
                </div>
                <div className="w-10 h-10 btn-fire rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ArrowRight className="w-4 h-4 text-[#FFF6E9] ltr:-rotate-45 rtl:rotate-[135deg]" />
                </div>
              </div>
              <div className="space-y-3 mt-auto pt-14">
                <h4 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-wide text-[#FFF6E9]">
                  {t('locationTitle')}
                </h4>
                <p className="text-sm sm:text-base text-[#CFC3B8] leading-relaxed">
                  {t('locationBody')}
                </p>
                <div className="inline-flex items-center gap-2 text-sm text-[#FF6A13] font-bold mt-2 uppercase tracking-wider group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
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
