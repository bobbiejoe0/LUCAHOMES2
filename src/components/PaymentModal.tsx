import React, { useState } from 'react';
import { X, CreditCard, Lock, CheckCircle } from 'lucide-react';
import { useBooking, BookingFormData } from '../contexts/BookingContext';

interface PaymentModalProps {
  onClose: () => void;
  onSuccess: () => void;
  property?: any;
}

export default function PaymentModal({ onClose, onSuccess, property }: PaymentModalProps) {
  const { cartItems, getTotalAmount } = useBooking();
  const [formData, setFormData] = useState<BookingFormData>({
    userEmail: '',
    userName: '',
    userPhone: '',
    specialRequests: '',
  });
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
  });
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Determine mode: Buy Now (single property) vs Cart Checkout
  const isCartMode = !property;
  // Mock booking data for Buy Now flow
  const unitLabel = property?.display_price_label || 'night';
  const unitPrice = Number(property?.display_price ?? property?.price_per_night ?? 0);
  const mockBookingData = property ? {
    checkInDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    checkOutDate: new Date(Date.now() + 86400000 * 6).toISOString().split('T')[0], // 6 days later
    guests: 2,
    nights: unitLabel === 'full' ? 1 : 5,
    totalAmount: (unitLabel === 'full' ? unitPrice : unitPrice * 5) + 75 + 45
  } : null;

  const totalAmount = isCartMode ? Number(getTotalAmount()) : (mockBookingData ? mockBookingData.totalAmount : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing || completed) return;

    setProcessing(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    setProcessing(false);
    setCompleted(true);

    // Wait a moment to show success, then complete
    setTimeout(() => {
      onSuccess();
      setCompleted(false);
      setFormData({
        userEmail: '',
        userName: '',
        userPhone: '',
        specialRequests: '',
      });
      setPaymentData({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardholderName: '',
      });
    }, 2000);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  if (completed) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
        <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-md w-full p-6 sm:p-8 text-center shadow-2xl">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold mb-2">{isCartMode ? 'Order Request Received!' : 'Booking Request Received!'}</h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4">To finalize your {isCartMode ? 'purchase' : 'booking'}, continue on WhatsApp to discuss terms and inspection.</p>
          <a 
            href={`${`https://wa.me/` + String(((property && property.whatsapp_number) || import.meta.env.VITE_WHATSAPP_NUMBER || '+2348123456789')).replace(/\+/g, '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
              isCartMode
                ? `Hello, I'd like to book ${cartItems.length} item(s). Total: ₦${Number(totalAmount).toLocaleString()}. My name is ${formData.userName || 'N/A'}, phone ${formData.userPhone || 'N/A'}. Please share next steps for inspection.`
                : `Hello, I'd like to book ${property?.title || 'a property'} for ${mockBookingData?.nights || 1} ${unitLabel === 'day' ? 'day(s)' : unitLabel === 'night' ? 'night(s)' : 'total'}. Total: ₦${Number(totalAmount).toLocaleString()}. My name is ${formData.userName || 'N/A'}, phone ${formData.userPhone || 'N/A'}. Please share next steps for inspection.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-green-800 active:from-green-800 active:to-green-900 transition-all duration-200 shadow-md hover:shadow-lg touch-manipulation"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
            Contact via WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{isCartMode ? 'Checkout' : 'Complete Your Booking'}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors touch-manipulation"
              disabled={processing}
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Booking Summary */}
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
              <h3 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Booking Summary</h3>
              {isCartMode ? (
                cartItems.length === 0 ? (
                  <div className="text-sm text-gray-600">Your cart is empty.</div>
                ) : (
                  <div className="space-y-2">
                    {cartItems.map((item) => {
                      const label = item.property.display_price_label || 'night';
                      const count = label === 'full' ? 1 : item.totalNights;
                      const labelText = label === 'day' ? (count > 1 ? 'days' : 'day') : label === 'full' ? 'total' : (count > 1 ? 'nights' : 'night');
                      return (
                        <div key={item.id} className="flex justify-between items-center">
                          <div className="min-w-0">
                            <span className="text-xs sm:text-sm truncate block">{item.property.title}</span>
                            <span className="text-[11px] sm:text-xs text-gray-500">({count} {labelText})</span>
                          </div>
                          <span className="font-medium text-sm sm:text-base">₦{Number(item.totalAmount).toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="flex justify-between items-center mb-1.5 sm:mb-2">
                  <div>
                    <span className="text-xs sm:text-sm">{property?.title || 'Property'}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      ({mockBookingData?.nights || 1} {unitLabel === 'day' ? 'day(s)' : unitLabel === 'night' ? 'night(s)' : 'total'})
                    </span>
                  </div>
                  <span className="font-medium text-sm sm:text-base">₦{Number(totalAmount).toLocaleString()}</span>
                </div>
              )}
              <div className="border-t pt-1.5 sm:pt-2 mt-2 sm:mt-3 flex justify-between font-semibold text-sm sm:text-base">
                <span>Total</span>
                <span>₦{Number(totalAmount).toLocaleString()}</span>
              </div>
            </div>

            {/* Guest Information */}
            <div>
              <h3 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Guest Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.userName}
                    onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.userEmail}
                    onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.userPhone}
                    onChange={(e) => setFormData({ ...formData, userPhone: e.target.value })}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    Special Requests
                  </label>
                  <textarea
                    value={formData.specialRequests}
                    onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="Any special requests..."
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div>
              <h3 className="font-medium mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                <Lock size={14} className="sm:w-4 sm:h-4" />
                Payment Information
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    Cardholder Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentData.cardholderName}
                    onChange={(e) => setPaymentData({ ...paymentData, cardholderName: e.target.value })}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                    Card Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentData.cardNumber}
                    onChange={(e) => setPaymentData({ ...paymentData, cardNumber: formatCardNumber(e.target.value) })}
                    className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                      Expiry Date *
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentData.expiryDate}
                      onChange={(e) => setPaymentData({ ...paymentData, expiryDate: formatExpiryDate(e.target.value) })}
                      className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="MM/YY"
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                      CVV *
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentData.cvv}
                      onChange={(e) => setPaymentData({ ...paymentData, cvv: e.target.value.replace(/\D/g, '') })}
                      className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="123"
                      maxLength={4}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={processing}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-rose-600 to-rose-700 text-white rounded-lg hover:from-rose-700 hover:to-rose-800 active:from-rose-800 active:to-rose-900 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-base font-semibold shadow-md hover:shadow-lg touch-manipulation"
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing Payment...
                </>
              ) : (
                <>
                  <CreditCard size={16} className="" />
                  {isCartMode ? 'Complete Purchase' : `Complete ${unitLabel === 'full' ? 'Purchase' : 'Booking'}`} - ₦{Number(totalAmount).toLocaleString()}
                </>
              )}
            </button>
          </form>

          <div className="mt-3 sm:mt-4 text-center text-xs text-gray-500">
            <Lock size={10} className="sm:w-3 sm:h-3 inline mr-1" />
            This is a demo payment. No real charges will be made.
          </div>
        </div>
      </div>
    </div>
  );
}