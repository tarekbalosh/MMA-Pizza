'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [klTime, setKlTime] = useState('');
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

  // Today's date for `min` on date input to prevent past dates
  const today = new Date().toISOString().split('T')[0];

  // Update KL Time & Scroll Event
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);

    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true }).replace('ص', 'م');
      setKlTime(timeStr);
    };

    updateTime();
    const interval = setInterval(updateTime, 30000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(interval);
    };
  }, []);

  // Send WhatsApp order
  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    let message = `🍽️ *طلب جديد من مطعم بركات المدينة (Berkat Madinah)* 🍽️\n\n`;
    message += `أود طلب الوجبات التالية:\n`;
    
    cart.forEach((item, index) => {
      message += `${index + 1}. *${item.menuItem.name}* (العدد: ${item.quantity}) - السعر: ${ (item.menuItem.price * item.quantity).toFixed(2) } RM\n`;
    });
    
    message += `\n💵 *المجموع الإجمالي:* ${totalCartPrice.toFixed(2)} RM\n`;
    message += `📍 *موقع التوصيل:* يرجى تحديد موقع التوصيل (أمبانج جايا / سيلانجور)\n`;
    message += `📱 تم الطلب من خلال الموقع الإلكتروني الفاخر للمطعم.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/601169397149?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  // Submit table reservation (send via WhatsApp)
  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName || !resPhone || !resDate) return;

    // Build WhatsApp message with reservation details
    let message = `🍽️ طلب حجز طاولة - Berkat Madinah\n\n`;
    message += `الاسم: ${resName}\n`;
    message += `الهاتف (WhatsApp): ${resPhone}\n`;
    message += `عدد الأفراد: ${resGuests}\n`;
    message += `التاريخ: ${resDate}\n`;
    message += `الوقت: ${resTime}\n`;
    if (resNotes) message += `ملاحظات: ${resNotes}\n`;
    message += `\n(تم إرسال الطلب من خلال موقع Berkat Madinah. الرجاء تأكيد الحجز.)`;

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
    { href: '/', label: 'الرئيسية' },
    { href: '/menu', label: 'قائمة الطعام' },
    { href: '/about', label: 'قصتنا وتراثنا' },
    { href: '/contact', label: 'تواصل معنا' }
  ];

  // Header should be dark only when on the home page (dark hero) and not scrolled
  const isDarkHeader = pathname === '/' && !scrolled;

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#333333] selection:bg-[#A52A2A] selection:text-white font-sans overflow-x-hidden">
      
      {/* Absolute Decorative Mesh Gradients using premium warm brand colors */}
      <div className="absolute top-0 right-1/4 w-[700px] h-[700px] bg-gradient-to-br from-[#A52A2A]/10 to-transparent rounded-md blur-[150px] pointer-events-none z-0" />
      <div className="absolute bottom-1/3 left-10 w-[600px] h-[600px] bg-gradient-to-tr from-[#3F5A36]/8 to-transparent rounded-md blur-[130px] pointer-events-none z-0" />

      {/* 3D Ambient WebGL Background overlay */}
      <AmbientBackground />

      {/* HEADER SECTION */}
      <header 
        id="app-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E5E5] py-3.5 shadow-md' 
            : pathname === '/'
              ? 'bg-gradient-to-b from-black/85 to-transparent py-6'
              : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo & Name with Premium Aesthetic */}
          <Link href="/" className="flex items-center gap-3 group focus:outline-none z-50">
            <div className={`w-11 h-11 rounded-md flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${isDarkHeader ? 'bg-white/10 border border-white/20 text-white backdrop-blur-sm' : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#3F5A36]'}`}>
              <Leaf className="w-6 h-6" />
            </div>
            <div className="flex flex-col text-left">
              <span className={`text-lg sm:text-2xl font-black tracking-tight font-sans transition-colors uppercase whitespace-nowrap ${isDarkHeader ? 'text-white group-hover:text-white/80' : 'text-[#A52A2A] group-hover:text-[#333333]'}`}>
                Berkat Madinah
              </span>
              <span className={`text-[10px] font-sans font-bold tracking-widest uppercase ${isDarkHeader ? 'text-white/80' : 'text-[#3F5A36]'}`}>
                Restaurant
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-base font-semibold tracking-wide">
            <Link 
              href="/" 
              className={`transition-all duration-200 ${
                isActive('/') 
                  ? (isDarkHeader ? 'text-white border-b-2 border-white pb-1' : 'text-[#A52A2A] border-b-2 border-[#A52A2A] pb-1')
                  : (isDarkHeader ? 'text-white/80 hover:text-[#A52A2A]' : 'text-[#333333]/80 hover:text-[#A52A2A]')
              }`}
            >
              الرئيسية
            </Link>
            <Link 
              href="/menu" 
              className={`transition-all duration-200 ${
                isActive('/menu') 
                  ? (isDarkHeader ? 'text-white border-b-2 border-white pb-1' : 'text-[#A52A2A] border-b-2 border-[#A52A2A] pb-1')
                  : (isDarkHeader ? 'text-white/80 hover:text-[#A52A2A]' : 'text-[#333333]/80 hover:text-[#A52A2A]')
              }`}
            >
              قائمة الطعام
            </Link>
            <Link 
              href="/about" 
              className={`transition-all duration-200 ${
                isActive('/about') 
                  ? (isDarkHeader ? 'text-white border-b-2 border-white pb-1' : 'text-[#A52A2A] border-b-2 border-[#A52A2A] pb-1')
                  : (isDarkHeader ? 'text-white/80 hover:text-[#A52A2A]' : 'text-[#333333]/80 hover:text-[#A52A2A]')
              }`}
            >
              قصتنا وتراثنا
            </Link>
            <Link 
              href="/contact" 
              className={`transition-all duration-200 ${
                isActive('/contact') 
                  ? (isDarkHeader ? 'text-white border-b-2 border-white pb-1' : 'text-[#A52A2A] border-b-2 border-[#A52A2A] pb-1')
                  : (isDarkHeader ? 'text-white/80 hover:text-[#A52A2A]' : 'text-[#333333]/80 hover:text-[#A52A2A]')
              }`}
            >
              تواصل معنا
            </Link>
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            
            {/* Kuala Lumpur Live Clock Indicator */}
            {klTime && (
              <div className={`hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-md text-sm font-mono border ${isDarkHeader ? 'bg-white/10 border-white/20 text-white backdrop-blur-sm' : 'bg-[#E5E5E5] border-[#E5E5E5] text-[#333333]/90'}`}>
                <span className="w-2 h-2 rounded-md bg-[#A52A2A] animate-ping" />
                <span>كوالالمبور: {klTime}</span>
              </div>
            )}

            {/* Shopping Cart Button */}
            <button 
              id="btn-cart-toggle"
              onClick={() => setCartOpen(true)}
              className={`relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md transition-all duration-300 group cursor-pointer border ${isDarkHeader ? 'bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm' : 'bg-[#E5E5E5] hover:bg-[#E5E5E5]/70 border-[#E5E5E5] text-[#333333]'}`}
              aria-label="سلة المشتريات"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#A52A2A] text-white font-extrabold text-xs rounded-md flex items-center justify-center shadow-lg shadow-[#A52A2A]/35">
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
              احجز طاولتك
            </button>

            {/* Mobile Menu Icon */}
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md cursor-pointer border transition-all duration-300 active:scale-90 ${
                mobileMenuOpen
                  ? 'bg-[#A52A2A] border-[#A52A2A] text-white shadow-md shadow-[#A52A2A]/25'
                  : isDarkHeader
                    ? 'bg-white/10 border-white/20 text-white backdrop-blur-sm hover:bg-white/20'
                    : 'bg-[#E5E5E5] border-[#E5E5E5] text-[#333333] hover:bg-[#E5E5E5]/70'
              }`}
              aria-label="القائمة"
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
          className={`fixed inset-0 z-30 bg-[#2A180E]/45 backdrop-blur-[2px] md:hidden mobile-drawer-backdrop ${
            mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
          }`}
        />

        <div
          id="mobile-nav-drawer"
          dir="rtl"
          className={`fixed inset-x-0 z-40 md:hidden mobile-drawer ${
            mobileMenuOpen ? 'mobile-drawer-open' : 'mobile-drawer-closed'
          } ${scrolled ? 'top-[72px]' : 'top-[92px]'}`}
        >
          <div className="mx-3 rounded-b-2xl bg-white/95 backdrop-blur-xl border border-t-0 border-[#E5E5E5] shadow-[0_24px_50px_-18px_rgba(42,24,14,0.45)] overflow-hidden">

            {/* Thin brand gradient rule across the top edge */}
            <div className="h-[3px] bg-gradient-to-l from-[#3F5A36] via-[#A52A2A] to-[#3F5A36]" />

            <nav className="flex flex-col px-5 pt-2 pb-5 text-base font-semibold text-right">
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
                    className={`w-4 h-4 shrink-0 transition-all duration-300 ${
                      isActive(link.href)
                        ? 'opacity-100 text-[#A52A2A]'
                        : 'opacity-0 translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'
                    }`}
                  />
                  <span className="drawer-underline absolute bottom-[-1px] right-0 left-0 h-[2px] bg-[#A52A2A]" />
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
                  احجز طاولتك الآن
                </button>

                {klTime && (
                  <div
                    style={{ '--stagger': `${90 + (mobileLinks.length + 1) * 55}ms` } as React.CSSProperties}
                    className="mobile-drawer-item flex items-center justify-center gap-2 py-1 text-sm text-[#333333]/70"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#A52A2A] animate-pulse" />
                    <span>كوالالمبور: {klTime}</span>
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
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center sm:text-right">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-10">
            
            {/* Slogan & Branding */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 bg-[#FFFFFF] rounded-md flex items-center justify-center text-[#3F5A36]">
                  <Leaf className="w-5 h-5" />
                </div>
                <span className="text-2xl font-black text-white font-sans uppercase">Berkat <span className="text-[#A52A2A]">Madinah</span></span>
              </div>
              <p className="text-xs text-[#FFFFFF]/70 max-w-sm leading-relaxed">
                مطعم عربي أصيل ووجبات غربية شهية في ماليزيا. نجمع بين نكهات المطبخ العربي العريق وألذ الأطباق الغربية لنقدّم تجربة طعام متكاملة لعملائنا في أمبانج جايا وكوالالمبور.
              </p>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap gap-x-5 gap-y-1 justify-center text-xs text-[#FFFFFF]/80 font-semibold">
              <Link href="/" className="py-2 px-1 hover:text-[#A52A2A] transition-colors">الرئيسية</Link>
              <Link href="/menu" className="py-2 px-1 hover:text-[#A52A2A] transition-colors">قائمة الطعام</Link>
              <Link href="/about" className="py-2 px-1 hover:text-[#A52A2A] transition-colors">قصتنا وتراثنا</Link>
              <Link href="/contact" className="py-2 px-1 hover:text-[#A52A2A] transition-colors">تواصل معنا</Link>
            </div>

          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-[#A52A2A]/30 to-transparent my-10" />

          {/* Bottom Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[#FFFFFF]/40 gap-4">
            <span>© {new Date().getFullYear()} Berkat Madinah Restaurant. All rights reserved.</span>
            <div className="flex items-center gap-3">
              <span dir="rtl" className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#A52A2A]" /> مكونات حلال 100%</span>
              <span className="w-1.5 h-1.5 rounded-md bg-[#A52A2A]" />
              <span className="text-[#A52A2A]">تطوير ملكي فاخر</span>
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
            <div dir="rtl" className="relative my-auto w-full max-w-md bg-white border border-[#E5E5E5] rounded-md overflow-hidden shadow-2xl pt-12 px-6 pb-6 sm:pt-12 sm:px-8 sm:pb-8 text-right z-10 text-[#333333]">
              
              <button 
                onClick={() => {
                  setReservationOpen(false);
                  setReservationSuccess(false);
                }}
                className="absolute top-4 right-4 p-2 rounded-md bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#333333]/70 hover:text-[#333333] transition-colors cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 mb-3">
                <Calendar className="w-5 h-5 text-[#A52A2A]" />
                <h3 className="text-xl font-bold font-sans text-[#333333]">حجز طاولة فاخرة</h3>
              </div>
              <p className="text-xs text-[#333333]/60 mb-6 leading-relaxed">احجز مكانك مسبقاً للاستمتاع بأرقى الجلسات العربية والخدمات الملكية المميزة مع عائلتك أو أصدقائك في أمبانج جايا.</p>

              {reservationSuccess ? (
                <div className="py-8 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 bg-[#FFFFFF] border border-[#E5E5E5] text-[#A52A2A] rounded-md flex items-center justify-center">
                    <Check className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-[#333333]">تم إرسال طلب الحجز</h4>
                    <p className="text-sm text-[#A52A2A] mt-2">لقد أرسلنا طلبك عبر واتساب إلى المطعم.</p>
                    <p className="text-xs text-[#333333]/50 mt-2.5 leading-relaxed">استلمنا طلبك، سنعاود التواصل معك خلال 15 دقيقة لتأكيد الحجز. نحتفظ بالطاولة لمدة 15 دقيقة من موعد الحجز.</p>
                  </div>
                  <button 
                    onClick={() => {
                      setReservationOpen(false);
                      setReservationSuccess(false);
                    }}
                    className="mt-4 px-6 py-2.5 bg-[#333333] hover:bg-[#A52A2A] text-white font-bold text-xs rounded-md transition-colors cursor-pointer"
                  >
                    إغلاق النافذة
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReservationSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="res-name" className="block text-xs text-[#333333]/70 mb-1">الاسم الكامل</label>
                    <input 
                      id="res-name"
                      type="text" 
                      required
                      value={resName}
                      onChange={(e) => setResName(e.target.value)}
                      placeholder="مثال: فيصل العتيبي"
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-phone" className="block text-xs text-[#333333]/70 mb-1">رقم التواصل والواتساب</label>
                    <input 
                      id="res-phone"
                      type="tel" 
                      required
                      value={resPhone}
                      onChange={(e) => setResPhone(e.target.value)}
                      placeholder="مثال: ‎+60123456789"
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="res-guests" className="block text-xs text-[#333333]/70 mb-1">عدد الأفراد</label>
                      <select 
                        id="res-guests"
                        value={resGuests}
                        onChange={(e) => setResGuests(e.target.value)}
                        className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                      >
                        <option value="1">شخص واحد</option>
                        <option value="2">شخصين</option>
                        <option value="3">3 أشخاص</option>
                        <option value="4">4 أشخاص</option>
                        <option value="5">عائلة (5+ أشخاص)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="res-time" className="block text-xs text-[#333333]/70 mb-1">توقيت الحجز</label>
                      <select
                        id="res-time"
                        required
                        value={resTime}
                        onChange={(e) => setResTime(e.target.value)}
                        className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                      >
                        {timeOptions.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="res-date" className="block text-xs text-[#333333]/70 mb-1">تاريخ الحجز</label>
                    <input 
                      id="res-date"
                      type="date" 
                      required
                      min={today}
                      value={resDate}
                      onChange={(e) => setResDate(e.target.value)}
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-notes" className="block text-xs text-[#333333]/70 mb-1">ملاحظات (مناسبة خاصة، كرسي أطفال، حساسية طعام)</label>
                    <input
                      id="res-notes"
                      type="text"
                      value={resNotes}
                      onChange={(e) => setResNotes(e.target.value)}
                      placeholder="مثال: طاولة بالقرب من النافذة، بدون فستق"
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3.5 bg-[#333333] hover:bg-[#A52A2A] text-white font-extrabold rounded-md text-center shadow-lg transition-all cursor-pointer"
                  >
                    إرسال طلب الحجز عبر واتساب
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

            <div className="absolute inset-y-0 left-0 max-w-full flex pr-10">
              <div className="w-screen max-w-md bg-white border-r border-[#E5E5E5] flex flex-col justify-between text-[#333333]">
                
                {/* Cart Header */}
                <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
                  <button 
                    onClick={() => setCartOpen(false)}
                    className="p-1.5 rounded-md bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#333333] transition-colors cursor-pointer"
                    aria-label="إغلاق السلة"
                  >
                    <ChevronLeft className="w-5 h-5 rotate-180" />
                  </button>
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-[#A52A2A]" />
                    <h3 className="text-lg font-bold font-sans text-[#333333]">سلة طلباتك</h3>
                  </div>
                </div>

                {/* Cart Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                      <div className="w-20 h-20 bg-[#FFFFFF] border border-[#E5E5E5] text-[#A52A2A] rounded-md flex items-center justify-center">
                        <ShoppingBag className="w-10 h-10" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-base text-[#333333]">السلة فارغة حالياً</h4>
                        <p className="text-xs text-[#333333]/50 max-w-xs leading-relaxed">
                          أضف بعض وجبات الشاورما اللذيذة أو أطباق الدجاج المفضلة لديك لتراها هنا.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {cart.map((item) => (
                        <div 
                          key={item.menuItem.id} 
                          className="p-4 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-between gap-4 text-right"
                        >
                          <div className="shrink-0 text-left">
                            <span className="text-[#A52A2A] font-bold font-mono block text-sm">
                              {(item.menuItem.price * item.quantity).toFixed(2)} RM
                            </span>
                            
                            {/* Quantity Editor */}
                            <div className="flex items-center gap-2.5 mt-2.5 bg-white rounded-md px-2 py-1 border border-[#E5E5E5]">
                              <button 
                                onClick={() => updateQuantity(item.menuItem.id, 1)}
                                className="text-[#333333]/80 hover:text-[#A52A2A]"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-mono font-bold text-[#333333] min-w-[14px] text-center">
                                {item.quantity}
                              </span>
                              <button 
                                onClick={() => updateQuantity(item.menuItem.id, -1)}
                                className="text-[#333333]/80 hover:text-red-600"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm text-[#333333] truncate">{item.menuItem.name}</h4>
                            <p className="text-[10px] text-[#333333]/50 truncate mt-0.5 uppercase font-mono">{item.menuItem.englishName}</p>
                          </div>

                          <div className="w-12 h-12 rounded-md overflow-hidden relative shrink-0 border border-[#E5E5E5]">
                            <Image 
                              src={item.menuItem.image} 
                              alt={item.menuItem.name}
                              fill
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        </div>
                      ))}

                      {/* Clear Button */}
                      <button 
                        onClick={clearCart}
                        className="w-full py-2 bg-red-50 hover:bg-red-100/70 border border-red-200 text-red-600 rounded-md text-xs flex items-center justify-center gap-1.5 transition-all mt-6"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>تفريغ محتويات السلة</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Cart Footer */}
                {cart.length > 0 && (
                  <div className="p-6 border-t border-[#E5E5E5] bg-[#FFFFFF]">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xl font-bold font-mono text-[#A52A2A]">{totalCartPrice.toFixed(2)} RM</span>
                      <span className="text-sm font-semibold text-[#333333]">المجموع الإجمالي</span>
                    </div>

                    <button 
                      onClick={handleCheckout}
                      className="w-full py-4 bg-[#333333] hover:bg-[#A52A2A] text-white font-extrabold rounded-md flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                    >
                      <span>تأكيد الطلب عبر الواتساب مباشر</span>
                      <ChevronRight className="w-4 h-4 rotate-180" />
                    </button>
                    <p className="text-[10px] text-center text-[#333333]/55 mt-3 leading-relaxed">
                      سيتم فتح محادثة مباشرة مع قسم الطلبات لتأكيد طلبك وتفاصيل التوصيل.
                    </p>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}
      </>

    </div>
  );
}
