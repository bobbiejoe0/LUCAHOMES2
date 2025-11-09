import React, { useState } from 'react';
import { X, Calendar, Users, ShoppingCart, CreditCard } from 'lucide-react';
import type { PublicProperty } from '../lib/api';
import { useBooking, BookingItem } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';

interface BookingModalProps {
  property: PublicProperty;
  onClose: () => void;
  onCartClick?: () => void;
}

export default function BookingModal({ property, onClose, onCartClick }: BookingModalProps) {
  const { addToCart, isInCart } = useBooking();
  const { isAuthenticated, setShowAuthModal } = useAuth();
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 0;
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const unitLabel = property.display_price_label || 'night';
  const unitCount = unitLabel === 'full' ? 1 : calculateNights();
  const unitPrice = Number(property.display_price ?? property.price_per_night ?? 0);

  const calculateTotal = () => {
    const baseAmount = unitCount * unitPrice;
    const cleaningFee = 75;
    const serviceFee = 45;
    return baseAmount + cleaningFee + serviceFee;
  };

  const isValidBooking = () => {
    if (unitLabel === 'full') {
      return guests > 0;
    }
    return checkInDate && checkOutDate && calculateNights() > 0 && guests > 0;
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    if (!isValidBooking()) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const bookingItem: BookingItem = {
      id: `${property.id}-${Date.now()}`,
      property,
      checkInDate: unitLabel === 'full' ? (checkInDate || todayStr) : checkInDate,
      checkOutDate: unitLabel === 'full' ? (checkOutDate || todayStr) : checkOutDate,
      guests,
      totalNights: unitLabel === 'full' ? 1 : calculateNights(),
      totalAmount: calculateTotal(),
    };

    addToCart(bookingItem);
    onClose();
    if (onCartClick) onCartClick();
  };

  const handleBookNow = () => {
    if (!isValidBooking()) return;
    setShowConfirmation(true);
  };

  const confirmBooking = () => {
    setLoading(true);
    // Simulate booking process
    setTimeout(() => {
      setLoading(false);
      setShowConfirmation(false);
      onClose();
      alert('Booking confirmed! You will receive a confirmation email shortly.');
    }, 2000);
  };

  const today = new Date().toISOString().split('T')[0];
  const minCheckOut = checkInDate || today;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-4 sm:p-6">
          {!showConfirmation ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Book Your Stay</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors touch-manipulation"
                >
                  <X size={20} className="text-gray-600" />
                </button>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {/* Property Info */}
                <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                  <img
                    src={property.image_url}
                    alt={property.title}
                    className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-sm sm:text-base truncate">{property.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-600 truncate">{property.location}</p>
                    <p className="text-xs sm:text-sm font-medium">
                      {unitLabel === 'full' ? `₦${unitPrice} total` : `₦${unitPrice}/${unitLabel}`}
                    </p>
                  </div>
                </div>

                {/* Date Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                      <Calendar size={14} className="inline mr-1 sm:w-4 sm:h-4" />
                      Check-in
                    </label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      min={today}
                      className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                      <Calendar size={14} className="inline mr-1 sm:w-4 sm:h-4" />
                      Check-out
                    </label>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      min={minCheckOut}
                      className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    />
                  </div>
                </div>

                {/* Guests */}
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    <Users size={14} className="inline mr-1 sm:w-4 sm:h-4" />
                    Guests
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                  >
                    {Array.from({ length: property.max_guests || 8 }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>
                        {num} guest{num > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Breakdown */}
                {isValidBooking() && (
                  <div className="bg-gray-50 p-3 sm:p-4 rounded-lg space-y-1.5 sm:space-y-2">
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>
                        {unitLabel === 'full'
                          ? `₦${unitPrice} total`
                          : `₦${unitPrice} x ${unitCount} ${unitLabel === 'day' ? 'days' : 'nights'}`}
                      </span>
                      <span>₦{unitPrice * unitCount}</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>Cleaning fee</span>
                      <span>₦75</span>
                    </div>
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>Service fee</span>
                      <span>₦45</span>
                    </div>
                    <div className="border-t pt-1.5 sm:pt-2 flex justify-between font-semibold text-sm sm:text-base">
                      <span>Total</span>
                      <span>₦{calculateTotal()}</span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-3">
                  <button
                    onClick={handleAddToCart}
                    disabled={!isValidBooking() || loading}
                    className="flex items-center justify-center gap-2 py-3 px-4 border-2 border-rose-500 text-rose-600 rounded-lg hover:bg-rose-50 active:bg-rose-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-base shadow-sm hover:shadow-md touch-manipulation"
                  >
                    <ShoppingCart size={16} className="" />
                    {isInCart(property.id) ? 'Update Cart' : 'Add to Cart'}
                  </button>
                  <button
                    onClick={handleBookNow}
                    disabled={!isValidBooking() || loading}
                    className="flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-rose-600 to-rose-700 text-white rounded-lg hover:from-rose-700 hover:to-rose-800 active:from-rose-800 active:to-rose-900 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-base shadow-md hover:shadow-lg touch-manipulation"
                  >
                    <CreditCard size={16} className="" />
                    Book Now
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Confirmation Screen */
            <div className="text-center">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-semibold">Confirm Booking</h2>
                <button
                  onClick={onClose}
                  className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition"
                >
                  <X size={18} className="sm:w-5 sm:h-5" />
                </button>
              </div>
              
              <div className="mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2">Ready to Proceed?</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                  {unitLabel === 'full'
                    ? `You're about to proceed with purchasing ${property.title}`
                    : `You're about to book ${unitCount} ${unitLabel === 'day' ? 'day(s)' : 'night(s)'} at ${property.title}`}
                </p>
                
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 text-left">
                  <div className="flex justify-between items-center mb-1.5 sm:mb-2 text-sm sm:text-base">
                    <span>Check-in:</span>
                    <span className="font-medium">{new Date(checkInDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center mb-1.5 sm:mb-2 text-sm sm:text-base">
                    <span>Check-out:</span>
                    <span className="font-medium">{new Date(checkOutDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center mb-1.5 sm:mb-2 text-sm sm:text-base">
                    <span>Guests:</span>
                    <span className="font-medium">{guests}</span>
                  </div>
                  <div className="border-t pt-1.5 sm:pt-2 flex justify-between items-center font-semibold text-sm sm:text-base">
                    <span>Total:</span>
                    <span>₦{calculateTotal()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="py-2.5 sm:py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm sm:text-base"
                >
                  Back
                </button>
                <button
                  onClick={confirmBooking}
                  disabled={loading}
                  className="py-2.5 sm:py-3 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {loading ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}