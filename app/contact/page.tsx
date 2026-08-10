'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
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

export default function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) return;

    // Build elegant WhatsApp message and redirect
    const formattedText = `📧 *رسالة تواصل واستفسار من الموقع* 📧\n\n👤 *الاسم الكريم:* ${name}\n📱 *رقم الهاتف:* ${phone}\n💬 *الرسالة:*\n${message}`;
    const encoded = encodeURIComponent(formattedText);
    const whatsappUrl = `https://wa.me/601139999999?text=${encoded}`;
    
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-10 relative z-10 text-[#333333]">
        
        {/* Section Header */}
        <div className="text-right max-w-2xl ml-auto mb-6">
          <div className="inline-flex items-center gap-1.5 text-[#A52A2A] text-xs sm:text-sm font-bold uppercase tracking-wider mb-2">
            <Mail className="w-4 h-4 text-[#A52A2A]" />
            <span>قنوات التواصل الرسمية</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-[#333333] font-sans leading-tight">
            يسعدنا دائماً <span className="text-[#A52A2A]">تواصلكم معنا</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#333333]/70 mt-1 leading-relaxed">
            هل تخطط لإقامة مناسبة خاصة، أو تريد الاستفسار عن خدمة التوصيل، أو لديك رأي تود مشاركته؟ راسلنا مباشرة وسنجيبك في الحال.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Inquiry Form Column (col-span-2) */}
          <div className="lg:col-span-2 bg-white rounded-md p-6 sm:p-8 border border-[#E5E5E5] shadow-xl text-right flex flex-col justify-center">
            <h2 className="text-xl sm:text-2xl font-bold font-sans text-[#333333] mb-2">راسلنا مباشرة عبر الواتساب</h2>
            <p className="text-xs text-[#333333]/50 mb-6">عبئ الحقول التالية لإنشاء رسالتك وتوجيهها مباشرة لقسم خدمة العملاء لدينا.</p>

            {success ? (
              <div className="p-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md text-center flex flex-col items-center justify-center space-y-3 py-12">
                <div className="w-12 h-12 bg-[#A52A2A] text-white rounded-md flex items-center justify-center shadow-lg shadow-[#A52A2A]/20">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-[#333333]">تم تجهيز رسالتك بنجاح!</h4>
                <p className="text-xs text-[#333333]/60 max-w-xs leading-relaxed">
                  تم فتح دردشة الواتساب لتأكيد الإرسال. يرجى الضغط على زر &quot;إرسال&quot; في تطبيق الواتساب المفتوح.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs text-[#333333]/70 mb-1">الاسم الكريم</label>
                    <input 
                      id="contact-name"
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: فيصل العتيبي"
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs text-[#333333]/70 mb-1">رقم الهاتف (مع الرمز الدولي)</label>
                    <input 
                      id="contact-phone"
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="مثال: +60123456789"
                      className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none text-right transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs text-[#333333]/70 mb-1">تفاصيل رسالتك أو استفسارك</label>
                  <textarea 
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اكتب تفاصيل استفسارك أو رغبتك في إقامة مناسبة..."
                    className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-md px-4 py-3 text-sm text-[#333333] focus:border-[#A52A2A] focus:outline-none resize-none text-right transition-colors"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full min-h-[44px] py-3.5 bg-[#333333] hover:bg-[#A52A2A] text-white font-extrabold rounded-md text-center shadow-lg transition-all duration-300 text-sm cursor-pointer flex items-center justify-center gap-2 border border-[#A52A2A]/20"
                >
                  <span>إرسال الرسالة للواتساب</span>
                  <MessageCircle className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Informative Side Cards Column */}
          <div className="space-y-6">
            
            {/* Direct Info Card */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] text-right space-y-4 shadow-xl">
              <h3 className="text-lg font-bold text-[#333333] font-sans">معلومات الاتصال الفوري</h3>
              
              <div className="space-y-4">
                
                <div className="flex items-center gap-3.5 justify-end">
                  <div className="text-right">
                    <span className="text-[10px] text-[#333333]/50 block">رقم الهاتف والحجز المباشر</span>
                    <a href="tel:+601139999999" className="text-sm font-bold font-mono text-[#333333] hover:underline block py-1" dir="ltr">
                      +60 11 3999 9999
                    </a>
                  </div>
                  <div className="w-8 h-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-center text-[#A52A2A]">
                    <Phone className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex items-center gap-3.5 justify-end">
                  <div className="text-right">
                    <span className="text-[10px] text-[#333333]/50 block">ساعات العمل والطلب</span>
                    <p className="text-sm font-bold text-[#333333]">يومياً: 11:00 ص - 2:00 ص</p>
                  </div>
                  <div className="w-8 h-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-center text-[#A52A2A]">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex items-center gap-3.5 justify-end">
                  <div className="text-right">
                    <span className="text-[10px] text-[#333333]/50 block">عنوان المطعم</span>
                    <a
                      href="https://www.google.com/maps/place/Berkat+Madinah+Restaurant+%D8%B4%D8%A7%D9%88%D8%B1%D9%85%D8%A7+%D8%A7%D9%84%D8%A8%D8%B1%D9%83%D8%A9%E2%80%AD/@3.1506931,101.7504137,17z/data=!4m15!1m8!3m7!1s0x31cc373c417ec641:0xac7482cf19997b5b!2zQmVya2F0IE1hZGluYWggUmVzdGF1cmFudCDYtNin2YjYsdmF2Kcg2KfZhNio2LHZg9ip!8m2!3d3.1506931!4d101.7504137!10e9!16s%2Fg%2F11fpjdqgpc!3m5!1s0x31cc373c417ec641:0xac7482cf19997b5b!8m2!3d3.1506931!4d101.7504137!16s%2Fg%2F11fpjdqgpc?entry=ttu&g_ep=EgoyMDI2MDgwNS4xIKXMDSoASAFQAw%3D%3D"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#333333] leading-relaxed hover:text-[#A52A2A] underline"
                    >
                      Berkat Madinah Restaurant، شارع بوكيت بينتانج، كوالالمبور
                    </a>
                  </div>
                  <div className="w-8 h-8 bg-[#FFFFFF] border border-[#E5E5E5] rounded-md flex items-center justify-center text-[#A52A2A]">
                    <MapPin className="w-4 h-4" />
                  </div>
                </div>

              </div>
            </div>

            {/* Google Map Representation Card */}
            <a
              href="https://www.google.com/maps/place/Berkat+Madinah+Restaurant+%D8%B4%D8%A7%D9%88%D8%B1%D9%85%D8%A7+%D8%A7%D9%84%D8%A8%D8%B1%D9%83%D8%A9%E2%80%AD/@3.1506931,101.7504137,17z/data=!4m15!1m8!3m7!1s0x31cc373c417ec641:0xac7482cf19997b5b!2zQmVya2F0IE1hZGluYWggUmVzdGF1cmFudCDYtNin2YjYsdmF2Kcg2KfZhNio2LHZg9ip!8m2!3d3.1506931!4d101.7504137!10e9!16s%2Fg%2F11fpjdqgpc!3m5!1s0x31cc373c417ec641:0xac7482cf19997b5b!8m2!3d3.1506931!4d101.7504137!16s%2Fg%2F11fpjdqgpc?entry=ttu&g_ep=EgoyMDI2MDgwNS4xIKXMDSoASAFQAw%3D%3D"
              target="_blank"
              rel="noreferrer"
              className="bg-[#333333] rounded-md border border-[#A52A2A]/20 overflow-hidden relative flex flex-col justify-end min-h-[220px] p-6 text-right shadow-xl hover:border-[#A52A2A]/60 hover:shadow-2xl hover:shadow-[#A52A2A]/10 transition-all duration-500 text-white"
            >
              <div className="absolute inset-0 z-0">
                <Image 
                  src="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80"
                  alt="Kuala Lumpur Bukit Bintang map representation backdrop"
                  fill
                  quality={60}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center grayscale brightness-[0.25]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#333333] via-[#333333]/70 to-transparent z-10" />
              </div>

              <div className="relative z-20 space-y-2">
                <div className="w-8 h-8 bg-[#A52A2A]/35 border border-[#A52A2A]/50 rounded-md flex items-center justify-center mb-1 text-[#A52A2A]">
                  <Navigation className="w-4 h-4 animate-pulse" />
                </div>
                <h4 className="font-extrabold text-sm text-white">انقر لتشغيل الملاحة</h4>
                <p className="text-xs text-[#FFFFFF]/60 leading-relaxed">
                  افتح موقعنا على خرائط جوجل لسهولة الوصول المباشر بالسيارة أو مشياً.
                </p>
                <div className="inline-flex items-center gap-1.5 text-xs text-[#A52A2A] font-bold mt-2">
                  <span>فتح في خرائط Google</span>
                  <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                </div>
              </div>

            </a>

          </div>

        </div>

      </div>
    </SharedLayout>
  );
}
