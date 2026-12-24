'use client';

import React, { useState, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Loader2, Check } from 'lucide-react';
import type { CategoryMeta, MenuDocument, MenuItem, PizzaSize, StarTier } from '@/lib/menuData';
import { PIZZA_SIZES, STAR_TIERS } from '@/lib/menuData';
import { ADMIN_TEXT, type AdminLang } from './adminI18n';

export interface UploadedImageStaging {
  publicPath: string;
  base64: string;
  previewDataUrl: string;
  byteSize: number;
}

interface ProductEditorModalProps {
  lang: AdminLang;
  menu: MenuDocument;
  initialItem: MenuItem | null; // null = new item
  stagedPreviews: Record<string, string>;
  onStageImage: (img: UploadedImageStaging) => void;
  onSave: (item: MenuItem, isNew: boolean) => void;
  onClose: () => void;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `item-${Date.now().toString(36)}`
  );
}

/**
 * Client-side canvas pre-compression so large phone photos (5-15 MB)
 * stay comfortably under Vercel's 4.5 MB serverless request limit.
 */
async function precompressImage(file: File): Promise<File> {
  if (file.size <= 1.2 * 1024 * 1024 && file.type === 'image/webp') {
    return file;
  }
  const bitmap = await createImageBitmap(file);
  const maxDim = 1400;
  let { width, height } = bitmap;
  if (width > maxDim || height > maxDim) {
    const scale = maxDim / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, 'image/webp', 0.85)
  );
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', {
    type: 'image/webp'
  });
}

export default function ProductEditorModal({
  lang,
  menu,
  initialItem,
  stagedPreviews,
  onStageImage,
  onSave,
  onClose
}: ProductEditorModalProps) {
  const t = ADMIN_TEXT[lang];
  const isNew = !initialItem;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultCat = initialItem?.category ?? menu.categories[0]?.id ?? 'pizza';
  const [nameAr, setNameAr] = useState(initialItem?.name.ar ?? '');
  const [nameEn, setNameEn] = useState(initialItem?.name.en ?? '');
  const [ingAr, setIngAr] = useState(initialItem?.ingredients?.ar ?? '');
  const [ingEn, setIngEn] = useState(initialItem?.ingredients?.en ?? '');
  const [notesAr, setNotesAr] = useState(initialItem?.notes?.ar ?? '');
  const [notesEn, setNotesEn] = useState(initialItem?.notes?.en ?? '');
  const [category, setCategory] = useState(defaultCat);
  const [isTiered, setIsTiered] = useState(Boolean(initialItem?.sizePrices));
  const [stars, setStars] = useState<StarTier>(initialItem?.stars ?? 3);
  const [price, setPrice] = useState<string>(String(initialItem?.price ?? 10));
  const [sizePrices, setSizePrices] = useState<Record<PizzaSize, string>>({
    S: String(initialItem?.sizePrices?.S ?? menu.settings.pizzaTierPrices['3'].S),
    M: String(initialItem?.sizePrices?.M ?? menu.settings.pizzaTierPrices['3'].M),
    L: String(initialItem?.sizePrices?.L ?? menu.settings.pizzaTierPrices['3'].L)
  });
  const [hasCheese, setHasCheese] = useState(initialItem?.cheeseAddonPrice !== undefined);
  const [cheesePrice, setCheesePrice] = useState<string>(
    String(initialItem?.cheeseAddonPrice ?? menu.settings.cheeseAddonPrice)
  );
  const [isRoti, setIsRoti] = useState(Boolean(initialItem?.isRoti));
  const [spicy, setSpicy] = useState(Boolean(initialItem?.spicy));
  const [featured, setFeatured] = useState(Boolean(initialItem?.featured));
  const [soldOut, setSoldOut] = useState(Boolean(initialItem?.soldOut));
  const [hidden, setHidden] = useState(Boolean(initialItem?.hidden));
  const [image, setImage] = useState(initialItem?.image ?? '/images/menu/pizza-cheese.webp');

  const [uploading, setUploading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState('');
  const [error, setError] = useState('');
  const [showGallery, setShowGallery] = useState(false);

  const existingImages = Array.from(new Set(menu.items.map(i => i.image))).sort();

  const handleStarTierChange = (tier: StarTier) => {
    setStars(tier);
    const shared = menu.settings.pizzaTierPrices[String(tier) as '3' | '4' | '5'];
    setSizePrices({ S: String(shared.S), M: String(shared.M), L: String(shared.L) });
    setPrice(String(shared.S));
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setError('');
    setUploading(true);
    setUploadInfo('');
    try {
      const compressed = await precompressImage(picked);
      const fd = new FormData();
      fd.append('file', compressed);
      fd.append('slug', nameEn || nameAr || picked.name);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Image upload failed.');
        return;
      }
      onStageImage({
        publicPath: data.publicPath,
        base64: data.base64,
        previewDataUrl: data.previewDataUrl,
        byteSize: data.byteSize
      });
      setImage(data.publicPath);
      setUploadInfo(`${Math.round(data.byteSize / 1024)} KB · 800×600 WebP`);
    } catch {
      setError(lang === 'ar' ? 'فشل ضغط أو رفع الصورة.' : 'Failed to compress or upload image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nameAr.trim() && !nameEn.trim()) {
      setError(lang === 'ar' ? 'يرجى إدخال الاسم بالعربية أو الإنجليزية.' : 'Please enter a name.');
      return;
    }

    let finalId = initialItem?.id ?? '';
    if (isNew) {
      const base = slugify(nameEn || nameAr);
      finalId = base;
      let counter = 2;
      while (menu.items.some(i => i.id === finalId)) {
        finalId = `${base}-${counter++}`;
      }
    }

    const parsedSizes: Record<PizzaSize, number> | undefined = isTiered
      ? {
          S: Number(sizePrices.S),
          M: Number(sizePrices.M),
          L: Number(sizePrices.L)
        }
      : undefined;

    const flat = isTiered ? parsedSizes!.S : Number(price);
    if (!Number.isFinite(flat) || flat < 0) {
      setError(lang === 'ar' ? 'السعر غير صالح.' : 'Invalid price.');
      return;
    }
    if (
      parsedSizes &&
      (!Number.isFinite(parsedSizes.S) ||
        !Number.isFinite(parsedSizes.M) ||
        !Number.isFinite(parsedSizes.L))
    ) {
      setError(lang === 'ar' ? 'أسعار الأحجام غير صالحة.' : 'Invalid S/M/L prices.');
      return;
    }

    const parsedCheese = hasCheese ? Number(cheesePrice) : undefined;
    if (hasCheese && (!Number.isFinite(parsedCheese) || (parsedCheese ?? 0) < 0)) {
      setError(lang === 'ar' ? 'سعر إضافة الجبن غير صالح.' : 'Invalid cheese add-on price.');
      return;
    }

    const nextItem: MenuItem = {
      id: finalId,
      name: { ar: nameAr.trim() || nameEn.trim(), en: nameEn.trim() || nameAr.trim() },
      ...(ingAr.trim() || ingEn.trim()
        ? { ingredients: { ar: ingAr.trim(), en: ingEn.trim() } }
        : {}),
      ...(notesAr.trim() || notesEn.trim()
        ? { notes: { ar: notesAr.trim(), en: notesEn.trim() } }
        : {}),
      category,
      price: flat,
      ...(isTiered ? { stars, sizePrices: parsedSizes } : {}),
      ...(hasCheese ? { cheeseAddonPrice: parsedCheese } : {}),
      ...(spicy ? { spicy: true } : {}),
      ...(isRoti ? { isRoti: true } : {}),
      ...(featured ? { featured: true } : {}),
      hidden,
      soldOut,
      image
    };

    onSave(nextItem, isNew);
  };

  const previewSrc = stagedPreviews[image] || image;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#272220] border border-[#FFF6E9]/15 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#FFF6E9]/10">
          <h2 className="font-display text-xl font-bold text-[#FFF6E9]">
            {isNew ? t.addProduct : t.editProduct}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1B1918] hover:bg-[#D7261E] text-[#CFC3B8] hover:text-[#FFF6E9] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-5 flex-1">
          {/* Photo upload + preview */}
          <div className="bg-[#1B1918] rounded-2xl p-4 border border-[#FFF6E9]/10 space-y-3">
            <label className="block text-xs font-bold text-[#CFC3B8]">{t.photo}</label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-32 h-24 rounded-xl overflow-hidden border border-[#FFF6E9]/15 bg-[#272220] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewSrc}
                  alt={nameEn || nameAr || 'Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 w-full space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFilePick}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl btn-fire text-xs font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{uploading ? t.uploading : t.uploadPhoto}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGallery(g => !g)}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#272220] border border-[#FFF6E9]/15 hover:border-[#FF6A13]/50 text-xs font-bold cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#FF6A13]" />
                    <span>{t.orPickExisting}</span>
                  </button>
                </div>
                {uploadInfo && (
                  <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {uploadInfo}
                  </p>
                )}
                <p dir="ltr" className="text-[11px] text-[#CFC3B8]/70 font-mono truncate">
                  {image}
                </p>
              </div>
            </div>

            {showGallery && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-2 border-t border-[#FFF6E9]/10 max-h-44 overflow-y-auto">
                {existingImages.map(imgPath => (
                  <button
                    key={imgPath}
                    type="button"
                    onClick={() => {
                      setImage(imgPath);
                      setShowGallery(false);
                    }}
                    className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer ${
                      image === imgPath ? 'border-[#FF6A13]' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={stagedPreviews[imgPath] || imgPath} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.nameAr}</label>
              <input
                type="text"
                required
                value={nameAr}
                onChange={e => setNameAr(e.target.value)}
                dir="rtl"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.nameEn}</label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={e => setNameEn(e.target.value)}
                dir="ltr"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
          </div>

          {/* Ingredients */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.ingredientsAr}</label>
              <textarea
                rows={2}
                value={ingAr}
                onChange={e => setIngAr(e.target.value)}
                dir="rtl"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2 text-sm focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.ingredientsEn}</label>
              <textarea
                rows={2}
                value={ingEn}
                onChange={e => setIngEn(e.target.value)}
                dir="ltr"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2 text-sm focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.notesAr}</label>
              <input
                type="text"
                value={notesAr}
                onChange={e => setNotesAr(e.target.value)}
                dir="rtl"
                placeholder="مثال: تكفي 5 أشخاص"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.notesEn}</label>
              <input
                type="text"
                value={notesEn}
                onChange={e => setNotesEn(e.target.value)}
                dir="ltr"
                placeholder="e.g. Serves 5"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
          </div>

          {/* Category & Pricing Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.category}</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
              >
                {menu.categories.map((cat: CategoryMeta) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'ar' ? `${cat.name.ar} (${cat.name.en})` : `${cat.name.en} (${cat.name.ar})`}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.pricingType}</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsTiered(false)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    !isTiered
                      ? 'bg-[#D7261E] border-[#FF6A13] text-[#FFF6E9]'
                      : 'bg-[#1B1918] border-[#FFF6E9]/15 text-[#CFC3B8]'
                  }`}
                >
                  {t.flatPrice}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTiered(true);
                    handleStarTierChange(stars);
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    isTiered
                      ? 'bg-[#D7261E] border-[#FF6A13] text-[#FFF6E9]'
                      : 'bg-[#1B1918] border-[#FFF6E9]/15 text-[#CFC3B8]'
                  }`}
                >
                  {t.tieredPizza}
                </button>
              </div>
            </div>
          </div>

          {/* Price Fields */}
          {!isTiered ? (
            <div className="space-y-1 max-w-xs">
              <label className="block text-xs font-bold text-[#CFC3B8]">{t.priceRm}</label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={price}
                onChange={e => setPrice(e.target.value)}
                dir="ltr"
                className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:border-[#FF6A13] focus:outline-none"
              />
            </div>
          ) : (
            <div className="bg-[#1B1918] rounded-2xl p-4 border border-[#FFF6E9]/10 space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#CFC3B8]">{t.starTier}</label>
                <div className="grid grid-cols-3 gap-2">
                  {STAR_TIERS.map(tier => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => handleStarTierChange(tier)}
                      className={`py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                        stars === tier
                          ? 'bg-[#272220] border-[#F2B32B] text-[#F2B32B]'
                          : 'bg-[#272220]/50 border-[#FFF6E9]/10 text-[#CFC3B8]'
                      }`}
                    >
                      {'★'.repeat(tier)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {PIZZA_SIZES.map(sz => (
                  <div key={sz} className="space-y-1">
                    <label className="block text-xs font-bold text-[#FF6A13]">Size {sz} (RM)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      required
                      value={sizePrices[sz]}
                      onChange={e => setSizePrices(prev => ({ ...prev, [sz]: e.target.value }))}
                      dir="ltr"
                      className="w-full bg-[#272220] border border-[#FFF6E9]/15 rounded-xl px-3 py-2 text-sm font-mono focus:border-[#FF6A13] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flags & Add-ons */}
          <div className="bg-[#1B1918] rounded-2xl p-4 border border-[#FFF6E9]/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasCheese}
                  onChange={e => setHasCheese(e.target.checked)}
                  className="w-4 h-4 accent-[#FF6A13]"
                />
                <span>{t.cheeseAddon}</span>
              </label>
              {hasCheese && (
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={cheesePrice}
                  onChange={e => setCheesePrice(e.target.value)}
                  dir="ltr"
                  className="w-24 bg-[#272220] border border-[#FFF6E9]/15 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#FFF6E9]/10">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRoti}
                  onChange={e => setIsRoti(e.target.checked)}
                  className="w-4 h-4 accent-[#FF6A13]"
                />
                <span>{t.isRoti}</span>
              </label>

              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={spicy}
                  onChange={e => setSpicy(e.target.checked)}
                  className="w-4 h-4 accent-[#FF6A13]"
                />
                <span>{t.markSpicy}</span>
              </label>

              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={e => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#F2B32B]"
                />
                <span>{t.markFeatured}</span>
              </label>

              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={soldOut}
                  onChange={e => setSoldOut(e.target.checked)}
                  className="w-4 h-4 accent-[#D7261E]"
                />
                <span>{t.markSoldOut}</span>
              </label>

              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={hidden}
                  onChange={e => setHidden(e.target.checked)}
                  className="w-4 h-4 accent-[#CFC3B8]"
                />
                <span>{t.markHidden}</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#D7261E]/20 border border-[#D7261E]/50 text-xs font-bold">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#1B1918] border border-[#FFF6E9]/15 text-xs sm:text-sm font-bold cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl btn-fire text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              {t.saveItem}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
