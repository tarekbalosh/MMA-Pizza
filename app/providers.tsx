'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  MenuDocument,
  MenuItem,
  CartEntry,
  CartOptions,
  defaultMenuDocument,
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
  menu: MenuDocument;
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

export function Providers({
  children,
  initialMenu
}: {
  children: React.ReactNode;
  initialMenu?: MenuDocument;
}) {
  const menu = initialMenu ?? defaultMenuDocument;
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

  // Hydrate cart and immediately drop any deleted, hidden, or sold-out items
  useEffect(() => {
    for (const oldKey of OLD_KEYS) {
      try {
        localStorage.removeItem(oldKey);
      } catch {
        // ignore storage errors
      }
    }
    const stored = readCart();
    const validOnly = stored.filter(entry => resolveEntry(entry, menu) !== null);
    if (validOnly.length !== stored.length) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(validOnly));
      } catch {
        // ignore storage errors
      }
    }
    if (validOnly.length) setCart(validOnly);
    hydrated.current = true;
  }, [menu]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      const validOnly = cart.filter(entry => resolveEntry(entry, menu) !== null);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validOnly));
    } catch (e) {
      console.error('Error saving cart', e);
    }
  }, [cart, menu]);

  const addToCart = useCallback(
    (options: CartOptions, quantity = 1) => {
      const resolved = resolveEntry(options, menu);
      if (!resolved) return; // Refuses deleted, hidden, or sold-out items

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

      if (toastTimer.current) clearTimeout(toastTimer.current);
      setCartToast({ id: Date.now(), menuItem: resolved, quantity: qtyToAdd });
      toastTimer.current = setTimeout(() => {
        setCartToast(null);
        toastTimer.current = null;
      }, 2800);
    },
    [menu]
  );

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

  // Resolve cart lines using CURRENT menu prices & drop unavailable items
  const lines: ResolvedCartLine[] = useMemo(
    () =>
      cart.flatMap(entry => {
        const menuItem = resolveEntry(entry, menu);
        if (!menuItem) return [];
        return [{ ...entry, key: entryKey(entry), menuItem }];
      }),
    [cart, menu]
  );

  const nonRotiTotal = lines
    .filter(l => !l.menuItem.isRoti)
    .reduce((sum, l) => sum + l.menuItem.price * l.quantity, 0);

  const totalRotiQty = lines
    .filter(l => l.menuItem.isRoti)
    .reduce((sum, l) => sum + l.quantity, 0);

  const rotiCalc = calculateRotiBundle(totalRotiQty, menu.settings);
  const rotiSummary: RotiBundleSummary = {
    totalRotiQty,
    ...rotiCalc
  };

  const totalCartPrice = nonRotiTotal + rotiCalc.bundleTotal;
  const totalCartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        menu,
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
