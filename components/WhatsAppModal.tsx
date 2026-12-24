'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { X, MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER } from './WhatsAppButton';
import { AnimatePresence, motion } from 'motion/react';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WhatsAppModal({ isOpen, onClose }: WhatsAppModalProps) {
  const t = useTranslations('whatsapp');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let waMessage = `💬 *${t('modalTitle')} - MMA Pizza*\n\n`;
    waMessage += `👤 *${t('modalName')}:* ${name}\n`;
    waMessage += `📱 *${t('modalPhone')}:* ${phone}\n\n`;
    waMessage += `📝 *${t('modalMessage')}:*\n${message}\n`;

    const encodedMessage = encodeURIComponent(waMessage);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="fixed bottom-[5.5rem] end-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm bg-[#272220] border border-[#FFF6E9]/15 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-5 sm:p-6 text-start text-[#FFF6E9] md:bottom-24"
        >
          <button
            onClick={onClose}
            className="absolute top-4 end-4 p-2 rounded-lg bg-[#1B1918] hover:bg-[#D7261E] text-[#CFC3B8] hover:text-[#FFF6E9] border border-[#FFF6E9]/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 mb-2.5">
            <MessageCircle className="w-5 h-5 text-[#FF6A13]" />
            <h3 className="font-display text-xl font-bold tracking-wide text-[#FFF6E9]">
              {t('modalTitle')}
            </h3>
          </div>
          <p className="text-xs text-[#CFC3B8] mb-5 leading-relaxed">{t('modalLead')}</p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="wa-name" className="block text-xs font-semibold text-[#CFC3B8] mb-1">
                {t('modalName')}
              </label>
              <input
                id="wa-name"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t('modalNamePlaceholder')}
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-lg px-4 py-2.5 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:outline-none text-start transition-colors"
              />
            </div>

            <div>
              <label htmlFor="wa-phone" className="block text-xs font-semibold text-[#CFC3B8] mb-1">
                {t('modalPhone')}
              </label>
              <input
                id="wa-phone"
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder={t('modalPhonePlaceholder')}
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-lg px-4 py-2.5 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:outline-none text-start transition-colors"
              />
            </div>

            <div>
              <label htmlFor="wa-message" className="block text-xs font-semibold text-[#CFC3B8] mb-1">
                {t('modalMessage')}
              </label>
              <textarea
                id="wa-message"
                required
                rows={3}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={t('modalMessagePlaceholder')}
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-lg px-4 py-2.5 text-sm text-[#FFF6E9] placeholder-[#CFC3B8]/60 focus:border-[#FF6A13] focus:outline-none text-start transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 btn-fire font-extrabold text-sm rounded-xl cursor-pointer mt-4"
            >
              {t('modalSubmit')}
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
