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
import { isOpenNow, shiftedNow, KL_TIME_ZONE } from '@/lib/hours';
import type { Locale } from '@/i18n/routing';
import { 
  Menu as MenuIcon, 
  X, 
  ShoppingBag, 
  Plus, 
  Minus, 
  ChevronLeft, 
  Trash2,
  Clock,
  Phone,
  MapPin,
  ChevronRight,
  ShieldCheck,
  Award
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
  } = useApp();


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

  // Header should be transparent over the hero section (which is now light theme)
  const isTransparentHeader = pathname === '/' && !scrolled;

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
              ? 'bg-gradient-to-b from-white/30 to-transparent py-6'
              : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-[1800px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-10 2xl:px-24 flex items-center justify-between gap-2">

          {/* Logo & Name with Premium Aesthetic.
              `min-w-0` + `truncate` keep the wordmark from ever pushing the
              cart / menu buttons past the viewport edge on narrow phones —
              the name ellipsises instead of the navigation going off-screen. */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 group focus:outline-none z-50">
            <div className="shrink-0 group-hover:scale-105 transition-transform">
              <Image
                src="/images/berkat-logo.png"
                alt="Berkat Madinah Restaurant"
                width={140}
                height={140}
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
                priority
              />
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
                    ? (isTransparentHeader ? 'text-[#1C1C1C] border-b-2 border-[#1C1C1C] pb-1' : 'text-[#A52A2A] border-b-2 border-[#A52A2A] pb-1')
                    : (isTransparentHeader ? 'text-[#1C1C1C]/80 hover:text-[#1C1C1C]' : 'text-[#333333]/80 hover:text-[#A52A2A]')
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
              <div className={`hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-mono border ${isTransparentHeader ? 'bg-white/50 border-[#E8E4DE] text-[#1C1C1C] backdrop-blur-[12px]' : 'bg-[#E5E5E5] border-[#E5E5E5] text-[#333333]/90'}`}>
                <span className="relative flex w-2 h-2 shrink-0">
                  {openNow && (
                    <span className="absolute inset-0 rounded-md bg-[#3A9C52] animate-ping" />
                  )}
                  <span className={`relative w-2 h-2 rounded-md ${openNow ? 'bg-[#3A9C52]' : 'bg-[#A52A2A]'}`} />
                </span>
                <span>{t('common.klClock', { time: klTime })}</span>
                <span className={`w-px h-3.5 shrink-0 ${isTransparentHeader ? 'bg-[#1C1C1C]/20' : 'bg-[#333333]/20'}`} />
                <span className={`font-sans font-bold text-xs ${openNow ? 'text-[#3A9C52]' : 'text-[#A52A2A]'}`}>
                  {t(openNow ? 'common.openNow' : 'common.closedNow')}
                </span>
              </div>
            )}

            {/* Language Switcher — hidden on phones, where the 72px pill would
                push the hamburger off-screen. The drawer carries its own copy,
                so nothing is lost below `sm`. */}
            <div className="hidden sm:block">
              <LanguageSwitcher dark={false} />
            </div>

            {/* Shopping Cart Button */}
            <button 
              id="btn-cart-toggle"
              onClick={() => setCartOpen(true)}
              className={`relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md transition-all duration-300 group cursor-pointer border ${isTransparentHeader ? 'bg-white/50 border-[#E8E4DE] text-[#1C1C1C] hover:bg-white/70 backdrop-blur-[12px]' : 'bg-[#E5E5E5] hover:bg-[#E5E5E5]/70 border-[#E5E5E5] text-[#333333]'}`}
              aria-label={t('cart.ariaLabel')}
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 w-5 h-5 bg-[#A52A2A] text-white font-extrabold text-xs rounded-md flex items-center justify-center shadow-lg shadow-[#A52A2A]/35">
                  {totalCartCount}
                </span>
              )}
            </button>


            {/* Mobile Menu Icon */}
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md cursor-pointer border transition-all duration-300 active:scale-90 ${
                mobileMenuOpen
                  ? 'bg-[#A52A2A] border-[#A52A2A] text-white shadow-md shadow-[#A52A2A]/25'
                  : isTransparentHeader
                    ? 'bg-white/50 border-[#E8E4DE] text-[#1C1C1C] backdrop-blur-[12px] hover:bg-white/70'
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
                <Image
                  src="/images/berkat-logo.png"
                  alt="Berkat Madinah Restaurant"
                  width={56}
                  height={56}
                  className="w-12 h-12 object-contain"
                />
              </div>
              <p className="text-xs text-[#FFFFFF]/70 max-w-sm leading-relaxed">
                {t('footer.tagline')}
              </p>
              
              {/* Social Media & GrabFood Links */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-6">
                <a 
                  href="https://www.facebook.com/BerkatMadinahRestaurant/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-[#A52A2A] text-white/70 hover:text-white flex items-center justify-center border border-white/10 hover:border-[#A52A2A] transition-all duration-300"
                  title="Facebook"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.instagram.com/berkatmadinarestaurant/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-[#A52A2A] text-white/70 hover:text-white flex items-center justify-center border border-white/10 hover:border-[#A52A2A] transition-all duration-300"
                  title="Instagram"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.youtube.com/@Berkat_Madinah_Restaurant/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-[#A52A2A] text-white/70 hover:text-white flex items-center justify-center border border-white/10 hover:border-[#A52A2A] transition-all duration-300"
                  title="YouTube"
                  aria-label="YouTube"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.87.508 9.388.508 9.388.508s7.518 0 9.388-.508a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.snapchat.com/add/berkamadinarest" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-[#A52A2A] text-white/70 hover:text-white flex items-center justify-center border border-white/10 hover:border-[#A52A2A] transition-all duration-300"
                  title="Snapchat"
                  aria-label="Snapchat"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.tiktok.com/@berkatmadinahrestaurant" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-[#A52A2A] text-white/70 hover:text-white flex items-center justify-center border border-white/10 hover:border-[#A52A2A] transition-all duration-300"
                  title="TikTok"
                  aria-label="TikTok"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                  </svg>
                </a>
                <a 
                  href="https://food.grab.com/my/en/restaurant/berkat-madinah-restaurant-ampang-jaya-delivery/1-C4EBVX3UMFD1RN?" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-3 h-9 rounded-md bg-white/5 hover:bg-[#00B14F] text-white/70 hover:text-white flex items-center gap-1.5 border border-white/10 hover:border-[#00B14F] transition-all duration-300 font-sans font-bold text-xs"
                  title="GrabFood"
                  aria-label="GrabFood"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.129 10.863a2.927 2.927 0 00-2.079-.872c-.57 0-1.141.212-1.455.421-.651.434-1.186.904-2.149 2.148v.894c.817-1.064 1.59-1.903 2.177-2.364.386-.31.933-.501 1.427-.501 1.275 0 2.352 1.077 2.352 2.352v.538c0 .63-.247 1.223-.698 1.668a2.341 2.341 0 01-1.654.685c-1.048 0-1.97-.719-2.22-1.701l-.422.51c.307 1.03 1.417 1.789 2.642 1.789.778 0 1.516-.31 2.079-.872.562-.562.871-1.3.871-2.079v-.538c0-.778-.31-1.517-.871-2.078m-12.8-.274c.406 0 .757.087 1.074.266.149-.186.299-.337.411-.449-.335-.256-.903-.415-1.485-.415-.83 0-1.584.3-2.122.843-.534.54-.83 1.287-.83 2.107v3.489h.598V12.94c0-1.385.968-2.352 2.354-2.352m5.678 5.84v-3.488c0-1.072-.84-1.913-1.913-1.913-.5 0-.976.203-1.343.57a1.895 1.895 0 00-.57 1.343v.538c0 1.037.877 1.913 1.913 1.913.285 0 .671-.07.908-.264v-.631c-.232.187-.57.298-.908.298a1.302 1.302 0 01-1.315-1.316v-.538a1.3 1.3 0 011.315-1.314 1.3 1.3 0 011.316 1.314v3.489zM0 12.596v.193c0 1.036.393 2.003 1.107 2.722a3.759 3.759 0 002.689 1.112c.82 0 1.548-.186 2.162-.551.506-.302.73-.607.75-.635V12.22H3.65v.597H6.11v2.434l-.002.002c-.288.288-.972.77-2.312.77a3.165 3.165 0 01-2.279-.938 3.247 3.247 0 01-.92-2.297v-.193c0-.83.375-1.656 1.026-2.269a3.558 3.558 0 012.442-.967c.847 0 1.438.129 1.913.416v-.67c-.494-.21-1.085-.305-1.913-.305C1.862 8.8 0 10.538 0 12.595m10.329-.968c.226 0 .419.037.571.112.075-.186.151-.339.262-.525-.162-.116-.549-.186-.833-.186-1.09 0-1.913.823-1.913 1.913v3.489h.598V12.94c0-.774.54-1.314 1.315-1.314m-4.351-.702v-.707c-.541-.29-1.131-.419-1.913-.419-.799 0-1.555.293-2.132.824-.577.532-.895 1.233-.895 1.972v.193c0 1.542 1.237 2.796 2.758 2.796 1.237 0 1.745-.405 1.874-.533v-1.794H3.65v.598h1.46v.899l-.005.001c-.187.075-.578.231-1.31.231-.58 0-1.122-.225-1.528-.636a2.203 2.203 0 01-.632-1.562v-.193c0-1.192 1.113-2.198 2.43-2.198.91 0 1.45.147 1.913.528m14.105 1.126c.27-.27.623-.424.967-.424.737 0 1.315.577 1.315 1.314v.538c0 .738-.578 1.316-1.315 1.316-.357 0-.702-.196-.972-.55a2.151 2.151 0 01-.418-1.12l-.484.591c.095.452.33.885.665 1.19.344.313.774.486 1.209.486a1.915 1.915 0 001.913-1.913v-.538c0-.499-.202-.977-.57-1.343a1.896 1.896 0 00-1.343-.57c-.316 0-.818.114-1.417.652l-.002.002c-.16.16-.536.536-.765.804-.384.42-.943 1.054-1.42 1.688v.933c.529-.68.833-1.06 1.33-1.634.445-.519.996-1.15 1.307-1.422m-8.939 1.428c0 .779.31 1.517.872 2.08a2.93 2.93 0 002.078.87c.33 0 .669-.07.908-.188v-.597c-.28.117-.618.188-.908.188-1.274 0-2.352-1.077-2.352-2.353v-.538c0-1.275 1.078-2.352 2.352-2.352a2.34 2.34 0 012.353 2.353v3.488h.598v-3.604a2.979 2.979 0 00-.915-2.006 2.92 2.92 0 00-2.036-.83c-.778 0-1.516.31-2.078.873a2.926 2.926 0 00-.872 2.078zm6.918-2.313c.183-.22.372-.443.596-.631V7.378h-.596zm1.037-.876V7.378h.597V9.88a3.601 3.601 0 00-.597.41"/>
                  </svg>
                  <span>GrabFood</span>
                </a>
              </div>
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
              </div>
          </div>
        </div>
      </footer>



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
