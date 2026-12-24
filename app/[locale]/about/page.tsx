'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import {
  Award,
  CheckCircle2,
  ShieldCheck,
  UtensilsCrossed,
  Flame
} from 'lucide-react';
import SharedLayout from '@/components/SharedLayout';
import PageHero from '@/components/PageHero';

export default function About() {
  const t = useTranslations('about');

  return (
    <SharedLayout>
      <PageHero
        badge={t('badge')}
        titleLead={t('titleLead')}
        titleAccent={t('titleAccent')}
        lead={t('lead')}
        icon={Award}
        image="https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=1600&q=50"
        imageAlt={t('heroImageAlt')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 space-y-12 relative z-10 text-[#FFF6E9]">
        {/* Story Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Narrative Card */}
          <div className="lg:col-span-2 bg-[#272220] rounded-2xl p-7 sm:p-9 border border-[#FFF6E9]/10 space-y-6 text-start shadow-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#FFF6E9]">
              {t('journeyTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#CFC3B8] leading-relaxed">
              {t.rich('journeyP1', {
                b: chunks => <strong className="text-[#FFF6E9]">{chunks}</strong>
              })}
            </p>
            <p className="text-sm sm:text-base text-[#CFC3B8] leading-relaxed">
              {t('journeyP2')}
            </p>

            {/* Value Icons Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#FFF6E9]/10">
              <div className="flex items-start gap-3 text-start bg-[#1B1918] p-4 rounded-xl border border-[#FFF6E9]/8">
                <div className="w-9 h-9 bg-[#D7261E]/15 text-[#FF6A13] rounded-lg flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#FFF6E9]">
                    {t('valueMeatTitle')}
                  </h3>
                  <p className="text-xs text-[#CFC3B8] mt-1">{t('valueMeatBody')}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-start bg-[#1B1918] p-4 rounded-xl border border-[#FFF6E9]/8">
                <div className="w-9 h-9 bg-[#D7261E]/15 text-[#FF6A13] rounded-lg flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#FFF6E9]">
                    {t('valueBreadTitle')}
                  </h3>
                  <p className="text-xs text-[#CFC3B8] mt-1">{t('valueBreadBody')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Side Standards Card */}
          <div className="bg-[#272220] rounded-2xl border border-[#FFF6E9]/10 p-6 flex flex-col justify-between text-start shadow-xl">
            <div className="relative h-48 w-full rounded-xl overflow-hidden border border-[#FFF6E9]/10 mb-6 bg-[#1B1918]">
              <Image
                src="https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=50"
                alt={t('kitchenAlt')}
                fill
                quality={50}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#FF6A13]">
                <Flame className="w-4 h-4" />
                <span className="text-xs font-bold tracking-widest uppercase">
                  {t('standardsBadge')}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFF6E9]">
                {t('standardsTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-[#CFC3B8] leading-relaxed">
                {t('standardsBody')}
              </p>
            </div>

            <div className="pt-4 border-t border-[#FFF6E9]/10 mt-6 flex items-center justify-between text-xs">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="num font-bold text-[#F2B32B] font-mono">
                {t('halalCertified')}
              </span>
            </div>
          </div>
        </div>

        {/* Chefs section */}
        <section className="space-y-6 pt-4">
          <div className="text-start">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#FFF6E9]">
              {t('chefsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#CFC3B8] mt-1">{t('chefsLead')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
            {[
              {
                img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=50',
                alt: t('chef1Alt'),
                role: t('chef1Role'),
                name: t('chef1Name'),
                body: t('chef1Body')
              },
              {
                img: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=50',
                alt: t('chef2Alt'),
                role: t('chef2Role'),
                name: t('chef2Name'),
                body: t('chef2Body')
              },
              {
                img: 'https://images.unsplash.com/photo-1595273670150-db0a3bf3b25e?auto=format&fit=crop&w=600&q=50',
                alt: t('chef3Alt'),
                role: t('chef3Role'),
                name: t('chef3Name'),
                body: t('chef3Body')
              }
            ].map((chef, i) => (
              <div
                key={i}
                className="bg-[#272220] rounded-2xl p-6 border border-[#FFF6E9]/10 hover:border-[#FF6A13]/35 transition-colors space-y-4 shadow-xl"
              >
                <div className="h-44 w-full relative rounded-xl overflow-hidden border border-[#FFF6E9]/10 bg-[#1B1918]">
                  <Image
                    src={chef.img}
                    alt={chef.alt}
                    fill
                    quality={50}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[11px] text-[#FF6A13] font-bold uppercase tracking-wider block">
                    {chef.role}
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#FFF6E9]">
                    {chef.name}
                  </h3>
                  <p className="text-xs text-[#CFC3B8] leading-relaxed">{chef.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-[#272220] rounded-2xl p-8 border border-[#FF6A13]/30 text-center sm:text-start flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-2">
            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#FFF6E9]">
              {t('ctaTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-[#CFC3B8] max-w-xl leading-relaxed">
              {t('ctaBody')}
            </p>
          </div>
          <Link
            href="/menu"
            className="w-full sm:w-auto min-h-[44px] flex items-center justify-center px-8 py-4 btn-fire font-extrabold rounded-xl text-center shrink-0"
          >
            {t('ctaButton')}
          </Link>
        </section>
      </div>
    </SharedLayout>
  );
}
