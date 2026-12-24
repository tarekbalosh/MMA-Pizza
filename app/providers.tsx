'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  MenuItem,
  CartEntry,
  CartOptions,
  entryKey,
  resolveEntry,
  calculateRotiBundle
} from '@/lib/menuData';

/** A cart line joined to the dish it points at, ready to render. */
export interface ResolvedCartLine extends CartEntry {
  key: string;
  menuItem: MenuItem;
}

export interface RotiBundleSummary {
  totalRotiQty: number;
  bundles: number;
  remainder: number;
  regularTotal: number;
  bundleTotal: number;
  discount: number;
}

export interface CartToast {
  id: number;
  menuItem: MenuItem;
  quantity: number;
}

interface AppContextType {
  cart: ResolvedCartLine[];
  addToCart: (options: CartOptions, quantity?: number) => void;
  updateQuantity: (key: string, amount: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  totalCartPrice: number;
  totalCartCount: number;
  rotiSummary: RotiBundleSummary;
  cartToast: CartToast | null;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'mma_pizza_cart_v3';
const OLD_KEYS = ['al_diwan_cart_v2', 'al_diwan_cart'];

function readCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartEntry =>
        typeof entry?.baseId === 'string' &&
        Number.isFinite(Number(entry?.quantity)) &&
        Number(entry?.quantity) > 0
    );
  } catch {
    return [];
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartToast, setCartToast] = useState<CartToast | null>(null);

  const hydrated = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
      toastTimer.current = null;
    }
    setCartToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    // Purge legacy cart keys from the discontinued menu
    for (const oldKey of OLD_KEYS) {
      try {
        localStorage.removeItem(oldKey);
      } catch {
        // ignore storage errors
      }
    }
    const stored = readCart();
    if (stored.length) setCart(stored);
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Error saving cart', e);
    }
  }, [cart]);

  const addToCart = useCallback((options: CartOptions, quantity = 1) => {
    const qtyToAdd = Math.max(1, Math.floor(quantity));
    const key = entryKey(options);
    setCart(prev => {
      const existing = prev.find(entry => entryKey(entry) === key);
      if (existing) {
        return prev.map(entry =>
          entryKey(entry) === key
            ? { ...entry, quantity: entry.quantity + qtyToAdd }
            : entry
        );
      }
      return [...prev, { ...options, quantity: qtyToAdd }];
    });

    const resolved = resolveEntry(options);
    if (resolved) {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      setCartToast({ id: Date.now(), menuItem: resolved, quantity: qtyToAdd });
      toastTimer.current = setTimeout(() => {
        setCartToast(null);
        toastTimer.current = null;
      }, 2800);
    }
  }, []);

  const updateQuantity = useCallback((key: string, amount: number) => {
    setCart(prev =>
      prev
        .map(entry => {
          if (entryKey(entry) !== key) return entry;
          const quantity = entry.quantity + amount;
          return quantity > 0 ? { ...entry, quantity } : null;
        })
        .filter((entry): entry is CartEntry => entry !== null)
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const lines: ResolvedCartLine[] = cart.flatMap(entry => {
    const menuItem = resolveEntry(entry);
    if (!menuItem) return [];
    return [{ ...entry, key: entryKey(entry), menuItem }];
  });

  const nonRotiTotal = lines
    .filter(l => !l.menuItem.isRoti)
    .reduce((sum, l) => sum + l.menuItem.price * l.quantity, 0);

  const totalRotiQty = lines
    .filter(l => l.menuItem.isRoti)
    .reduce((sum, l) => sum + l.quantity, 0);

  const rotiCalc = calculateRotiBundle(totalRotiQty);
  const rotiSummary: RotiBundleSummary = {
    totalRotiQty,
    ...rotiCalc
  };

  const totalCartPrice = nonRotiTotal + rotiCalc.bundleTotal;
  const totalCartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        cart: lines,
        addToCart,
        updateQuantity,
        clearCart,
        cartOpen,
        setCartOpen,
        totalCartPrice,
        totalCartCount,
        rotiSummary,
        cartToast,
        dismissToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider / Providers');
  }
  return context;
}
