'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { MenuItem, CartItem } from '@/lib/menuData';

interface AppContextType {
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  updateQuantity: (itemId: string, amount: number) => void;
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

export function Providers({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState('');

  // Hydrate cart from localStorage on mount (safe for client-side)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('al_diwan_cart');
      if (stored) {
        const timer = setTimeout(() => {
          setCart(JSON.parse(stored));
        }, 0);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.error('Error loading cart', e);
    }
  }, []);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('al_diwan_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Error saving cart', e);
    }
  }, [cart]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (itemId: string, amount: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.menuItem.id === itemId) {
          const newQty = item.quantity + amount;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter((item): item is CartItem => item !== null);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider value={{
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
