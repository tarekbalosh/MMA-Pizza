'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { 
  Phone, 
  MapPin, 
  Clock, 
  MessageCircle, 
  Check, 
  Mail, 
  Send,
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

    // Build elegant WhatsApp message and redirect
    // Staff-facing, so the labels stay Arabic in both locales.
    const formattedText = `📧 *${tw('contactHeader')}* 📧\n\n👤 *${tw('contactName')}:* ${name}\n📱 *${tw('contactPhone')}:* ${phone}\n💬 *${tw('contactMessage')}:*\n${message}`;
    const encoded = encodeURIComponent(formattedText);
    const whatsappUrl = `https://wa.me/601169397149?text=${encoded}`;
    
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 space-y-10 relative z-10 text-[#333333]">

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Inquiry Form Column (col-span-2) */}
          <div className="lg:col-span-2 bg-white rounded-md p-6 sm:p-8 border border-[#E5E5E5] shadow-xl text-start flex flex-col justify-center">
            <h2 className="text-xl sm:text-2xl font-bold font-sans text-[#333333] mb-2">{t('formTitle')}</h2>
            <p className="text-xs text-[#333333]/50 mb-6">{t('formLead')}</p>

            {success ? (
              <div className="p-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md text-center flex flex-col items-center justify-center space-y-3 py-12">
                <div className="w-12 h-12 bg-[#A52A2A] text-white rounded-md flex items-center justify-center shadow-lg shadow-[#A52A2A]/20">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-[#333333]">{t('successTitle')}</h4>
                <p className="text-xs text-[#333333]/60 max-w-xs leading-relaxed">
                  {t('successBody')}
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs text-[#333333]/70 mb-1">{t('name')}</label>
                    <input 
                      id="contact-name"
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('namePlaceholder')}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs text-[#333333]/70 mb-1">{t('phone')}</label>
                    <input 
                      id="contact-phone"
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t('phonePlaceholder')}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs text-[#333333]/70 mb-1">{t('message')}</label>
                  <textarea 
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('messagePlaceholder')}
                    className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none resize-none text-start transition-colors"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full min-h-[44px] py-3.5 bg-[#25D366] hover:bg-[#128C7E] text-white font-extrabold rounded-md text-center shadow-lg shadow-[#25D366]/25 transition-all duration-300 text-sm cursor-pointer flex items-center justify-center gap-2 border border-[#25D366]/20"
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
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] text-start space-y-4 shadow-xl">
              <h3 className="text-lg font-bold text-[#333333] font-sans">{t('infoTitle')}</h3>
              
              <div className="space-y-4">
                
                <div className="flex items-center gap-3.5">
                  <div className="w-8 h-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-center text-[#A52A2A]">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <span className="text-[10px] text-[#333333]/50 block">{t('phoneLabel')}</span>
                    <a href="tel:+601169397149" className="text-sm font-bold font-mono text-[#333333] hover:underline block py-2" dir="ltr">
                      {tc('phoneDisplay')}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-8 h-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-center text-[#A52A2A]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <span className="text-[10px] text-[#333333]/50 block">{t('hoursLabel')}</span>
                    <p className="text-sm font-bold text-[#333333]">{tc('hours')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-8 h-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-center text-[#A52A2A]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="text-start">
                    <span className="text-[10px] text-[#333333]/50 block">{t('addressLabel')}</span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#333333] leading-relaxed hover:text-[#A52A2A] underline inline-block py-1.5"
                    >
                      {t('addressValue')}
                    </a>
                  </div>
                </div>

              </div>
            </div>

            {/* Google Map Representation Card */}
            <a
              href="https://www.google.com/maps/search/?api=1&query=15_L1%2C+Persiaran+Putra+Sulaiman%2C+68000+Ampang+Jaya%2C+Selangor"
              target="_blank"
              rel="noreferrer"
              className="bg-[#333333] rounded-md border border-[#A52A2A]/20 overflow-hidden relative flex flex-col justify-end min-h-[220px] p-6 text-start shadow-xl hover:border-[#A52A2A]/60 hover:shadow-2xl hover:shadow-[#A52A2A]/10 transition-all duration-500 text-white"
            >
              <div className="absolute inset-0 z-0">
                <iframe 
                  src="https://maps.google.com/maps?q=15_L1%2C%20Persiaran%20Putra%20Sulaiman%2C%2068000%20Ampang%20Jaya%2C%20Selangor&t=m&z=15&output=embed&iwloc=near"
                  className="absolute inset-0 w-full h-full object-cover grayscale opacity-30 pointer-events-none"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#333333] via-[#333333]/70 to-transparent z-10" />
              </div>

              <div className="relative z-20 space-y-2">
                <div className="w-8 h-8 bg-[#A52A2A]/35 border border-[#FF5252]/50 rounded-md flex items-center justify-center mb-1 text-[#FF5252]">
                  <Navigation className="w-4 h-4 animate-pulse" />
                </div>
                <h4 className="font-extrabold text-sm text-white">{t('navTitle')}</h4>
                <p className="text-xs text-[#FFFFFF]/60 leading-relaxed">
                  {t('navBody')}
                </p>
                <div className="inline-flex items-center gap-1.5 text-xs text-[#FF5252] font-bold mt-2">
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
