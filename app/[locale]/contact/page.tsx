'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Check,
  Mail,
  Navigation,
  ArrowRight
} from 'lucide-react';
import SharedLayout from '@/components/SharedLayout';
import PageHero from '@/components/PageHero';

export default function ContactPage() {
  const t = useTranslations('contact');
  const tw = useTranslations('whatsapp');
  const tc = useTranslations('common');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) return;

    const formattedText = `📧 *${tw('contactHeader')}* 📧\n\n👤 *${tw('contactName')}:* ${name}\n📱 *${tw('contactPhone')}:* ${phone}\n💬 *${tw('contactMessage')}:*\n${message}`;
    const encoded = encodeURIComponent(formattedText);
    const whatsappUrl = `https://wa.me/60182991650?text=${encoded}`;

    window.open(whatsappUrl, '_blank');

    setSuccess(true);
    setTimeout(() => {
      setName('');
      setPhone('');
      setMessage('');
      setSuccess(false);
    }, 4000);
  };

  return (
    <SharedLayout>
      <PageHero
        badge={t('badge')}
        titleLead={t('titleLead')}
        titleAccent={t('titleAccent')}
        lead={t('lead')}
        icon={Mail}
        image="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1600&q=50"
        imageAlt={t('heroImageAlt')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 space-y-10 relative z-10 text-[#FFF6E9]">
        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inquiry Form Column */}
          <div className="lg:col-span-2 bg-[#272220] rounded-2xl p-6 sm:p-8 border border-[#FFF6E9]/10 shadow-xl text-start flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#FFF6E9] mb-2">
              {t('formTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#CFC3B8] mb-6">{t('formLead')}</p>

            {success ? (
              <div className="p-8 bg-[#1B1918] border border-[#FF6A13]/35 rounded-xl text-center flex flex-col items-center justify-center space-y-3 py-12">
                <div className="w-12 h-12 btn-fire rounded-xl flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-xl text-[#FFF6E9]">
                  {t('successTitle')}
                </h4>
                <p className="text-xs sm:text-sm text-[#CFC3B8] max-w-xs leading-relaxed">
                  {t('successBody')}
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#CFC3B8] mb-1.5"
                    >
                      {t('name')}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder={t('namePlaceholder')}
                      className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-4 py-3 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:outline-none text-start transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-[#CFC3B8] mb-1.5"
                    >
                      {t('phone')}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder={t('phonePlaceholder')}
                      className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-4 py-3 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:outline-none text-start transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="block text-xs font-semibold text-[#CFC3B8] mb-1.5"
                  >
                    {t('message')}
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder={t('messagePlaceholder')}
                    className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-4 py-3 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:outline-none resize-none text-start transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3.5 btn-fire font-extrabold rounded-xl text-center text-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>{t('submit')}</span>
                  <MessageCircle className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Informative Side Cards Column */}
          <div className="space-y-6">
            {/* Direct Info Card */}
            <div className="bg-[#272220] rounded-2xl p-6 border border-[#FFF6E9]/10 text-start space-y-5 shadow-xl">
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[#FFF6E9]">
                {t('infoTitle')}
              </h3>

              <div className="space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 bg-[#1B1918] border border-[#FFF6E9]/12 rounded-lg flex items-center justify-center text-[#FF6A13] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <span className="text-[11px] text-[#CFC3B8] block">{t('phoneLabel')}</span>
                    <a
                      href="tel:+60182991650"
                      className="text-sm font-bold font-mono text-[#FFF6E9] hover:text-[#FF6A13] transition-colors block py-1"
                      dir="ltr"
                    >
                      {tc('phoneDisplay')}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 bg-[#1B1918] border border-[#FFF6E9]/12 rounded-lg flex items-center justify-center text-[#FF6A13] shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <span className="text-[11px] text-[#CFC3B8] block">{t('hoursLabel')}</span>
                    <p className="text-sm font-bold text-[#FFF6E9]">{tc('hours')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 bg-[#1B1918] border border-[#FFF6E9]/12 rounded-lg flex items-center justify-center text-[#FF6A13] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <span className="text-[11px] text-[#CFC3B8] block">{t('addressLabel')}</span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#FFF6E9] leading-relaxed hover:text-[#FF6A13] underline inline-block py-1"
                    >
                      {t('addressValue')}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Map Card */}
            <a
              href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
              target="_blank"
              rel="noreferrer"
              className="bg-[#272220] rounded-2xl border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 overflow-hidden relative flex flex-col justify-end min-h-[220px] p-6 text-start shadow-xl transition-all duration-300 text-[#FFF6E9] group"
            >
              <div className="absolute inset-0 z-0">
                <iframe
                  src="https://maps.google.com/maps?q=15_L1%2C%20Persiaran%20Putra%20Sulaiman%2C%2068000%20Ampang%20Jaya%2C%20Selangor&t=m&z=15&output=embed&iwloc=near"
                  className="absolute inset-0 w-full h-full object-cover grayscale opacity-30 pointer-events-none"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={t('mapAlt')}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1918] via-[#272220]/80 to-transparent z-10" />
              </div>

              <div className="relative z-20 space-y-2">
                <div className="w-9 h-9 bg-[#D7261E]/25 border border-[#FF6A13]/50 rounded-lg flex items-center justify-center mb-1 text-[#FF6A13]">
                  <Navigation className="w-4 h-4" />
                </div>
                <h4 className="font-display font-bold text-base uppercase tracking-wide text-[#FFF6E9]">
                  {t('navTitle')}
                </h4>
                <p className="text-xs text-[#CFC3B8] leading-relaxed">{t('navBody')}</p>
                <div className="inline-flex items-center gap-1.5 text-xs text-[#FF6A13] font-bold mt-2">
                  <span>{t('navCta')}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </SharedLayout>
  );
}
