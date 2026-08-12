'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';

import slide1 from '@/assets/slider/images/slide1.png';
import slide2 from '@/assets/slider/images/slide2.png';
import slide3 from '@/assets/slider/images/slide3.png';
import slide4 from '@/assets/slider/images/slide4.png';

type Slide = {
  src: StaticImageData;
  /** Guest name, used for the caption + accessible alt text. */
  name: string;
  /** Short Arabic gist of the review, shown under the screenshot. */
  gist: string;
};

const slides: Slide[] = [
  { src: slide1, name: 'Lee', gist: 'أفضل طعام، أفضل جودة، وأفضل سعر.' },
  { src: slide2, name: 'Saleem for Eng. & Trad.', gist: 'مذهل — مطعم يستحق الزيارة مراراً.' },
  { src: slide3, name: 'Kamal Azhar', gist: 'أجواء إيجابية وخدمة سريعة وفعّالة.' },
  { src: slide4, name: 'zidane aslam', gist: 'طعام وخدمة ممتازان.' },
];

const AUTOPLAY_MS = 6500;

export default function ReviewSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback((next: number) => {
    setIndex(((next % slides.length) + slides.length) % slides.length);
  }, []);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Gentle auto-advance; pauses on hover/focus and for reduced-motion users.
  useEffect(() => {
    if (paused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); next(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); prev(); }
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      // RTL reading order: swiping right moves forward.
      if (delta > 0) next(); else prev();
    }
    touchStartX.current = null;
  };

  const active = slides[index];

  return (
    <div
      className="bg-white rounded-md border border-[#E5E5E5] hover:border-[#A52A2A]/40 flex flex-col h-full card-shadow hover:shadow-2xl hover:shadow-[#A52A2A]/5 transition-all duration-500 outline-none focus-visible:ring-2 focus-visible:ring-[#A52A2A]/40"
      role="region"
      aria-roledescription="carousel"
      aria-label="تقييمات الضيوف على خرائط Google"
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
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 pb-1">
        <span className="text-xs font-bold text-[#333333]/40 font-mono tabular-nums">
          {index + 1} / {slides.length}
        </span>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#333333]/60">تقييمات موثّقة على خرائط Google</span>
          <span className="flex gap-0.5 text-[#A52A2A]" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-[#A52A2A]" />
            ))}
          </span>
        </div>
      </div>

      {/* Stage — one fixed aspect box so slide changes never shift the layout */}
      <div className="relative w-full aspect-[1216/506] px-3 sm:px-5 py-3">
        <Quote className="absolute top-1 right-4 w-8 h-8 text-[#A52A2A]/10 pointer-events-none z-10" aria-hidden="true" />

        {slides.map((slide, i) => (
          <div
            key={slide.name}
            className={`absolute inset-x-3 sm:inset-x-5 inset-y-3 transition-opacity duration-700 ease-out ${
              i === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={i !== index}
          >
            <Image
              src={slide.src}
              alt={`تقييم من ${slide.name} بخمس نجوم على خرائط Google`}
              fill
              sizes="(max-width: 768px) 92vw, 620px"
              placeholder="blur"
              quality={70}
              priority={i === 0}
              className="object-contain object-center"
            />
          </div>
        ))}
      </div>

      {/* Caption + controls */}
      <div className="mt-auto border-t border-[#E5E5E5] px-5 sm:px-6 py-4 space-y-3.5">
        <p className="text-sm text-[#333333]/70 leading-relaxed truncate" aria-live="polite">
          <span className="font-extrabold text-[#333333]">{active.name}</span>
          <span className="mx-2 text-[#E5E5E5]">—</span>
          {active.gist}
        </p>

        <div className="flex items-center justify-between gap-4">
          {/* Arrows — forward reads leftwards, matching the Arabic layout */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={next}
              aria-label="التقييم التالي"
              className="w-9 h-9 rounded-md border border-[#E5E5E5] hover:border-[#A52A2A] text-[#333333]/60 hover:text-[#A52A2A] hover:bg-[#A52A2A]/5 flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label="التقييم السابق"
              className="w-9 h-9 rounded-md border border-[#E5E5E5] hover:border-[#A52A2A] text-[#333333]/60 hover:text-[#A52A2A] hover:bg-[#A52A2A]/5 flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Dots */}
          <div className="flex items-center gap-1" role="tablist" aria-label="اختيار التقييم">
            {slides.map((slide, i) => (
              <button
                key={slide.name}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`عرض تقييم ${slide.name}`}
                onClick={() => goTo(i)}
                className="group h-6 min-w-6 px-1 flex items-center justify-center cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === index ? 'w-7 bg-[#A52A2A]' : 'w-1.5 bg-[#E5E5E5] group-hover:bg-[#A52A2A]/40'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
