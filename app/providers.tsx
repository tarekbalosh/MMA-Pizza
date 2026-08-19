'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  MenuItem,
  CartEntry,
  CartOptions,
  entryKey,
  resolveEntry,
  parseLegacyId
} from '@/lib/menuData';

/** A cart line joined to the dish it points at, ready to render. */
export interface ResolvedCartLine extends CartEntry {
  key: string;
  menuItem: MenuItem;
}

interface AppContextType {
  cart: ResolvedCartLine[];
  addToCart: (options: CartOptions) => void;
  updateQuantity: (key: string, amount: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  totalCartPrice: number;
  totalCartCount: number;
  reservationOpen: boolean;
  setReservationOpen: (open: boolean) => void;
  reservationSuccess: boolean;
  setReservationSuccess: (success: boolean) => void;
  bookingCode: string;
  setBookingCode: (code: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'al_diwan_cart_v2';
const LEGACY_KEY = 'al_diwan_cart';

/**
 * Older builds stored the whole MenuItem object (with its Arabic name baked in)
 * under `al_diwan_cart`. Convert those lines to option-only entries so a guest
 * who filled a cart before this release keeps it.
 */
function readLegacyCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const migrated: CartEntry[] = [];
    for (const line of parsed) {
      const id = line?.menuItem?.id;
      const quantity = Number(line?.quantity);
      if (typeof id !== 'string' || !Number.isFinite(quantity) || quantity < 1) continue;
      const options = parseLegacyId(id);
      if (options) migrated.push({ ...options, quantity });
    }
    return migrated;
  } catch {
    return [];
  }
}

function readCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return readLegacyCart();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartEntry =>
        typeof entry?.baseId === 'string' && Number(entry?.quantity) > 0
    );
  } catch {
    return [];
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState('');

  /**
   * Guards the write-back effect. Without it the effect fires once on mount
   * with the empty initial state and blanks a stored cart before it has been
   * read — which would also empty the cart on every language switch, since the
   * locale segment remounts this provider.
   */
  const hydrated = useRef(false);

  // Restore on mount. Server and first client render both start empty, so no
  // markup differs between them and hydration stays clean.
  useEffect(() => {
    const stored = readCart();
    if (stored.length) setCart(stored);
    hydrated.current = true;
  }, []);

  // Persist, but never before the restore above has run.
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      localStorage.removeItem(LEGACY_KEY);
    } catch (e) {
      console.error('Error saving cart', e);
    }
  }, [cart]);

  const addToCart = useCallback((options: CartOptions) => {
    const key = entryKey(options);
    setCart(prev => {
      const existing = prev.find(entry => entryKey(entry) === key);
      if (existing) {
        return prev.map(entry =>
          entryKey(entry) === key ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { ...options, quantity: 1 }];
    });
    setCartOpen(true);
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

  // Dish names are looked up here, not stored, so the drawer follows the
  // active locale. Lines whose dish has left the menu simply drop out.
  const lines: ResolvedCartLine[] = cart.flatMap(entry => {
    const menuItem = resolveEntry(entry);
    if (!menuItem) return [];
    return [{ ...entry, key: entryKey(entry), menuItem }];
  });

  const totalCartPrice = lines.reduce((sum, l) => sum + l.menuItem.price * l.quantity, 0);
  const totalCartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <AppContext.Provider value={{
      cart: lines,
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
    }}>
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
