'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import LanguageSwitcher from './LanguageSwitcher';
import WhatsAppButton from './WhatsAppButton';
import { getLocalized, displayNames } from '@/lib/menuData';
import { formatPrice } from '@/lib/format';
import { klDateISO, isOpenNow, shiftedNow, KL_TIME_ZONE } from '@/lib/hours';
import type { Locale } from '@/i18n/routing';
import { 
  Menu as MenuIcon, 
  X, 
  ShoppingBag, 
  Plus, 
  Minus, 
  ChevronLeft, 
  Calendar, 
  Check, 
  Trash2,
  Clock,
  Phone,
  MapPin,
  ChevronRight,
  ShieldCheck,
  Award,
  Leaf
} from 'lucide-react';
import { useApp } from '@/app/providers';
const AmbientBackground = dynamic(() => import('./AmbientBackground'), { ssr: false, loading: () => null });

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [klTime, setKlTime] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const {
    cart,
    addToCart,
    updateQuantity,
    clearCart,
    cartOpen,
    setCartOpen,
    totalCartPrice,
    totalCartCount,
    reservationOpen,
    setReservationOpen,
    reservationSuccess,
    setReservationSuccess,
    bookingCode,
    setBookingCode
  } = useApp();

  // Reservation Form States
  const [resName, setResName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resGuests, setResGuests] = useState('2');
  const [resDate, setResDate] = useState('');
  const [resTime, setResTime] = useState('19:30');
  const [resNotes, setResNotes] = useState('');

  // Generate list of allowed times (every 30 minutes between 11:00 and 23:00)
  const timeOptions = (() => {
    const opts: string[] = [];
    const start = 11 * 60; // minutes
    const end = 23 * 60; // minutes
    for (let m = start; m <= end; m += 30) {
      const h = Math.floor(m / 60);
      const mm = m % 60 === 0 ? '00' : '30';
      opts.push(`${String(h).padStart(2, '0')}:${mm}`);
    }
    return opts;
  })();

  // Today's date for `min` on date input to prevent past dates. Kuala Lumpur
  // runs eight hours ahead of UTC, so the UTC day would still name yesterday
  // for anyone booking between midnight and 08:00 local.
  const today = klDateISO(shiftedNow());

  // Update KL Time & Scroll Event
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);

    const updateTime = () => {
      // Always Kuala Lumpur time, whichever locale the guest is reading in,
      // carrying the manual CLOCK_OFFSET_HOURS correction.
      const now = shiftedNow();
      const timeStr = now.toLocaleTimeString(
        locale === 'ar' ? 'ar-MY-u-nu-latn' : 'en-MY',
        { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: KL_TIME_ZONE }
      );
      setKlTime(timeStr);
      setOpenNow(isOpenNow(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 30000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(interval);
    };
  }, [locale]);

  // Send WhatsApp order
  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // The recipient is the restaurant, so the message stays Arabic. Dish names
    // carry both languages so an English-speaking guest can still check their
    // own order before hitting send.
    let message = `🍽️ *${t('whatsapp.orderHeader')}* 🍽️\n\n`;
    message += `${t('whatsapp.orderIntro')}\n`;

    cart.forEach((line, index) => {
      const { ar, en } = line.menuItem.name;
      const label = ar === en ? ar : `${ar} / ${en}`;
      message += `${index + 1}. *${label}* (${t('whatsapp.qty')}: ${line.quantity}) - ${(line.menuItem.price * line.quantity).toFixed(2)} RM\n`;
    });

    message += `\n💵 *${t('whatsapp.orderTotal')}:* ${totalCartPrice.toFixed(2)} RM\n`;
    message += `📍 *${t('whatsapp.orderLocation')}*\n`;
    message += `📱 ${t('whatsapp.orderFooter')}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/601169397149?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  // Submit table reservation (send via WhatsApp)
  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName || !resPhone || !resDate) return;

    // Build WhatsApp message with reservation details
    let message = `🍽️ ${t('whatsapp.bookingHeader')}\n\n`;
    message += `${t('whatsapp.bookingName')}: ${resName}\n`;
    message += `${t('whatsapp.bookingPhone')}: ${resPhone}\n`;
    message += `${t('whatsapp.bookingGuests')}: ${resGuests}\n`;
    message += `${t('whatsapp.bookingDate')}: ${resDate}\n`;
    message += `${t('whatsapp.bookingTime')}: ${resTime}\n`;
    if (resNotes) message += `${t('whatsapp.bookingNotes')}: ${resNotes}\n`;
    message += `\n${t('whatsapp.bookingFooter')}`;

    const encoded = encodeURIComponent(message);
    // Business WhatsApp number (updated)
    const businessNumber = '601169397149';
    const whatsappUrl = `https://wa.me/${businessNumber}?text=${encoded}`;
    window.open(whatsappUrl, '_blank');

    // Show in-app confirmation that request was sent
    setReservationSuccess(true);
  };

  // Lock page scroll & allow ESC to close while the mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [mobileMenuOpen]);

  // Close the drawer whenever the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Helper to determine if link is active
  const isActive = (path: string) => pathname === path;

  // Mobile drawer links (kept in one place so the stagger stays in order)
  const mobileLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/menu', label: t('nav.menu') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') }
  ];

  // Header should be dark only when on the home page (dark hero) and not scrolled
  const isDarkHeader = pathname === '/' && !scrolled;

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#333333] selection:bg-[#A52A2A] selection:text-white font-sans overflow-x-hidden">
      
      {/* Absolute Decorative Mesh Gradients using premium warm brand colors */}
      <div className="absolute top-0 end-1/4 w-[700px] h-[700px] bg-gradient-to-br from-[#A52A2A]/10 to-transparent rounded-md blur-[150px] pointer-events-none z-0" />
      <div className="absolute bottom-1/3 start-10 w-[600px] h-[600px] bg-gradient-to-tr from-[#3F5A36]/8 to-transparent rounded-md blur-[130px] pointer-events-none z-0" />

      {/* 3D Ambient WebGL Background overlay */}
      <AmbientBackground />

      {/* HEADER SECTION */}
      <header 
        id="app-header"
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E5E5] py-3.5 shadow-md' 
            : pathname === '/'
              ? 'bg-gradient-to-b from-black/85 to-transparent py-6'
              : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-10 2xl:px-24 flex items-center justify-between gap-2">

          {/* Logo & Name with Premium Aesthetic.
              `min-w-0` + `truncate` keep the wordmark from ever pushing the
              cart / menu buttons past the viewport edge on narrow phones —
              the name ellipsises instead of the navigation going off-screen. */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 group focus:outline-none z-50">
            <div className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-md flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${isDarkHeader ? 'bg-white/10 border border-white/20 text-white backdrop-blur-sm' : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#3F5A36]'}`}>
              <Leaf className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex flex-col text-start min-w-0">
              <span className={`text-base sm:text-xl lg:text-2xl font-black tracking-tight font-sans transition-colors uppercase truncate ${isDarkHeader ? 'text-white group-hover:text-white/80' : 'text-[#A52A2A] group-hover:text-[#333333]'}`}>
                Berkat Madinah
              </span>
              <span className={`text-[10px] font-sans font-bold tracking-widest uppercase truncate ${isDarkHeader ? 'text-white/80' : 'text-[#3F5A36]'}`}>
                Restaurant
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 2xl:gap-8 text-base font-semibold tracking-wide">
            {mobileLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-all duration-200 ${
                  isActive(link.href)
                    ? (isDarkHeader ? 'text-white border-b-2 border-white pb-1' : 'text-[#A52A2A] border-b-2 border-[#A52A2A] pb-1')
                    : (isDarkHeader ? 'text-white/80 hover:text-[#A52A2A]' : 'text-[#333333]/80 hover:text-[#A52A2A]')
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Header Actions — `shrink-0` so these always win the space
              fight against the wordmark on narrow screens. */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Kuala Lumpur Live Clock & Open/Closed Indicator */}
            {klTime && (
              <div className={`hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-mono border ${isDarkHeader ? 'bg-white/10 border-white/20 text-white backdrop-blur-sm' : 'bg-[#E5E5E5] border-[#E5E5E5] text-[#333333]/90'}`}>
                <span className="relative flex w-2 h-2 shrink-0">
                  {openNow && (
                    <span className="absolute inset-0 rounded-md bg-[#3A9C52] animate-ping" />
                  )}
                  <span className={`relative w-2 h-2 rounded-md ${openNow ? 'bg-[#3A9C52]' : 'bg-[#A52A2A]'}`} />
                </span>
                <span>{t('common.klClock', { time: klTime })}</span>
                <span className={`w-px h-3.5 shrink-0 ${isDarkHeader ? 'bg-white/25' : 'bg-[#333333]/20'}`} />
                <span className={`font-sans font-bold text-xs ${openNow ? 'text-[#3A9C52]' : 'text-[#A52A2A]'}`}>
                  {t(openNow ? 'common.openNow' : 'common.closedNow')}
                </span>
              </div>
            )}

            {/* Language Switcher — hidden on phones, where the 72px pill would
                push the hamburger off-screen. The drawer carries its own copy,
                so nothing is lost below `sm`. */}
            <div className="hidden sm:block">
              <LanguageSwitcher dark={isDarkHeader} />
            </div>

            {/* Shopping Cart Button */}
            <button 
              id="btn-cart-toggle"
              onClick={() => setCartOpen(true)}
              className={`relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md transition-all duration-300 group cursor-pointer border ${isDarkHeader ? 'bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm' : 'bg-[#E5E5E5] hover:bg-[#E5E5E5]/70 border-[#E5E5E5] text-[#333333]'}`}
              aria-label={t('cart.ariaLabel')}
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 w-5 h-5 bg-[#A52A2A] text-white font-extrabold text-xs rounded-md flex items-center justify-center shadow-lg shadow-[#A52A2A]/35">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Quick Reservation Button */}
            <button 
              id="btn-reserve-header"
              onClick={() => setReservationOpen(true)}
              className={`hidden sm:inline-flex px-5 py-2.5 font-bold rounded-md text-sm transition-all duration-300 shadow-md cursor-pointer border bg-[#A52A2A] text-white hover:bg-[#3F5A36] active:scale-95 ${isDarkHeader ? 'border-white/25 hover:border-white/40 shadow-black/25' : 'border-[#A52A2A] hover:border-[#3F5A36] shadow-[#A52A2A]/25'}`}
            >
              {t('nav.reserve')}
            </button>

            {/* Mobile Menu Icon */}
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md cursor-pointer border transition-all duration-300 active:scale-90 ${
                mobileMenuOpen
                  ? 'bg-[#A52A2A] border-[#A52A2A] text-white shadow-md shadow-[#A52A2A]/25'
                  : isDarkHeader
                    ? 'bg-white/10 border-white/20 text-white backdrop-blur-sm hover:bg-white/20'
                    : 'bg-[#E5E5E5] border-[#E5E5E5] text-[#333333] hover:bg-[#E5E5E5]/70'
              }`}
              aria-label={t('common.openMenu')}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <MenuIcon className={`w-5 h-5 absolute menu-icon ${mobileMenuOpen ? 'menu-icon-hidden' : 'menu-icon-shown'}`} />
              <X className={`w-5 h-5 absolute menu-icon ${mobileMenuOpen ? 'menu-icon-shown' : 'menu-icon-hidden'}`} />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAV DRAWER */}
      <>
        {/* Backdrop — fades in behind the panel and closes it on tap */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
          className={`fixed inset-0 z-30 bg-[#2A180E]/45 backdrop-blur-[2px] lg:hidden mobile-drawer-backdrop ${
            mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
          }`}
        />

        <div
          id="mobile-nav-drawer"
          className={`fixed inset-x-0 z-40 lg:hidden mobile-drawer ${
            mobileMenuOpen ? 'mobile-drawer-open' : 'mobile-drawer-closed'
          } ${scrolled ? 'top-[72px]' : 'top-[92px]'}`}
        >
          {/* The panel is capped to whatever height is left below the header and
              scrolls internally. Without this, a landscape phone (~375px tall)
              pushes the reservation CTA and language switcher past the bottom
              edge, and page scroll is locked while the drawer is open — so they
              could not be reached at all. */}
          <div
            className={`mx-3 rounded-b-2xl bg-white/95 backdrop-blur-xl border border-t-0 border-[#E5E5E5] shadow-[0_24px_50px_-18px_rgba(42,24,14,0.45)] overflow-y-auto overflow-x-hidden overscroll-contain ${
              scrolled ? 'max-h-[calc(100dvh-84px)]' : 'max-h-[calc(100dvh-104px)]'
            }`}
          >

            {/* Thin brand gradient rule across the top edge */}
            <div className="h-[3px] bg-gradient-to-l from-[#3F5A36] via-[#A52A2A] to-[#3F5A36]" />

            <nav className="flex flex-col px-5 pt-2 pb-5 text-base font-semibold text-start">
              {mobileLinks.map((link, i) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ '--stagger': `${90 + i * 55}ms` } as React.CSSProperties}
                  className={`mobile-drawer-item group relative py-3.5 border-b border-[#E5E5E5] flex items-center justify-between transition-colors ${
                    isActive(link.href) ? 'is-active text-[#A52A2A]' : 'text-[#333333] hover:text-[#A52A2A]'
                  }`}
                >
                  <span>{link.label}</span>
                  <ChevronLeft
                    className={`w-4 h-4 shrink-0 transition-all duration-300 rtl:rotate-0 ltr:rotate-180 ${
                      isActive(link.href)
                        ? 'opacity-100 text-[#A52A2A]'
                        : 'opacity-0 group-hover:opacity-60'
                    }`}
                  />
                  <span className="drawer-underline absolute bottom-[-1px] inset-x-0 h-[2px] bg-[#A52A2A]" />
                </Link>
              ))}

              <div className="pt-5 flex flex-col gap-3">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setReservationOpen(true);
                  }}
                  style={{ '--stagger': `${90 + mobileLinks.length * 55}ms` } as React.CSSProperties}
                  className="mobile-drawer-item drawer-cta w-full py-3.5 bg-[#A52A2A] hover:bg-[#3F5A36] active:bg-[#3F5A36] text-white font-bold rounded-xl text-center shadow-lg shadow-[#A52A2A]/25 transition-colors"
                >
                  {t('nav.reserveNow')}
                </button>

                <LanguageSwitcher
                  variant="drawer"
                  onSwitched={() => setMobileMenuOpen(false)}
                />

                {klTime && (
                  <div
                    style={{ '--stagger': `${90 + (mobileLinks.length + 1) * 55}ms` } as React.CSSProperties}
                    className="mobile-drawer-item flex items-center justify-center gap-2 py-1 text-sm text-[#333333]/70"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#A52A2A] animate-pulse" />
                    <span>{t('common.klClock', { time: klTime })}</span>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>
      </>

      {/* RENDER ACTIVE PAGE */}
      <main className="relative z-10">
        {children}
      </main>

      {/* FOOTER */}
      <footer className="bg-[#2A180E] border-t border-[#A52A2A]/20 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center sm:text-start">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-10">
            
            {/* Slogan & Branding */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-start">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 bg-[#FFFFFF] rounded-md flex items-center justify-center text-[#3F5A36]">
                  <Leaf className="w-5 h-5" />
                </div>
                <span className="text-2xl font-black text-white font-sans uppercase">Berkat <span className="text-[#A52A2A]">Madinah</span></span>
              </div>
              <p className="text-xs text-[#FFFFFF]/70 max-w-sm leading-relaxed">
                {t('footer.tagline')}
              </p>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap gap-x-5 gap-y-1 justify-center text-xs text-[#FFFFFF]/80 font-semibold">
              {mobileLinks.map((link) => (
                <Link key={link.href} href={link.href} className="py-2 px-1 hover:text-[#A52A2A] transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>

          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-[#A52A2A]/30 to-transparent my-10" />

          {/* Bottom Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[#FFFFFF]/40 gap-4">
            <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#A52A2A]" /> {t('footer.halal')}</span>
              <span className="w-1.5 h-1.5 rounded-md bg-[#A52A2A]" />
              <span className="text-[#A52A2A]">{t('footer.credit')}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* TABLE RESERVATION MODAL */}
      <>
        {reservationOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto overscroll-contain">

            {/* Backdrop */}
            <div onClick={() => { setReservationOpen(false); setReservationSuccess(false); }} className="fixed inset-0 bg-black/70 backdrop-blur-sm" />

            {/* Modal Body */}
            <div className="relative my-auto w-full max-w-md bg-white border border-[#E5E5E5] rounded-md overflow-hidden shadow-2xl pt-12 px-6 pb-6 sm:pt-12 sm:px-8 sm:pb-8 text-start z-10 text-[#333333]">
              
              <button 
                onClick={() => {
                  setReservationOpen(false);
                  setReservationSuccess(false);
                }}
                className="absolute top-4 end-4 p-2 rounded-md bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#333333]/70 hover:text-[#333333] transition-colors cursor-pointer"
                aria-label={t('common.close')}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 mb-3">
                <Calendar className="w-5 h-5 text-[#A52A2A]" />
                <h3 className="text-xl font-bold font-sans text-[#333333]">{t('booking.title')}</h3>
              </div>
              <p className="text-xs text-[#333333]/60 mb-6 leading-relaxed">{t('booking.lead')}</p>

              {reservationSuccess ? (
                <div className="py-8 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 bg-[#FFFFFF] border border-[#E5E5E5] text-[#A52A2A] rounded-md flex items-center justify-center">
                    <Check className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-[#333333]">{t('booking.successTitle')}</h4>
                    <p className="text-sm text-[#A52A2A] mt-2">{t('booking.successBody')}</p>
                    <p className="text-xs text-[#333333]/50 mt-2.5 leading-relaxed">{t('booking.successNote')}</p>
                  </div>
                  <button 
                    onClick={() => {
                      setReservationOpen(false);
                      setReservationSuccess(false);
                    }}
                    className="mt-4 px-6 py-2.5 bg-[#333333] hover:bg-[#A52A2A] text-white font-bold text-xs rounded-md transition-colors cursor-pointer"
                  >
                    {t('booking.successClose')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReservationSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="res-name" className="block text-xs text-[#333333]/70 mb-1">{t('booking.name')}</label>
                    <input 
                      id="res-name"
                      type="text" 
                      required
                      value={resName}
                      onChange={(e) => setResName(e.target.value)}
                      placeholder={t('booking.namePlaceholder')}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-phone" className="block text-xs text-[#333333]/70 mb-1">{t('booking.phone')}</label>
                    <input 
                      id="res-phone"
                      type="tel" 
                      required
                      value={resPhone}
                      onChange={(e) => setResPhone(e.target.value)}
                      placeholder={t('booking.phonePlaceholder')}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="res-guests" className="block text-xs text-[#333333]/70 mb-1">{t('booking.guests')}</label>
                      <select 
                        id="res-guests"
                        value={resGuests}
                        onChange={(e) => setResGuests(e.target.value)}
                        className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                      >
                        <option value="1">{t('booking.guests1')}</option>
                        <option value="2">{t('booking.guests2')}</option>
                        <option value="3">{t('booking.guests3')}</option>
                        <option value="4">{t('booking.guests4')}</option>
                        <option value="5">{t('booking.guests5')}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="res-time" className="block text-xs text-[#333333]/70 mb-1">{t('booking.time')}</label>
                      <select
                        id="res-time"
                        required
                        value={resTime}
                        onChange={(e) => setResTime(e.target.value)}
                        className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                      >
                        {timeOptions.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="res-date" className="block text-xs text-[#333333]/70 mb-1">{t('booking.date')}</label>
                    <input 
                      id="res-date"
                      type="date" 
                      required
                      min={today}
                      value={resDate}
                      onChange={(e) => setResDate(e.target.value)}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-notes" className="block text-xs text-[#333333]/70 mb-1">{t('booking.notes')}</label>
                    <input
                      id="res-notes"
                      type="text"
                      value={resNotes}
                      onChange={(e) => setResNotes(e.target.value)}
                      placeholder={t('booking.notesPlaceholder')}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-start transition-colors"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3.5 bg-[#333333] hover:bg-[#A52A2A] text-white font-extrabold rounded-md text-center shadow-lg transition-all cursor-pointer"
                  >
                    {t('booking.submit')}
                  </button>
                </form>
              )}

            </div>
          </div>
        )}
      </>

      {/* SHOPPING CART DRAWER */}
      <>
        {cartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            
            {/* Backdrop */}
            <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" />

            <div className="absolute inset-y-0 start-0 max-w-full flex pe-10">
              <div className="w-screen max-w-md bg-white border-e border-[#E5E5E5] flex flex-col justify-between text-[#333333]">
                
                {/* Cart Header */}
                <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-[#A52A2A]" />
                    <h3 className="text-lg font-bold font-sans text-[#333333]">{t('cart.title')}</h3>
                  </div>
                  <button 
                    onClick={() => setCartOpen(false)}
                    className="p-1.5 rounded-md bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#333333] transition-colors cursor-pointer"
                    aria-label={t('cart.close')}
                  >
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                </div>

                {/* Cart Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                      <div className="w-20 h-20 bg-[#FFFFFF] border border-[#E5E5E5] text-[#A52A2A] rounded-md flex items-center justify-center">
                        <ShoppingBag className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-base text-[#333333]">{t('cart.emptyTitle')}</h4>
                        <p className="text-xs text-[#333333]/50 max-w-xs leading-relaxed">
                          {t('cart.emptyBody')}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {cart.map((line) => {
                        const names = displayNames(line.menuItem.name, locale);
                        return (
                        <div 
                          key={line.key} 
                          className="p-4 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-between gap-4 text-start"
                        >
                          <div className="w-12 h-12 rounded-md overflow-hidden relative shrink-0 border border-[#E5E5E5]">
                            <Image 
                              src={line.menuItem.image} 
                              alt={names.primary}
                              fill
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm text-[#333333] truncate">{names.primary}</h4>
                            <p className="bidi-follow text-[10px] text-[#333333]/50 truncate mt-0.5 uppercase font-mono">{names.secondary}</p>
                          </div>

                          <div className="shrink-0 text-end">
                            <span className="num text-[#A52A2A] font-bold font-mono block text-sm">
                              {formatPrice(line.menuItem.price * line.quantity, locale)}
                            </span>
                            
                            {/* Quantity Editor */}
                            <div className="flex items-center gap-2.5 mt-2.5 bg-white rounded-md px-2 py-1 border border-[#E5E5E5]">
                              <button 
                                onClick={() => updateQuantity(line.key, 1)}
                                aria-label={t('cart.increase')}
                                className="text-[#333333]/80 hover:text-[#A52A2A]"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-mono font-bold text-[#333333] min-w-[14px] text-center">
                                {line.quantity}
                              </span>
                              <button 
                                onClick={() => updateQuantity(line.key, -1)}
                                aria-label={t('cart.decrease')}
                                className="text-[#333333]/80 hover:text-red-600"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                        </div>
                        );
                      })}

                      {/* Clear Button */}
                      <button 
                        onClick={clearCart}
                        className="w-full py-2 bg-red-50 hover:bg-red-100/70 border border-red-200 text-red-600 rounded-md text-xs flex items-center justify-center gap-1.5 transition-all mt-6"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t('cart.clear')}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Cart Footer */}
                {cart.length > 0 && (
                  <div className="p-6 border-t border-[#E5E5E5] bg-[#FFFFFF]">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-[#333333]">{t('cart.total')}</span>
                      <span className="num text-xl font-bold font-mono text-[#A52A2A]">{formatPrice(totalCartPrice, locale)}</span>
                    </div>

                    <button 
                      onClick={handleCheckout}
                      className="w-full py-4 bg-[#333333] hover:bg-[#A52A2A] text-white font-extrabold rounded-md flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                    >
                      <span>{t('cart.checkout')}</span>
                      <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                    <p className="text-[10px] text-center text-[#333333]/55 mt-3 leading-relaxed">
                      {t('cart.checkoutNote')}
                    </p>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}
      </>

      <WhatsAppButton />

    </div>
  );
}
