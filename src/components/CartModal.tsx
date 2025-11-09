import React from 'react';
import { X, Trash2, Calendar, Users, CreditCard } from 'lucide-react';
import { useBooking } from '../contexts/BookingContext';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export default function CartModal({ isOpen, onClose, onCheckout }: CartModalProps) {
  const { cartItems, removeFromCart, getTotalAmount, clearCart } = useBooking();

  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Your Cart ({cartItems.length})</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors touch-manipulation"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <CreditCard size={20} className="sm:w-6 sm:h-6 text-gray-400" />
              </div>
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
              <p className="text-sm sm:text-base text-gray-500">Add some properties to get started!</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="border rounded-lg p-3 sm:p-4">
                    <div className="flex gap-3 sm:gap-4">
                      <img
                        src={item.property.image_url}
                        alt={item.property.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="min-w-0 flex-1">
                            <h3 className="font-medium text-sm sm:text-base truncate">{item.property.title}</h3>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">{item.property.location}</p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1 hover:bg-gray-100 rounded-full transition text-gray-400 hover:text-red-500 flex-shrink-0 ml-2"
                          >
                            <Trash2 size={14} className="sm:w-4 sm:h-4" />
                          </button>
                        </div>
                        
                        <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} className="sm:w-3.5 sm:h-3.5" />
                            <span className="truncate">{formatDate(item.checkInDate)} - {formatDate(item.checkOutDate)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users size={12} className="sm:w-3.5 sm:h-3.5" />
                            <span>{item.guests} guest{item.guests > 1 ? 's' : ''}</span>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs sm:text-sm text-gray-600">
                            {(item.property.display_price_label === 'full' ? 1 : item.totalNights)} {item.property.display_price_label === 'day' ? (item.totalNights > 1 ? 'days' : 'day') : item.property.display_price_label === 'full' ? 'total' : (item.totalNights > 1 ? 'nights' : 'night')}
                          </span>
                          <span className="font-semibold text-sm sm:text-base">₦{Number(item.totalAmount).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 sm:pt-4">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <span className="text-base sm:text-lg font-semibold">Total: ₦{Number(getTotalAmount()).toLocaleString()}</span>
                  <button
                    onClick={clearCart}
                    className="text-xs sm:text-sm text-gray-500 hover:text-red-500 transition"
                  >
                    Clear all
                  </button>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={onClose}
                    className="py-3 px-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 text-base font-semibold shadow-sm hover:shadow-md touch-manipulation"
                  >
                    Continue Shopping
                  </button>
                  <button
                    onClick={onCheckout}
                    className="py-3 px-4 bg-gradient-to-r from-rose-600 to-rose-700 text-white rounded-lg hover:from-rose-700 hover:to-rose-800 active:from-rose-800 active:to-rose-900 transition-all duration-200 text-base font-semibold shadow-md hover:shadow-lg touch-manipulation"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}