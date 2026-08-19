'use client';

import React from 'react';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';

interface PageHeroProps {
  /** Small kicker above the title */
  badge: string;
  /** Title, first half — rendered in the dark brand colour */
  titleLead: string;
  /** Title, second half — rendered in the brand red */
  titleAccent: string;
  /** Supporting line under the ornament */
  lead: string;
  /** Background photograph, sat far behind a warm veil */
  image: string;
  imageAlt: string;
  icon: LucideIcon;
  /** Optional row of chips or actions below the lead */
  children?: React.ReactNode;
}

/**
 * The quiet header that opens the menu, about and contact pages.
 *
 * The photograph is deliberately held far back behind a warm ivory veil: the
 * site header is transparent and dark-on-light on these pages, so anything
 * bolder would swallow the logo and the nav links.
 */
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
    <section className="relative w-full overflow-hidden isolate">
      {/* Background photograph, drifting very slowly */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          quality={50}
          sizes="100vw"
          className="page-hero-drift object-cover object-center"
          referrerPolicy="no-referrer"
        />

        {/* Warm veil: keeps the photo as texture rather than subject */}
        <div className="absolute inset-0 bg-[#FFFDFA]/55" />

        {/* Soft light pooling behind the words, thinning towards the edges
            so the photograph is still readable in the corners */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_75%_at_center,rgba(255,255,255,0.92)_0%,rgba(255,253,250,0.68)_45%,rgba(255,255,255,0.1)_100%)]" />

        {/* Faint arabesque lattice, masked so it never ends on a hard edge */}
        <div className="absolute inset-0 arabesque-pattern opacity-[0.05] [mask-image:linear-gradient(to_bottom,transparent_0%,black_28%,black_62%,transparent_100%)]" />

        {/* Fades into the transparent header above and the page below */}
        <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />

        {/* Brand haze in the corners, echoing the ambient page background */}
        <div className="absolute -top-24 end-1/4 w-[520px] h-[520px] bg-gradient-to-br from-[#A52A2A]/10 to-transparent blur-[120px]" />
        <div className="absolute -bottom-32 start-10 w-[460px] h-[460px] bg-gradient-to-tr from-[#3F5A36]/10 to-transparent blur-[110px]" />
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-14 sm:pt-40 sm:pb-20 text-center">
        <div
          className="page-hero-rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/75 backdrop-blur-sm border border-[#E5E5E5] shadow-sm text-[11px] sm:text-xs font-bold text-[#A52A2A] tracking-wider uppercase"
          style={{ animationDelay: '0.05s' }}
        >
          <Icon className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </div>

        <h1
          className="page-hero-rise mt-5 text-3xl sm:text-5xl lg:text-6xl font-black font-sans leading-tight tracking-tight text-[#333333] text-balance"
          style={{ animationDelay: '0.18s' }}
        >
          {titleLead} <span className="text-[#A52A2A]">{titleAccent}</span>
        </h1>

        {/* Ornament: two hairlines meeting at a small diamond */}
        <div
          className="page-hero-rise mt-6 flex items-center justify-center gap-3"
          style={{ animationDelay: '0.3s' }}
          aria-hidden="true"
        >
          <span className="page-hero-rule block h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-[#A52A2A]/45" />
          <span className="block w-2 h-2 rotate-45 border border-[#A52A2A]/50 bg-[#A52A2A]/15" />
          <span className="page-hero-rule block h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-[#A52A2A]/45" />
        </div>

        <p
          className="page-hero-rise mt-6 max-w-2xl mx-auto text-sm sm:text-base text-[#333333]/70 leading-relaxed"
          style={{ animationDelay: '0.42s' }}
        >
          {lead}
        </p>

        {children && (
          <div
            className="page-hero-rise mt-8 flex flex-wrap items-center justify-center gap-2.5"
            style={{ animationDelay: '0.54s' }}
          >
            {children}
          </div>
        )}
      </div>

      {/* Closing hairline where the hero meets the page */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#A52A2A]/20 to-transparent" />
    </section>
  );
}
