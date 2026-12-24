'use client';

import React from 'react';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';

interface PageHeroProps {
  badge: string;
  titleLead: string;
  titleAccent: string;
  lead: string;
  image: string;
  imageAlt: string;
  icon: LucideIcon;
  children?: React.ReactNode;
}

export default function PageHero({
  badge,
  titleLead,
  titleAccent,
  lead,
  image,
  imageAlt,
  icon: Icon,
  children
}: PageHeroProps) {
  return (
    <section className="relative w-full overflow-hidden isolate bg-[#1B1918]">
      {/* Background photograph, held deep behind a dark smoky veil */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          quality={55}
          sizes="100vw"
          className="page-hero-drift object-cover object-center opacity-45"
          referrerPolicy="no-referrer"
        />

        {/* Dark smoky overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1B1918]/95 via-[#1B1918]/75 to-[#1B1918]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_70%_at_center,rgba(215,38,30,0.16)_0%,rgba(27,25,24,0.42)_55%,rgba(27,25,24,0.88)_100%)]" />
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-36 sm:pb-18 text-center">
        <div
          className="page-hero-rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#272220]/90 backdrop-blur-sm border border-[#FF6A13]/30 text-[11px] sm:text-xs font-bold text-[#FF6A13] tracking-wider uppercase"
          style={{ animationDelay: '0.05s' }}
        >
          <Icon className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </div>

        <h1
          className="page-hero-rise font-display mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-tight tracking-wide text-[#FFF6E9] text-balance"
          style={{ animationDelay: '0.15s' }}
        >
          {titleLead}{' '}
          <span className="bg-gradient-to-r from-[#D7261E] to-[#FF6A13] bg-clip-text text-transparent">
            {titleAccent}
          </span>
        </h1>

        {/* Fiery divider ornament */}
        <div
          className="page-hero-rise mt-5 flex items-center justify-center gap-3"
          style={{ animationDelay: '0.25s' }}
          aria-hidden="true"
        >
          <span className="page-hero-rule block h-[2px] w-16 sm:w-24 bg-gradient-to-r from-transparent to-[#D7261E]" />
          <span className="block w-2 h-2 rotate-45 bg-[#FF6A13]" />
          <span className="page-hero-rule block h-[2px] w-16 sm:w-24 bg-gradient-to-l from-transparent to-[#FF6A13]" />
        </div>

        <p
          className="page-hero-rise mt-5 max-w-2xl mx-auto text-sm sm:text-base text-[#CFC3B8] leading-relaxed"
          style={{ animationDelay: '0.35s' }}
        >
          {lead}
        </p>

        {children && (
          <div
            className="page-hero-rise mt-7 flex flex-wrap items-center justify-center gap-2.5"
            style={{ animationDelay: '0.45s' }}
          >
            {children}
          </div>
        )}
      </div>

      {/* Closing hairline */}
      <div className="fire-divider absolute bottom-0 inset-x-0" />
    </section>
  );
}
