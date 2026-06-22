'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface CartItem {
  seatId: string;
  category: string;
  price: number;
  section: string;
  rowNum: string;
  seatNum: number;
}

interface CartContextType {
  concertId: string | null;
  items: CartItem[];
  bookingId: string | null;
  addToCart: (concertId: string, item: CartItem) => void;
  removeFromCart: (seatId: string) => void;
  setBookingId: (id: string | null) => void;
  clearCart: () => void;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [concertId, setConcertId] = useState<string | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [bookingId, setBookingIdState] = useState<string | null>(null);

  // Sync cart from session storage on mount
  useEffect(() => {
    const savedConcert = sessionStorage.getItem('cart_concert_id');
    const savedItems = sessionStorage.getItem('cart_items');
    const savedBooking = sessionStorage.getItem('cart_booking_id');

    Promise.resolve().then(() => {
      if (savedConcert) setConcertId(savedConcert);
      if (savedItems) setItems(JSON.parse(savedItems));
      if (savedBooking) setBookingIdState(savedBooking);
    });
  }, []);

  const addToCart = (targetConcertId: string, item: CartItem) => {
    // If selecting seats for a different concert, empty the cart first
    if (concertId !== targetConcertId) {
      setConcertId(targetConcertId);
      sessionStorage.setItem('cart_concert_id', targetConcertId);
      setItems([item]);
      sessionStorage.setItem('cart_items', JSON.stringify([item]));
    } else {
      // Check if already in cart
      if (items.some(i => i.seatId === item.seatId)) return;
      const updated = [...items, item];
      setItems(updated);
      sessionStorage.setItem('cart_items', JSON.stringify(updated));
    }
    // Clear any previous booking hold since cart modified
    setBookingId(null);
  };

  const removeFromCart = (seatId: string) => {
    const updated = items.filter(i => i.seatId !== seatId);
    setItems(updated);
    sessionStorage.setItem('cart_items', JSON.stringify(updated));
    if (updated.length === 0) {
      setConcertId(null);
      sessionStorage.removeItem('cart_concert_id');
    }
    setBookingId(null);
  };

  const setBookingId = (id: string | null) => {
    setBookingIdState(id);
    if (id) {
      sessionStorage.setItem('cart_booking_id', id);
    } else {
      sessionStorage.removeItem('cart_booking_id');
    }
  };

  const clearCart = () => {
    setConcertId(null);
    setItems([]);
    setBookingId(null);
    sessionStorage.removeItem('cart_concert_id');
    sessionStorage.removeItem('cart_items');
    sessionStorage.removeItem('cart_booking_id');
  };

  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <CartContext.Provider
      value={{
        concertId,
        items,
        bookingId,
        addToCart,
        removeFromCart,
        setBookingId,
        clearCart,
        totalPrice
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
