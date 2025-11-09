import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { PublicProperty } from '../lib/api';

export interface BookingItem {
  id: string;
  property: PublicProperty;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  totalNights: number;
  totalAmount: number;
}

export interface BookingFormData {
  userEmail: string;
  userName: string;
  userPhone: string;
  specialRequests?: string;
}

interface BookingContextType {
  cartItems: BookingItem[];
  addToCart: (item: BookingItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
  getTotalItems: () => number;
  isInCart: (propertyId: string) => boolean;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};

interface BookingProviderProps {
  children: ReactNode;
}

export const BookingProvider: React.FC<BookingProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<BookingItem[]>([]);

  const addToCart = (item: BookingItem) => {
    setCartItems(prev => {
      // Remove existing item for the same property if exists
      const filtered = prev.filter(cartItem => cartItem.property.id !== item.property.id);
      return [...filtered, item];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalAmount = () => {
    return cartItems.reduce((total, item) => total + item.totalAmount, 0);
  };

  const getTotalItems = () => {
    return cartItems.length;
  };

  const isInCart = (propertyId: string) => {
    return cartItems.some(item => item.property.id === propertyId);
  };

  const value: BookingContextType = {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    getTotalAmount,
    getTotalItems,
    isInCart,
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};