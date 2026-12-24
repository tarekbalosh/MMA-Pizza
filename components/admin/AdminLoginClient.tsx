'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Lock, Flame, AlertTriangle, Globe } from 'lucide-react';
import { ADMIN_TEXT, type AdminLang } from './adminI18n';

export default function AdminLoginClient({ authConfigured }: { authConfigured: boolean }) {
  const router = useRouter();
  const [lang, setLang] = useState<AdminLang>('ar');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const t = ADMIN_TEXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429 && data.retryAfterSec) {
          const mins = Math.ceil(data.retryAfterSec / 60);
          setError(
            lang === 'ar'
              ? `تم تجاوز عدد المحاولات. حاول مجدداً بعد ${mins} دقيقة.`
              : `Too many failed attempts. Try again in ${mins} min.`
          );
        } else {
          setError(
            data.error ||
              (lang === 'ar' ? 'بيانات الدخول غير صحيحة.' : 'Invalid credentials.')
          );
        }
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch {
      setError(lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Network error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#1B1918] text-[#FFF6E9] flex flex-col items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Fiery ambient glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(215,38,30,0.22) 0%, rgba(255,106,19,0.1) 40%, transparent 70%)'
        }}
      />

      {/* Language toggle */}
      <div className="absolute top-4 end-4 z-20">
        <button
          type="button"
          onClick={() => setLang(prev => (prev === 'ar' ? 'en' : 'ar'))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#272220] border border-[#FFF6E9]/15 hover:border-[#FF6A13]/50 text-xs font-bold cursor-pointer transition-colors"
        >
          <Globe className="w-4 h-4 text-[#FF6A13]" />
          <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>
      </div>

      <div className="w-full max-w-md bg-[#272220] border border-[#FFF6E9]/12 rounded-3xl p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.7)] relative z-10 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#FF6A13]/40 bg-[#1B1918] shadow-lg">
            <Image
              src="/images/mma-pizza-logo.webp"
              alt="MMA Pizza"
              width={80}
              height={80}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6A13] uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5" />
              {t.brandSubtitle}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">{t.loginTitle}</h1>
            <p className="text-xs sm:text-sm text-[#CFC3B8] mt-1">{t.loginSubtitle}</p>
          </div>
        </div>

        {!authConfigured && (
          <div className="p-4 rounded-2xl bg-[#D7261E]/15 border border-[#D7261E]/40 text-xs sm:text-sm text-[#FFF6E9] flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#FF6A13] shrink-0 mt-0.5" />
            <span>{t.authNotConfigured}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#CFC3B8]">{t.password}</label>
            <div className="relative">
              <input
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                dir="ltr"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-4 py-3 ps-10 text-sm text-[#FFF6E9] focus:border-[#FF6A13] focus:outline-none"
              />
              <Lock className="w-4 h-4 text-[#CFC3B8] absolute top-1/2 start-3.5 -translate-y-1/2" />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#D7261E]/20 border border-[#D7261E]/50 text-xs font-bold text-[#FFF6E9]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !authConfigured}
            className="w-full min-h-[48px] btn-fire rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t.signingIn : t.signIn}
          </button>
        </form>
      </div>
    </div>
  );
}
