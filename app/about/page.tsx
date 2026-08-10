'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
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

export default function About() {
  return (
    <SharedLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 space-y-10 relative z-10 text-[#333333]">
        
        {/* Page Title Header */}
        <div className="text-right max-w-2xl ml-auto mb-6">
          <div className="inline-flex items-center gap-1.5 text-[#A52A2A] text-xs sm:text-sm font-bold uppercase tracking-wider mb-2">
            <Award className="w-4 h-4 text-[#A52A2A]" />
            <span>حكايتنا وتراثنا الأصيل</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-[#333333] font-sans leading-tight">
            قصة مطعم <span className="text-[#A52A2A]">بركات المدينة</span>
          </h1>
          <p className="text-sm sm:text-base text-[#333333]/70 mt-1 leading-relaxed">
            نحن نجسد فخامة المذاق العربي الأصيل في قلب كوالالمبور، بمزيج متقن من البهارات والنكهات التاريخية المتناقلة.
          </p>
        </div>

        {/* Story Bento-like Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Narrative Card */}
          <div className="lg:col-span-2 bg-white rounded-md p-8 border border-[#E5E5E5] space-y-6 text-right shadow-xl">
            <h2 className="text-2xl font-bold font-sans text-[#333333]">كيف بدأت الرحلة؟</h2>
            <p className="text-sm text-[#333333]/80 leading-relaxed">
              تأسس مطعم <strong>بركات المدينة</strong> على أيدي خبراء الطهي الشغوفين، بهدف جلب النكهات الحقيقية والتراث العريق للشرق الأوسط إلى ماليزيا الحبيبة. ركزنا في كل خطوة على الحفاظ على أصالة الوصفات العائلية العتيقة وتوابلها الخاصة.
            </p>
            <p className="text-sm text-[#333333]/80 leading-relaxed">
              من شاورما الصاج المخبوزة طازجاً، والبطاطا المقرمشة الحارة المقلبة بالثوم والكزبرة، إلى مندي لحم الكتف الذي يُطهى ببطء لساعات طويلة في أفران المندي المدخنة؛ نهتم بأدق التفاصيل لنضمن لكم عشاءً ملكياً لا مثيل له.
            </p>
            
            {/* Value Icons Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#E5E5E5]">
              <div className="flex items-start gap-3 justify-end text-right">
                <div>
                  <h3 className="font-extrabold text-sm text-[#333333]">لحوم طازجة يومياً</h3>
                  <p className="text-xs text-[#333333]/60 mt-1">لا نستخدم المجمدات؛ لحومنا ودجاجنا يأتي طازجاً من مزارع معتمدة يومياً.</p>
                </div>
                <div className="w-8 h-8 bg-[#FFFFFF] text-[#A52A2A] border border-[#E5E5E5] rounded-md flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-start gap-3 justify-end text-right">
                <div>
                  <h3 className="font-extrabold text-sm text-[#333333]">خبز ساخن على الحجر</h3>
                  <p className="text-xs text-[#333333]/60 mt-1">نخبز الصاج والبيتزا والمعجنات دقيقة بدقيقة فور استلام طلبكم في أفراننا الحجرية.</p>
                </div>
                <div className="w-8 h-8 bg-[#FFFFFF] text-[#A52A2A] border border-[#E5E5E5] rounded-md flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Side Image / Stats Card */}
          <div className="bg-white rounded-md border border-[#E5E5E5] p-6 flex flex-col justify-between text-right shadow-xl">
            <div className="relative h-48 w-full rounded-md overflow-hidden border border-[#E5E5E5] mb-6">
              <Image 
                src="https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80"
                alt="Cooking Mandi Chicken with high flames"
                fill
                quality={60}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 justify-end text-[#3F5A36]">
                <span className="text-xs font-bold tracking-widest uppercase">ميزات الاستحقاق</span>
                <Compass className="w-4 h-4 text-[#A52A2A]" />
              </div>
              <h3 className="text-lg font-bold text-[#333333]">الالتزام بالمعايير العالمية</h3>
              <p className="text-xs text-[#333333]/70 leading-relaxed">
                حاصلون على شهادة الحلال الكاملة بنسبة 100% من الهيئة الماليزية المعتمدة، مع تطبيق أعلى بروتوكولات التعقيم والجودة الغذائية.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] mt-6 flex items-center justify-between text-xs">
              <span className="font-bold text-[#A52A2A] font-mono">100% Halal Certified</span>
              <ShieldCheck className="w-5 h-5 text-[#3F5A36]" />
            </div>
          </div>

        </div>

        {/* Master Chefs & Credentials section */}
        <section className="space-y-6 pt-6">
          <div className="text-right">
            <h2 className="text-xl sm:text-2xl font-bold font-sans text-[#333333]">طهاة مطعم بركات المدينة</h2>
            <p className="text-xs sm:text-sm text-[#333333]/50 mt-1">نخبة من كبار طهاة الشام واليمن المتخصصين في فنون الطهي الكلاسيكي والحديث.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-right">
            
            {/* Chef Card 1 */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] space-y-4 shadow-xl">
              <div className="h-44 w-full relative rounded-md overflow-hidden border border-[#E5E5E5]">
                <Image 
                  src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80"
                  alt="Levant Chef Specialty Shawarma"
                  fill
                  quality={60}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A52A2A] font-bold block">شيف أول - بلاد الشام</span>
                <h3 className="font-extrabold text-base text-[#333333]">الشيف سليم الوداعي</h3>
                <p className="text-xs text-[#333333]/70 leading-relaxed">مبتكر توابل الشاورما السرية والمعجنات الحجرية؛ خبرة تفوق 15 عاماً في تحضير خبز الصاج والتتبيل الدمشقي الأصيل.</p>
              </div>
            </div>

            {/* Chef Card 2 */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] space-y-4 shadow-xl">
              <div className="h-44 w-full relative rounded-md overflow-hidden border border-[#E5E5E5]">
                <Image 
                  src="https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80"
                  alt="Yemeni Chef Mandi and Lamb Cooking master"
                  fill
                  quality={60}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A52A2A] font-bold block">شيف المندي - حضرموت</span>
                <h3 className="font-extrabold text-base text-[#333333]">الشيف علوي الحضرمي</h3>
                <p className="text-xs text-[#333333]/70 leading-relaxed">خبير أفران المندي واللحم الحنيذ؛ يشرف بدقة متناهية على نسب التدخين ونضوج اللحوم حتى تذوب بالفم.</p>
              </div>
            </div>

            {/* Chef Card 3 */}
            <div className="bg-white rounded-md p-6 border border-[#E5E5E5] space-y-4 shadow-xl">
              <div className="h-44 w-full relative rounded-md overflow-hidden border border-[#E5E5E5]">
                <Image 
                  src="https://images.unsplash.com/photo-1595273670150-db0a3bf3b25e?auto=format&fit=crop&w=600&q=80"
                  alt="Pastry Chef making dough"
                  fill
                  quality={60}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A52A2A] font-bold block">كبير الخبازين والحلواني</span>
                <h3 className="font-extrabold text-base text-[#333333]">الشيف نادر الحلبي</h3>
                <p className="text-xs text-[#333333]/70 leading-relaxed">صاحب العجينة النابولية العضوية الذهبية الخفيفة على المعدة؛ يضمن أعلى معايير الجودة للبيتزا والفطائر الساخنة.</p>
              </div>
            </div>

          </div>
        </section>

        {/* Dynamic CTA */}
        <section className="bg-[#333333] rounded-md p-8 border border-[#A52A2A]/35 text-center sm:text-right flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white font-sans">اكتشف روعة المنيو بنفسك</h3>
            <p className="text-xs sm:text-sm text-[#FFFFFF]/80 max-w-xl leading-relaxed">
              تصفح قائمتنا الغنية بالأطباق العربية الأصيلة ووجبات الكريسبي المقرمشة، واطلب مباشرة لتصلك الوجبة ساخنة أينما كنت في كوالالمبور.
            </p>
          </div>
          <Link 
            href="/menu" 
            className="w-full sm:w-auto min-h-[44px] flex items-center justify-center px-8 py-4 bg-white text-[#333333] hover:bg-[#A52A2A] hover:text-white font-extrabold rounded-md transition-all shadow-lg text-center border border-[#A52A2A]/20"
          >
            استعرض المنيو الفاخر الآن
          </Link>
        </section>

      </div>
    </SharedLayout>
  );
}
