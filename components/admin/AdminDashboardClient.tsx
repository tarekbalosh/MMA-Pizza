'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Ban,
  CheckCircle2,
  Star,
  ArrowUp,
  ArrowDown,
  Save,
  RotateCcw,
  LogOut,
  Globe,
  ExternalLink,
  AlertTriangle,
  Loader2,
  FolderOpen,
  DollarSign,
  UtensilsCrossed,
  RefreshCw
} from 'lucide-react';
import type { CategoryMeta, MenuDocument, MenuItem } from '@/lib/menuData';
import { PIZZA_SIZES, STAR_TIERS, formatStars } from '@/lib/menuData';
import type { LoadedMenuState, PendingImageUpload } from '@/lib/menuStorage';
import { ADMIN_TEXT, type AdminLang } from './adminI18n';
import ProductEditorModal, { type UploadedImageStaging } from './ProductEditorModal';

type TabId = 'products' | 'categories' | 'pricing' | 'featured';
type StatusFilter = 'all' | 'visible' | 'hidden' | 'soldOut' | 'featured';
type PublishBannerState =
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'publishing'; sha: string; detail?: string }
  | { kind: 'success'; message: string; url?: string }
  | { kind: 'untracked'; message: string; url?: string }
  | { kind: 'error'; message: string };

interface AdminDashboardClientProps {
  initialState?: LoadedMenuState;
  initialError?: string;
  username: string;
}

export default function AdminDashboardClient({
  initialState,
  initialError,
  username
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [lang, setLang] = useState<AdminLang>('ar');
  const [activeTab, setActiveTab] = useState<TabId>('products');

  const [menu, setMenu] = useState<MenuDocument | null>(initialState?.menu ?? null);
  const [versionToken, setVersionToken] = useState(initialState?.versionToken ?? '');
  const [storageMode, setStorageMode] = useState(initialState?.storageMode ?? 'local');
  const [canPublish, setCanPublish] = useState(initialState?.canPublish ?? false);
  const [publishDisabledReason, setPublishDisabledReason] = useState(
    initialState?.publishDisabledReason
  );
  const [hasPreviousVersion, setHasPreviousVersion] = useState(
    initialState?.hasPreviousVersion ?? false
  );
  const [loadError, setLoadError] = useState(initialError ?? '');

  const [dirty, setDirty] = useState(false);
  const [conflictDetected, setConflictDetected] = useState(false);
  const [publishState, setPublishState] = useState<PublishBannerState>({ kind: 'idle' });

  // Staged image uploads awaiting Save & Publish
  const [pendingImages, setPendingImages] = useState<Record<string, PendingImageUpload>>({});
  const [stagedPreviews, setStagedPreviews] = useState<Record<string, string>>({});

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Modals
  const [editingItem, setEditingItem] = useState<MenuItem | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const [showRestoreModal, setShowRestoreModal] = useState(false);

  // Category editor state
  const [newCatAr, setNewCatAr] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatSubAr, setNewCatSubAr] = useState('');
  const [newCatSubEn, setNewCatSubEn] = useState('');
  const [catError, setCatError] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [pricingNote, setPricingNote] = useState('');

  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = ADMIN_TEXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const mutateMenu = useCallback((updater: (prev: MenuDocument) => MenuDocument) => {
    setMenu(prev => (prev ? updater(prev) : prev));
    setDirty(true);
    setPublishState(s => (s.kind === 'success' || s.kind === 'error' ? { kind: 'idle' } : s));
  }, []);

  const reloadLatest = async () => {
    setLoadError('');
    try {
      const res = await fetch('/api/admin/menu', { cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reload');
      setMenu(data.menu);
      setVersionToken(data.versionToken);
      setStorageMode(data.storageMode);
      setCanPublish(data.canPublish);
      setPublishDisabledReason(data.publishDisabledReason);
      setHasPreviousVersion(data.hasPreviousVersion);
      setDirty(false);
      setConflictDetected(false);
      setPendingImages({});
      setStagedPreviews({});
      setPublishState({ kind: 'idle' });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Reload failed.');
    }
  };

  // Poll Vercel deployment status after GitHub commit succeeds
  const pollDeployment = useCallback(
    (sha: string, attempt = 0) => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      // Max ~5 minutes (75 * 4s)
      if (attempt > 75) {
        setPublishState({
          kind: 'untracked',
          message: t.publishUntracked
        });
        return;
      }

      pollTimerRef.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/admin/deploy-status?sha=${encodeURIComponent(sha)}`, {
            cache: 'no-store'
          });
          if (!res.ok) {
            pollDeployment(sha, attempt + 1);
            return;
          }
          const status = (await res.json()) as {
            state: 'queued' | 'building' | 'ready' | 'error' | 'untracked';
            url?: string;
            detail?: string;
          };

          if (status.state === 'ready') {
            setPublishState({
              kind: 'success',
              message: t.publishSuccess,
              url: status.url
            });
            return;
          }
          if (status.state === 'error') {
            setPublishState({
              kind: 'error',
              message: status.detail || t.publishFailed
            });
            return;
          }
          if (status.state === 'untracked') {
            setPublishState({
              kind: 'untracked',
              message: t.publishUntracked
            });
            return;
          }
          setPublishState({
            kind: 'publishing',
            sha,
            detail:
              status.state === 'building'
                ? lang === 'ar'
                  ? 'جارٍ تحديث الموقع بالنسخة الجديدة...'
                  : 'Updating the live site with your changes...'
                : lang === 'ar'
                ? 'في انتظار بدء التحديث...'
                : 'Waiting for the update to start...'
          });
          pollDeployment(sha, attempt + 1);
        } catch {
          pollDeployment(sha, attempt + 1);
        }
      }, 4000);
    },
    [lang, t.publishFailed, t.publishSuccess, t.publishUntracked]
  );

  const handlePublish = async () => {
    if (!menu || !canPublish) return;
    setConflictDetected(false);
    setPublishState({ kind: 'saving' });

    // Only include staged images that are actually referenced by current menu items
    const usedPaths = new Set(menu.items.map(i => i.image));
    const imagesToUpload = Object.values(pendingImages).filter(img =>
      usedPaths.has(img.publicPath)
    );

    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menu,
          expectedVersionToken: versionToken,
          pendingImages: imagesToUpload
        })
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (res.status === 409) {
        setConflictDetected(true);
        setPublishState({ kind: 'error', message: t.conflictTitle });
        return;
      }
      if (!res.ok) {
        setPublishState({ kind: 'error', message: data.error || t.publishFailed });
        return;
      }

      setVersionToken(data.versionToken);
      setDirty(false);
      setPendingImages({});
      setHasPreviousVersion(true);

      if (data.storageMode === 'github' && data.commitSha) {
        setPublishState({
          kind: 'publishing',
          sha: data.commitSha,
          detail:
            lang === 'ar'
              ? 'تم الحفظ — جارٍ نشر التغييرات على الموقع...'
              : 'Saved — publishing changes to the live site...'
        });
        pollDeployment(data.commitSha, 0);
      } else {
        setPublishState({
          kind: 'success',
          message: t.publishSuccessLocal
        });
      }
    } catch {
      setPublishState({ kind: 'error', message: t.publishFailed });
    }
  };

  const handleRestore = async () => {
    setShowRestoreModal(false);
    setConflictDetected(false);
    setPublishState({ kind: 'saving' });

    try {
      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expectedVersionToken: versionToken })
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (res.status === 409) {
        setConflictDetected(true);
        setPublishState({ kind: 'error', message: t.conflictTitle });
        return;
      }
      if (!res.ok) {
        setPublishState({ kind: 'error', message: data.error || t.publishFailed });
        return;
      }

      setMenu(data.menu);
      setVersionToken(data.publish.versionToken);
      setDirty(false);
      setPendingImages({});
      setStagedPreviews({});

      if (data.publish.storageMode === 'github' && data.publish.commitSha) {
        setPublishState({
          kind: 'publishing',
          sha: data.publish.commitSha,
          detail:
            lang === 'ar'
              ? 'تمت استعادة النسخة السابقة — جارٍ تحديث الموقع...'
              : 'Previous version restored — updating the live site...'
        });
        pollDeployment(data.publish.commitSha, 0);
      } else {
        setPublishState({ kind: 'success', message: t.publishSuccessLocal });
      }
    } catch {
      setPublishState({ kind: 'error', message: t.publishFailed });
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  };

  const handleStageImage = (img: UploadedImageStaging) => {
    setPendingImages(prev => ({
      ...prev,
      [img.publicPath]: { publicPath: img.publicPath, base64: img.base64 }
    }));
    setStagedPreviews(prev => ({
      ...prev,
      [img.publicPath]: img.previewDataUrl
    }));
  };

  // Filtered products
  const filteredItems = useMemo(() => {
    if (!menu) return [];
    const q = search.trim().toLowerCase();
    return menu.items.filter(item => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (statusFilter === 'visible' && (item.hidden || item.soldOut)) return false;
      if (statusFilter === 'hidden' && !item.hidden) return false;
      if (statusFilter === 'soldOut' && !item.soldOut) return false;
      if (statusFilter === 'featured' && !item.featured) return false;
      if (!q) return true;
      return (
        item.name.ar.toLowerCase().includes(q) ||
        item.name.en.toLowerCase().includes(q) ||
        (item.ingredients?.ar.toLowerCase().includes(q) ?? false) ||
        (item.ingredients?.en.toLowerCase().includes(q) ?? false)
      );
    });
  }, [menu, search, catFilter, statusFilter]);

  const moveItem = (itemId: string, direction: -1 | 1) => {
    mutateMenu(prev => {
      const idx = prev.items.findIndex(i => i.id === itemId);
      const targetIdx = idx + direction;
      if (idx < 0 || targetIdx < 0 || targetIdx >= prev.items.length) return prev;
      const next = [...prev.items];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return { ...prev, items: next };
    });
  };

  const duplicateItem = (item: MenuItem) => {
    mutateMenu(prev => {
      let copyId = `${item.id}-copy`;
      let n = 2;
      while (prev.items.some(i => i.id === copyId)) {
        copyId = `${item.id}-copy-${n++}`;
      }
      const copy: MenuItem = {
        ...item,
        id: copyId,
        name: {
          ar: `${item.name.ar} (نسخة)`,
          en: `${item.name.en} (Copy)`
        },
        featured: false
      };
      const idx = prev.items.findIndex(i => i.id === item.id);
      const next = [...prev.items];
      next.splice(idx + 1, 0, copy);
      return { ...prev, items: next };
    });
  };

  const confirmDeleteItem = () => {
    if (!deleteTarget) return;
    const idToRemove = deleteTarget.id;
    mutateMenu(prev => ({
      ...prev,
      items: prev.items.filter(i => i.id !== idToRemove)
    }));
    setDeleteTarget(null);
  };

  const handleSaveItem = (saved: MenuItem, isNew: boolean) => {
    mutateMenu(prev => ({
      ...prev,
      items: isNew
        ? [saved, ...prev.items]
        : prev.items.map(i => (i.id === saved.id ? saved : i))
    }));
    setEditingItem(undefined);
  };

  // Category actions
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setCatError('');
    if (!menu) return;
    if (!newCatAr.trim() && !newCatEn.trim()) return;
    const base = (newCatEn || newCatAr)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || `cat-${Date.now().toString(36)}`;
    let id = base;
    let n = 2;
    while (menu.categories.some(c => c.id === id)) {
      id = `${base}-${n++}`;
    }
    const nextCat: CategoryMeta = {
      id,
      name: { ar: newCatAr.trim() || newCatEn.trim(), en: newCatEn.trim() || newCatAr.trim() },
      ...(newCatSubAr.trim() || newCatSubEn.trim()
        ? { subtitle: { ar: newCatSubAr.trim(), en: newCatSubEn.trim() } }
        : {}),
      hidden: false
    };
    mutateMenu(prev => ({ ...prev, categories: [...prev.categories, nextCat] }));
    setNewCatAr('');
    setNewCatEn('');
    setNewCatSubAr('');
    setNewCatSubEn('');
  };

  const moveCategory = (catId: string, dir: -1 | 1) => {
    mutateMenu(prev => {
      const idx = prev.categories.findIndex(c => c.id === catId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.categories.length) return prev;
      const next = [...prev.categories];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, categories: next };
    });
  };

  const deleteCategory = (catId: string) => {
    if (!menu) return;
    const count = menu.items.filter(i => i.category === catId).length;
    if (count > 0) {
      setCatError(t.cannotDeleteNonEmpty);
      return;
    }
    setCatError('');
    mutateMenu(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== catId)
    }));
  };

  // Apply shared pricing (pizza tiers, cheese add-on, roti pack) to linked items
  const syncSharedPricesToItems = () => {
    mutateMenu(prev => {
      const { pizzaTierPrices, cheeseAddonPrice, rotiSinglePrice, rotiBundleSize, rotiBundlePrice } =
        prev.settings;
      const updatedItems = prev.items.map(item => {
        let next = item;
        if (item.stars && item.sizePrices) {
          const tier = pizzaTierPrices[String(item.stars) as '3' | '4' | '5'];
          next = { ...next, sizePrices: { ...tier }, price: tier.S };
        }
        if (item.cheeseAddonPrice !== undefined) {
          next = { ...next, cheeseAddonPrice };
        }
        if (item.isRoti) {
          next = { ...next, price: rotiSinglePrice };
        }
        return next;
      });
      const updatedCats = prev.categories.map(cat => {
        if (cat.id === 'shawarma') {
          return {
            ...cat,
            subtitle: {
              ar: `إضافة اختيارية: جبن +RM${cheeseAddonPrice}`,
              en: `Optional add-on: Cheese +RM${cheeseAddonPrice}`
            }
          };
        }
        if (cat.id === 'roti') {
          return {
            ...cat,
            subtitle: {
              ar: `قطعة RM${rotiSinglePrice} · ${rotiBundleSize} قطع RM${rotiBundlePrice} (يمكن خلط النكهات)`,
              en: `1 pc RM${rotiSinglePrice} · ${rotiBundleSize} pcs RM${rotiBundlePrice} (Mix & match flavours)`
            }
          };
        }
        return cat;
      });
      return { ...prev, items: updatedItems, categories: updatedCats };
    });
    setPricingNote(t.sharedApplied);
  };

  if (!menu) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#272220] border border-[#D7261E]/40 rounded-3xl p-6 text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-[#FF6A13] mx-auto" />
          <p className="text-sm font-bold">{loadError || 'Unable to load menu.'}</p>
          <button
            type="button"
            onClick={reloadLatest}
            className="px-5 py-2.5 rounded-xl btn-fire text-sm font-bold cursor-pointer"
          >
            {t.reloadLatest}
          </button>
        </div>
      </div>
    );
  }

  const isBusyPublishing =
    publishState.kind === 'saving' || publishState.kind === 'publishing';

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-[#1B1918] text-[#FFF6E9] pb-24">
      {/* STICKY HEADER */}
      <header className="sticky top-0 z-40 bg-[#1B1918]/95 backdrop-blur-md border-b border-[#FFF6E9]/10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#FF6A13]/40 bg-[#272220] shrink-0">
              <Image
                src="/images/mma-pizza-logo.webp"
                alt="MMA Pizza"
                width={40}
                height={40}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base sm:text-lg font-bold leading-none">
                  {t.brandTitle}
                </h1>
              </div>
              <p className="text-[11px] text-[#CFC3B8] mt-0.5">
                {dirty ? (
                  <span className="text-[#F2B32B] font-bold">● {t.unsavedChanges}</span>
                ) : (
                  <span className="text-emerald-400">{t.allSaved}</span>
                )}
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(l => (l === 'ar' ? 'en' : 'ar'))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#272220] border border-[#FFF6E9]/12 hover:border-[#FF6A13]/45 text-xs font-bold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#FF6A13]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#272220] border border-[#FFF6E9]/12 hover:border-[#FF6A13]/45 text-xs font-bold"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FF6A13]" />
              <span>{t.viewSite}</span>
            </a>

            {hasPreviousVersion && canPublish && (
              <button
                type="button"
                disabled={isBusyPublishing}
                onClick={() => setShowRestoreModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#272220] border border-[#FFF6E9]/15 hover:border-[#F2B32B]/50 text-xs font-bold text-[#F2B32B] cursor-pointer disabled:opacity-50"
                title={t.restorePrevious}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{t.restorePrevious}</span>
              </button>
            )}

            <button
              type="button"
              disabled={!canPublish || isBusyPublishing || !dirty}
              onClick={handlePublish}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-fire text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isBusyPublishing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {publishState.kind === 'saving'
                  ? t.saving
                  : publishState.kind === 'publishing'
                  ? t.publishingVercel
                  : t.saveAndPublish}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl bg-[#272220] border border-[#FFF6E9]/12 hover:border-[#D7261E] text-[#CFC3B8] hover:text-[#FFF6E9] cursor-pointer"
              title={t.logout}
              aria-label={t.logout}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 space-y-5">
        {/* ENVIRONMENT & STATUS BANNERS */}
        {storageMode === 'preview-readonly' && (
          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-xs sm:text-sm font-bold text-amber-200 flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{publishDisabledReason || t.previewReadonlyBanner}</span>
          </div>
        )}

        {conflictDetected && (
          <div className="p-4 rounded-2xl bg-[#D7261E]/20 border border-[#D7261E]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[#FF6A13] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-sm">{t.conflictTitle}</p>
                <p className="text-xs text-[#CFC3B8] mt-0.5">{t.conflictBody}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={reloadLatest}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl btn-fire text-xs font-extrabold shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.reloadLatest}</span>
            </button>
          </div>
        )}

        {publishState.kind === 'publishing' && (
          <div className="p-4 rounded-2xl bg-[#272220] border border-[#FF6A13]/50 flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-[#FF6A13] animate-spin shrink-0" />
            <div className="text-xs sm:text-sm">
              <p className="font-extrabold text-[#FFF6E9]">{t.publishingVercel}</p>
              {publishState.detail && (
                <p className="text-[#CFC3B8] text-xs mt-0.5">{publishState.detail}</p>
              )}
            </div>
          </div>
        )}

        {publishState.kind === 'success' && (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{publishState.message}</span>
            </div>
            {publishState.url && (
              <a
                href={publishState.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300 underline"
              >
                {t.liveLink} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {publishState.kind === 'untracked' && (
          <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs sm:text-sm font-bold text-amber-200 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
            <span>{publishState.message}</span>
          </div>
        )}

        {publishState.kind === 'error' && !conflictDetected && (
          <div className="p-4 rounded-2xl bg-[#D7261E]/20 border border-[#D7261E]/50 text-xs sm:text-sm font-bold text-[#FFF6E9] flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#FF6A13] shrink-0" />
            <span>{publishState.message}</span>
          </div>
        )}

        {/* NAVIGATION TABS */}
        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#272220] p-1.5 rounded-2xl border border-[#FFF6E9]/10">
          {(
            [
              { id: 'products', label: t.tabProducts, icon: UtensilsCrossed, count: menu.items.length },
              { id: 'categories', label: t.tabCategories, icon: FolderOpen, count: menu.categories.length },
              { id: 'pricing', label: t.tabPricing, icon: DollarSign },
              {
                id: 'featured',
                label: t.tabFeatured,
                icon: Star,
                count: menu.items.filter(i => i.featured && !i.hidden).length
              }
            ] as const
          ).map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'btn-fire'
                    : 'text-[#CFC3B8] hover:text-[#FFF6E9] hover:bg-[#1B1918]/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {'count' in tab && tab.count !== undefined && (
                  <span className="num text-[11px] px-1.5 py-0.5 rounded-md bg-black/25">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ==================== TAB 1: PRODUCTS ==================== */}
        {activeTab === 'products' && (
          <section className="space-y-4">
            {/* Toolbar */}
            <div className="bg-[#272220] rounded-2xl p-4 border border-[#FFF6E9]/10 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-[#1B1918] border border-[#FFF6E9]/12 rounded-xl px-4 py-2.5 pe-10 text-sm focus:border-[#FF6A13] focus:outline-none"
                  />
                  <Search className="w-4 h-4 text-[#CFC3B8] absolute top-1/2 end-3.5 -translate-y-1/2 pointer-events-none" />
                </div>

                <select
                  value={catFilter}
                  onChange={e => setCatFilter(e.target.value)}
                  className="bg-[#1B1918] border border-[#FFF6E9]/12 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold focus:border-[#FF6A13] focus:outline-none"
                >
                  <option value="all">{t.allCategories}</option>
                  {menu.categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {lang === 'ar' ? cat.name.ar : cat.name.en}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl btn-fire text-xs sm:text-sm font-extrabold shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addProduct}</span>
                </button>
              </div>

              {/* Quick status filter pills */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', t.filterAll],
                    ['visible', t.filterVisible],
                    ['soldOut', t.filterSoldOut],
                    ['hidden', t.filterHidden],
                    ['featured', t.filterFeatured]
                  ] as [StatusFilter, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                      statusFilter === key
                        ? 'bg-[#D7261E]/25 border-[#FF6A13] text-[#FFF6E9]'
                        : 'bg-[#1B1918] border-[#FFF6E9]/10 text-[#CFC3B8] hover:border-[#FFF6E9]/25'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Product List */}
            {filteredItems.length === 0 ? (
              <div className="bg-[#272220] rounded-2xl p-10 text-center text-sm text-[#CFC3B8] border border-[#FFF6E9]/10">
                {t.noResults}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredItems.map(item => {
                  const cat = menu.categories.find(c => c.id === item.category);
                  const previewSrc = stagedPreviews[item.image] || item.image;
                  return (
                    <div
                      key={item.id}
                      className={`bg-[#272220] rounded-2xl p-3 sm:p-4 border transition-colors flex flex-col sm:flex-row sm:items-center gap-3.5 ${
                        item.hidden
                          ? 'border-[#FFF6E9]/5 opacity-60'
                          : item.soldOut
                          ? 'border-[#D7261E]/40'
                          : 'border-[#FFF6E9]/10 hover:border-[#FF6A13]/35'
                      }`}
                    >
                      {/* Thumbnail + Info */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-[#1B1918] border border-[#FFF6E9]/10 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={previewSrc}
                            alt={item.name.en}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-bold text-sm sm:text-base text-[#FFF6E9] truncate">
                              {lang === 'ar' ? item.name.ar : item.name.en}
                            </h3>
                            <span className="text-xs text-[#CFC3B8]">
                              ({lang === 'ar' ? item.name.en : item.name.ar})
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="px-2 py-0.5 rounded-md bg-[#1B1918] text-[#CFC3B8] font-bold">
                              {cat ? (lang === 'ar' ? cat.name.ar : cat.name.en) : item.category}
                            </span>
                            {item.stars && (
                              <span className="px-2 py-0.5 rounded-md bg-[#1B1918] text-[#F2B32B] font-bold">
                                {formatStars(item.stars)}
                              </span>
                            )}
                            <span className="num px-2 py-0.5 rounded-md bg-[#D7261E]/20 text-[#FFF6E9] font-mono font-bold">
                              {item.sizePrices
                                ? `S ${item.sizePrices.S} · M ${item.sizePrices.M} · L ${item.sizePrices.L}`
                                : `RM ${item.price}`}
                            </span>
                            {item.spicy && (
                              <span className="px-2 py-0.5 rounded-md bg-[#D7261E] text-[#FFF6E9] font-bold">
                                🌶️ {t.spicy}
                              </span>
                            )}
                            {item.featured && (
                              <span className="px-2 py-0.5 rounded-md bg-[#F2B32B]/20 text-[#F2B32B] font-bold">
                                ★ {t.featured}
                              </span>
                            )}
                            {item.soldOut && (
                              <span className="px-2 py-0.5 rounded-md bg-red-600/30 text-red-200 font-bold">
                                {t.soldOut}
                              </span>
                            )}
                            {item.hidden && (
                              <span className="px-2 py-0.5 rounded-md bg-zinc-700 text-zinc-200 font-bold">
                                {t.hidden}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quick Action Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, -1)}
                          title={t.moveUp}
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 text-[#CFC3B8] cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, 1)}
                          title={t.moveDown}
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 text-[#CFC3B8] cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            mutateMenu(prev => ({
                              ...prev,
                              items: prev.items.map(i =>
                                i.id === item.id ? { ...i, soldOut: !i.soldOut } : i
                              )
                            }))
                          }
                          title={item.soldOut ? t.available : t.soldOut}
                          className={`px-2.5 py-2 rounded-lg border text-xs font-bold cursor-pointer flex items-center gap-1 ${
                            item.soldOut
                              ? 'bg-[#D7261E]/25 border-[#D7261E] text-red-200'
                              : 'bg-[#1B1918] border-[#FFF6E9]/10 text-[#CFC3B8] hover:border-[#FF6A13]/50'
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">{t.soldOut}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            mutateMenu(prev => ({
                              ...prev,
                              items: prev.items.map(i =>
                                i.id === item.id ? { ...i, hidden: !i.hidden } : i
                              )
                            }))
                          }
                          title={item.hidden ? t.visible : t.hidden}
                          className={`p-2 rounded-lg border cursor-pointer ${
                            item.hidden
                              ? 'bg-zinc-700/60 border-zinc-500 text-white'
                              : 'bg-[#1B1918] border-[#FFF6E9]/10 text-[#CFC3B8] hover:border-[#FF6A13]/50'
                          }`}
                        >
                          {item.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => duplicateItem(item)}
                          title={t.duplicate}
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 text-[#CFC3B8] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          title={t.edit}
                          className="px-3 py-2 rounded-lg bg-[#1B1918] border border-[#FF6A13]/40 hover:bg-[#FF6A13]/20 text-[#FFF6E9] text-xs font-bold cursor-pointer flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#FF6A13]" />
                          <span>{t.edit}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title={t.delete}
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#D7261E] hover:text-[#D7261E] text-[#CFC3B8] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 2: CATEGORIES ==================== */}
        {activeTab === 'categories' && (
          <section className="space-y-4">
            <form
              onSubmit={handleAddCategory}
              className="bg-[#272220] rounded-2xl p-4 sm:p-5 border border-[#FFF6E9]/10 space-y-3"
            >
              <h2 className="font-display text-lg font-bold">{t.addCategory}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newCatAr}
                  onChange={e => setNewCatAr(e.target.value)}
                  placeholder={t.categoryNameAr}
                  dir="rtl"
                  className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={newCatEn}
                  onChange={e => setNewCatEn(e.target.value)}
                  placeholder={t.categoryNameEn}
                  dir="ltr"
                  className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
                />
                <input
                  type="text"
                  value={newCatSubAr}
                  onChange={e => setNewCatSubAr(e.target.value)}
                  placeholder={t.categorySubAr}
                  dir="rtl"
                  className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
                />
                <input
                  type="text"
                  value={newCatSubEn}
                  onChange={e => setNewCatSubEn(e.target.value)}
                  placeholder={t.categorySubEn}
                  dir="ltr"
                  className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm focus:border-[#FF6A13] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-fire text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addCategory}</span>
              </button>
            </form>

            {catError && (
              <div className="p-3.5 rounded-xl bg-[#D7261E]/20 border border-[#D7261E]/50 text-xs sm:text-sm font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#FF6A13] shrink-0" />
                <span>{catError}</span>
              </div>
            )}

            <div className="space-y-2.5">
              {menu.categories.map(cat => {
                const count = menu.items.filter(i => i.category === cat.id).length;
                const isEditing = editingCatId === cat.id;

                return (
                  <div
                    key={cat.id}
                    className={`bg-[#272220] rounded-2xl p-4 border ${
                      cat.hidden ? 'border-[#FFF6E9]/5 opacity-65' : 'border-[#FFF6E9]/10'
                    } space-y-3`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-base">
                            {cat.name.ar} <span className="text-xs text-[#CFC3B8]">/ {cat.name.en}</span>
                          </h3>
                          <span className="num px-2 py-0.5 rounded-md bg-[#1B1918] text-xs font-bold text-[#FF6A13]">
                            {count} {t.itemsCount}
                          </span>
                          {cat.hidden && (
                            <span className="px-2 py-0.5 rounded-md bg-zinc-700 text-[11px] font-bold">
                              {t.hidden}
                            </span>
                          )}
                        </div>
                        {cat.subtitle && (
                          <p className="text-xs text-[#CFC3B8] mt-0.5">
                            {lang === 'ar' ? cat.subtitle.ar : cat.subtitle.en}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveCategory(cat.id, -1)}
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCategory(cat.id, 1)}
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutateMenu(prev => ({
                              ...prev,
                              categories: prev.categories.map(c =>
                                c.id === cat.id ? { ...c, hidden: !c.hidden } : c
                              )
                            }))
                          }
                          className="p-2 rounded-lg bg-[#1B1918] border border-[#FFF6E9]/10 hover:border-[#FF6A13]/50 cursor-pointer"
                        >
                          {cat.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCatId(isEditing ? null : cat.id)}
                          className="px-3 py-2 rounded-lg bg-[#1B1918] border border-[#FF6A13]/40 text-xs font-bold cursor-pointer"
                        >
                          {t.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          className={`p-2 rounded-lg bg-[#1B1918] border cursor-pointer ${
                            count > 0
                              ? 'border-[#FFF6E9]/5 text-[#CFC3B8]/35'
                              : 'border-[#FFF6E9]/10 hover:border-[#D7261E] hover:text-[#D7261E]'
                          }`}
                          title={count > 0 ? t.cannotDeleteNonEmpty : t.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[#FFF6E9]/10">
                        <input
                          type="text"
                          value={cat.name.ar}
                          onChange={e =>
                            mutateMenu(prev => ({
                              ...prev,
                              categories: prev.categories.map(c =>
                                c.id === cat.id ? { ...c, name: { ...c.name, ar: e.target.value } } : c
                              )
                            }))
                          }
                          dir="rtl"
                          className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={cat.name.en}
                          onChange={e =>
                            mutateMenu(prev => ({
                              ...prev,
                              categories: prev.categories.map(c =>
                                c.id === cat.id ? { ...c, name: { ...c.name, en: e.target.value } } : c
                              )
                            }))
                          }
                          dir="ltr"
                          className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={cat.subtitle?.ar ?? ''}
                          placeholder={t.categorySubAr}
                          onChange={e =>
                            mutateMenu(prev => ({
                              ...prev,
                              categories: prev.categories.map(c =>
                                c.id === cat.id
                                  ? { ...c, subtitle: { ar: e.target.value, en: c.subtitle?.en ?? '' } }
                                  : c
                              )
                            }))
                          }
                          dir="rtl"
                          className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={cat.subtitle?.en ?? ''}
                          placeholder={t.categorySubEn}
                          onChange={e =>
                            mutateMenu(prev => ({
                              ...prev,
                              categories: prev.categories.map(c =>
                                c.id === cat.id
                                  ? { ...c, subtitle: { ar: c.subtitle?.ar ?? '', en: e.target.value } }
                                  : c
                              )
                            }))
                          }
                          dir="ltr"
                          className="bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================== TAB 3: SHARED PRICING & DEALS ==================== */}
        {activeTab === 'pricing' && (
          <section className="space-y-5">
            {/* Pizza Star Tiers */}
            <div className="bg-[#272220] rounded-2xl p-5 border border-[#FFF6E9]/10 space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold">{t.pizzaTiersTitle}</h2>
                <p className="text-xs sm:text-sm text-[#CFC3B8] mt-1">{t.pizzaTiersDesc}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {STAR_TIERS.map(tier => {
                  const key = String(tier) as '3' | '4' | '5';
                  const tierPrices = menu.settings.pizzaTierPrices[key];
                  const affectedCount = menu.items.filter(i => i.stars === tier).length;
                  return (
                    <div
                      key={tier}
                      className="bg-[#1B1918] rounded-2xl p-4 border border-[#FFF6E9]/10 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[#F2B32B] text-lg tracking-widest">
                          {formatStars(tier)}
                        </span>
                        <span className="num text-xs text-[#CFC3B8]">
                          {affectedCount} {t.itemsCount}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {PIZZA_SIZES.map(sz => (
                          <div key={sz} className="space-y-1">
                            <label className="block text-[11px] font-bold text-[#FF6A13]">
                              {sz} (RM)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              dir="ltr"
                              value={tierPrices[sz]}
                              onChange={e => {
                                const val = Number(e.target.value) || 0;
                                mutateMenu(prev => ({
                                  ...prev,
                                  settings: {
                                    ...prev.settings,
                                    pizzaTierPrices: {
                                      ...prev.settings.pizzaTierPrices,
                                      [key]: {
                                        ...prev.settings.pizzaTierPrices[key],
                                        [sz]: val
                                      }
                                    }
                                  }
                                }));
                              }}
                              className="w-full bg-[#272220] border border-[#FFF6E9]/15 rounded-xl px-2.5 py-2 text-sm font-mono focus:border-[#FF6A13] focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Add-ons & Roti Deal */}
            <div className="bg-[#272220] rounded-2xl p-5 border border-[#FFF6E9]/10 space-y-4">
              <h2 className="font-display text-xl font-bold">{t.addonsAndRotiTitle}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#CFC3B8]">
                    {t.cheeseAddonLabel}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    dir="ltr"
                    value={menu.settings.cheeseAddonPrice}
                    onChange={e =>
                      mutateMenu(prev => ({
                        ...prev,
                        settings: { ...prev.settings, cheeseAddonPrice: Number(e.target.value) || 0 }
                      }))
                    }
                    className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#CFC3B8]">
                    {t.rotiSingleLabel}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    dir="ltr"
                    value={menu.settings.rotiSinglePrice}
                    onChange={e =>
                      mutateMenu(prev => ({
                        ...prev,
                        settings: { ...prev.settings, rotiSinglePrice: Number(e.target.value) || 0 }
                      }))
                    }
                    className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#CFC3B8]">
                    {t.rotiBundleSizeLabel}
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    dir="ltr"
                    value={menu.settings.rotiBundleSize}
                    onChange={e =>
                      mutateMenu(prev => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          rotiBundleSize: Math.max(1, Math.floor(Number(e.target.value) || 1))
                        }
                      }))
                    }
                    className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#CFC3B8]">
                    {t.rotiBundlePriceLabel}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    dir="ltr"
                    value={menu.settings.rotiBundlePrice}
                    onChange={e =>
                      mutateMenu(prev => ({
                        ...prev,
                        settings: { ...prev.settings, rotiBundlePrice: Number(e.target.value) || 0 }
                      }))
                    }
                    className="w-full bg-[#1B1918] border border-[#FFF6E9]/15 rounded-xl px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={syncSharedPricesToItems}
                  className="px-5 py-2.5 rounded-xl btn-fire text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  {t.applySharedPrices}
                </button>
                {pricingNote && (
                  <span className="text-xs font-bold text-emerald-400">{pricingNote}</span>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ==================== TAB 4: HOME FEATURED ==================== */}
        {activeTab === 'featured' && (
          <section className="space-y-4">
            <div className="bg-[#272220] rounded-2xl p-5 border border-[#FFF6E9]/10">
              <h2 className="font-display text-xl font-bold">{t.featuredTitle}</h2>
              <p className="text-xs sm:text-sm text-[#CFC3B8] mt-1">{t.featuredDesc}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {menu.items
                .filter(i => !i.hidden)
                .map(item => {
                  const previewSrc = stagedPreviews[item.image] || item.image;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        mutateMenu(prev => ({
                          ...prev,
                          items: prev.items.map(i =>
                            i.id === item.id ? { ...i, featured: !i.featured } : i
                          )
                        }))
                      }
                      className={`p-3 rounded-2xl border flex items-center gap-3 text-start transition-all cursor-pointer ${
                        item.featured
                          ? 'bg-[#272220] border-[#F2B32B] shadow-md'
                          : 'bg-[#272220]/50 border-[#FFF6E9]/10 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="w-14 h-12 rounded-xl overflow-hidden bg-[#1B1918] shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={previewSrc} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm truncate">
                          {lang === 'ar' ? item.name.ar : item.name.en}
                        </p>
                        <p className="text-[11px] text-[#CFC3B8] truncate">
                          {lang === 'ar' ? item.name.en : item.name.ar}
                        </p>
                      </div>
                      <Star
                        className={`w-5 h-5 shrink-0 ${
                          item.featured ? 'text-[#F2B32B] fill-[#F2B32B]' : 'text-[#CFC3B8]/40'
                        }`}
                      />
                    </button>
                  );
                })}
            </div>
          </section>
        )}
      </main>

      {/* PRODUCT EDITOR MODAL */}
      {editingItem !== undefined && (
        <ProductEditorModal
          lang={lang}
          menu={menu}
          initialItem={editingItem}
          stagedPreviews={stagedPreviews}
          onStageImage={handleStageImage}
          onSave={handleSaveItem}
          onClose={() => setEditingItem(undefined)}
        />
      )}

      {/* DELETE PRODUCT CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-sm w-full bg-[#272220] border border-[#D7261E]/50 rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold">{t.deleteProductTitle}</h3>
            <p className="text-sm text-[#CFC3B8]">
              {t.deleteProductBody}
              <strong className="block text-[#FFF6E9] mt-2">
                {deleteTarget.name.ar} / {deleteTarget.name.en}
              </strong>
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#1B1918] border border-[#FFF6E9]/15 text-xs font-bold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={confirmDeleteItem}
                className="px-4 py-2 rounded-xl bg-[#D7261E] hover:bg-red-600 text-white text-xs font-extrabold cursor-pointer"
              >
                {t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESTORE PREVIOUS VERSION CONFIRMATION MODAL */}
      {showRestoreModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowRestoreModal(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-sm w-full bg-[#272220] border border-[#F2B32B]/50 rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold text-[#F2B32B]">
              {t.restoreConfirmTitle}
            </h3>
            <p className="text-sm text-[#CFC3B8]">{t.restoreConfirmBody}</p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowRestoreModal(false)}
                className="px-4 py-2 rounded-xl bg-[#1B1918] border border-[#FFF6E9]/15 text-xs font-bold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleRestore}
                className="px-4 py-2 rounded-xl btn-fire text-xs font-extrabold cursor-pointer"
              >
                {t.restorePrevious}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
