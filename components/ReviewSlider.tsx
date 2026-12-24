'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { useTranslations } from 'next-intl';

import slide1 from '@/assets/slider/images/slide1.png';
import slide2 from '@/assets/slider/images/slide2.png';
import slide3 from '@/assets/slider/images/slide3.png';
import slide4 from '@/assets/slider/images/slide4.png';

type Slide = {
  src: StaticImageData;
  name: string;
  gistKey: 'gist1' | 'gist2' | 'gist3' | 'gist4';
};

const slides: Slide[] = [
  { src: slide1, name: 'Lee', gistKey: 'gist1' },
  { src: slide2, name: 'Saleem for Eng. & Trad.', gistKey: 'gist2' },
  { src: slide3, name: 'Kamal Azhar', gistKey: 'gist3' },
  { src: slide4, name: 'zidane aslam', gistKey: 'gist4' }
];

const AUTOPLAY_MS = 6500;

export default function ReviewSlider() {
  const t = useTranslations('reviews');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback((next: number) => {
    setIndex(((next % slides.length) + slides.length) % slides.length);
  }, []);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = window.setInterval(() => {
      setIndex(current => (current + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const rtl = typeof document !== 'undefined' && document.dir === 'rtl';
    const forward = rtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight';
    if (forward) next();
    else prev();
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      const rtl = typeof document !== 'undefined' && document.dir === 'rtl';
      const forward = rtl ? delta > 0 : delta < 0;
      if (forward) next();
      else prev();
    }
    touchStartX.current = null;
  };

  const active = slides[index];

  return (
    <div
      className="bg-[#272220] rounded-[2rem] border border-[#FFF6E9]/10 flex flex-col h-full shadow-[0_16px_45px_rgba(0,0,0,0.5)] hover:border-[#FF6A13]/30 transition-all duration-500 outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A13] relative overflow-hidden group/slider"
      role="region"
      aria-roledescription="carousel"
      aria-label={t('regionLabel')}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Header — rating badge + position counter */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-6 sm:px-8 pt-7 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex gap-0.5" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-4 h-4 sm:w-5 sm:h-5 fill-[#F2B32B] text-[#F2B32B]" />
            ))}
          </div>
          <div className="h-4 w-[1px] bg-[#FFF6E9]/15" />
          <span className="text-xs sm:text-sm font-bold text-[#CFC3B8] uppercase tracking-wider">
            {t('verified')}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-[#1B1918] px-3 py-1.5 rounded-full border border-[#FFF6E9]/10">
          <span className="text-xs font-bold text-[#FF6A13] tabular-nums">
            {index + 1}
          </span>
          <span className="text-xs font-medium text-[#CFC3B8]/60">/</span>
          <span className="text-xs font-medium text-[#CFC3B8] tabular-nums">
            {slides.length}
          </span>
        </div>
      </div>

      {/* Stage */}
      <div className="relative z-10 w-full aspect-[1216/506] px-4 sm:px-8 py-4 mt-2">
        <Quote
          className="absolute top-0 end-6 w-16 h-16 text-[#D7261E] opacity-[0.08] pointer-events-none z-10 rtl:-scale-x-100"
          aria-hidden="true"
        />

        {slides.map((slide, i) => (
          <div
            key={slide.name}
            className={`absolute inset-x-4 sm:inset-x-8 inset-y-4 transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${
              i === index
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
            }`}
            aria-hidden={i !== index}
          >
            <Image
              src={slide.src}
              alt={t('slideAlt', { name: slide.name })}
              fill
              sizes="(max-width: 768px) 92vw, 620px"
              placeholder="blur"
              quality={70}
              priority={i === 0}
              className="object-contain object-center rounded-xl"
            />
          </div>
        ))}
      </div>

      {/* Caption + controls */}
      <div className="relative z-10 mt-auto border-t border-[#FFF6E9]/10 px-6 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 bg-[#1B1918]/60">
        <div className="flex-1 min-w-0">
          <p className="text-sm sm:text-base text-[#CFC3B8] leading-relaxed truncate" aria-live="polite">
            <span className="font-extrabold text-[#FFF6E9]">{active.name}</span>
            <span className="mx-2 text-[#FFF6E9]/25">—</span>
            {t(active.gistKey)}
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          {/* Dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label={t('pick')}>
            {slides.map((slide, i) => (
              <button
                key={slide.name}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={t('showReview', { name: slide.name })}
                onClick={() => goTo(i)}
                className="group h-8 min-w-6 flex items-center justify-center cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === index
                      ? 'w-6 bg-gradient-to-r from-[#D7261E] to-[#FF6A13]'
                      : 'w-2 bg-[#FFF6E9]/20 group-hover:bg-[#FF6A13]/50'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="w-[1px] h-6 bg-[#FFF6E9]/12 hidden sm:block" />

          {/* Arrows */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={next}
              aria-label={t('next')}
              className="w-10 h-10 rounded-full bg-[#1B1918] border border-[#FFF6E9]/15 hover:border-[#FF6A13] text-[#FFF6E9] hover:bg-[#D7261E] flex items-center justify-center transition-all duration-200 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 ltr:rotate-180" />
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label={t('prev')}
              className="w-10 h-10 rounded-full bg-[#1B1918] border border-[#FFF6E9]/15 hover:border-[#FF6A13] text-[#FFF6E9] hover:bg-[#D7261E] flex items-center justify-center transition-all duration-200 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 ltr:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
