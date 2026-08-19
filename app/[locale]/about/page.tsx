'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { 
  Award, 
  CheckCircle2, 
  Heart, 
  MapPin, 
  ShieldCheck, 
  Users, 
  UtensilsCrossed, 
  Compass, 
  ArrowLeft 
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 space-y-10 relative z-10 text-[#333333]">

        {/* Story Bento-like Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Narrative Card */}
          <div className="lg:col-span-2 bg-white rounded-md p-8 border border-[#E5E5E5] space-y-6 text-start shadow-xl">
            <h2 className="text-2xl font-bold font-sans text-[#333333]">{t('journeyTitle')}</h2>
            <p className="text-sm text-[#333333]/80 leading-relaxed">
              {t.rich('journeyP1', { b: (chunks) => <strong>{chunks}</strong> })}
            </p>
            <p className="text-sm text-[#333333]/80 leading-relaxed">
              {t('journeyP2')}
            </p>
            
            {/* Value Icons Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#E5E5E5]">
              <div className="flex items-start gap-3 text-start">
                <div className="w-8 h-8 bg-[#FFFFFF] text-[#A52A2A] border border-[#E5E5E5] rounded-md flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#333333]">{t('valueMeatTitle')}</h3>
                  <p className="text-xs text-[#333333]/60 mt-1">{t('valueMeatBody')}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-start">
                <div className="w-8 h-8 bg-[#FFFFFF] text-[#A52A2A] border border-[#E5E5E5] rounded-md flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#333333]">{t('valueBreadTitle')}</h3>
                  <p className="text-xs text-[#333333]/60 mt-1">{t('valueBreadBody')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Side Image / Stats Card */}
          <div className="bg-white rounded-md border border-[#E5E5E5] p-6 flex flex-col justify-between text-start shadow-xl">
            <div className="relative h-48 w-full rounded-md overflow-hidden border border-[#E5E5E5] mb-6">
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

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#3F5A36]">
                <Compass className="w-4 h-4 text-[#A52A2A]" />
                <span className="text-xs font-bold tracking-widest uppercase">{t('standardsBadge')}</span>
              </div>
              <h3 className="text-lg font-bold text-[#333333]">{t('standardsTitle')}</h3>
              <p className="text-xs text-[#333333]/70 leading-relaxed">
                {t('standardsBody')}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] mt-6 flex items-center justify-between text-xs">
              <ShieldCheck className="w-5 h-5 text-[#3F5A36]" />
              <span className="num font-bold text-[#A52A2A] font-mono">{t('halalCertified')}</span>
            </div>
          </div>

        </div>

        {/* Master Chefs & Credentials section */}
        <section className="space-y-6 pt-6">
          <div className="text-start">
            <h2 className="text-xl sm:text-2xl font-bold font-sans text-[#333333]">{t('chefsTitle')}</h2>
            <p className="text-xs sm:text-sm text-[#333333]/50 mt-1">{t('chefsLead')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
            
            {/* Chef Card 1 */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] space-y-4 shadow-xl">
              <div className="h-44 w-full relative rounded-md overflow-hidden border border-[#E5E5E5]">
                <Image 
                  src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=50"
                  alt={t('chef1Alt')}
                  fill
                  quality={50}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A52A2A] font-bold block">{t('chef1Role')}</span>
                <h3 className="font-extrabold text-base text-[#333333]">{t('chef1Name')}</h3>
                <p className="text-xs text-[#333333]/70 leading-relaxed">{t('chef1Body')}</p>
              </div>
            </div>

            {/* Chef Card 2 */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] space-y-4 shadow-xl">
              <div className="h-44 w-full relative rounded-md overflow-hidden border border-[#E5E5E5]">
                <Image 
                  src="https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=50"
                  alt={t('chef2Alt')}
                  fill
                  quality={50}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A52A2A] font-bold block">{t('chef2Role')}</span>
                <h3 className="font-extrabold text-base text-[#333333]">{t('chef2Name')}</h3>
                <p className="text-xs text-[#333333]/70 leading-relaxed">{t('chef2Body')}</p>
              </div>
            </div>

            {/* Chef Card 3 */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] space-y-4 shadow-xl">
              <div className="h-44 w-full relative rounded-md overflow-hidden border border-[#E5E5E5]">
                <Image 
                  src="https://images.unsplash.com/photo-1595273670150-db0a3bf3b25e?auto=format&fit=crop&w=600&q=50"
                  alt={t('chef3Alt')}
                  fill
                  quality={50}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A52A2A] font-bold block">{t('chef3Role')}</span>
                <h3 className="font-extrabold text-base text-[#333333]">{t('chef3Name')}</h3>
                <p className="text-xs text-[#333333]/70 leading-relaxed">{t('chef3Body')}</p>
              </div>
            </div>

          </div>
        </section>

        {/* Dynamic CTA */}
        <section className="bg-[#333333] rounded-md p-8 border border-[#A52A2A]/35 text-center sm:text-start flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white font-sans">{t('ctaTitle')}</h3>
            <p className="text-xs sm:text-sm text-[#FFFFFF]/80 max-w-xl leading-relaxed">
              {t('ctaBody')}
            </p>
          </div>
          <Link 
            href="/menu" 
            className="w-full sm:w-auto min-h-[44px] flex items-center justify-center px-8 py-4 bg-white text-[#333333] hover:bg-[#A52A2A] hover:text-white font-extrabold rounded-md transition-all shadow-lg text-center border border-[#A52A2A]/20"
          >
            {t('ctaButton')}
          </Link>
        </section>

      </div>
    </SharedLayout>
  );
}
