import React, { useState } from 'react';
import { X, MessageCircle } from 'lucide-react';
import type { PublicProperty } from '../lib/api';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: PublicProperty;
  userDetails?: {
    name: string;
    email: string;
    phone: string;
    message: string;
  };
  // Passed from PropertyDetailPage for future use (editing details inside modal)
  setUserDetails?: (updater: any) => void;
}

const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  property,
  userDetails
}) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  if (!isOpen) return null;

  const handleWhatsAppRedirect = () => {
    setIsRedirecting(true);
    
    // Resolve WhatsApp number: prefer property.whatsapp_number, then env fallback, then default
    const rawNumber = property.whatsapp_number || import.meta.env.VITE_WHATSAPP_NUMBER || '+2348123456789';
    const whatsappNumber = String(rawNumber).replace(/\+/g, '').replace(/[^0-9]/g, '');
    
    // Create message with user details and property info
    const unitLabel = property.display_price_label || 'night';
    const unitPrice = Number(property.display_price ?? property.price_per_night ?? 0);
    const message = `Hello! I'm interested in the property: ${property.title}
    
Price: ₦${unitPrice}/${unitLabel}

My Details:
Name: ${userDetails?.name || 'Not provided'}
Email: ${userDetails?.email || 'Not provided'}
Phone: ${userDetails?.phone || 'Not provided'}
Message: ${userDetails?.message || 'I would like to buy this property. Please contact me to negotiate and arrange an inspection.'}

Looking forward to hearing from you!`;

    // Encode the message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Create WhatsApp URL
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');
    
    // Close modal after a short delay
    setTimeout(() => {
      setIsRedirecting(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Chat with us</h2>
          <p className="text-gray-600 text-sm">
            We'll connect you directly to our WhatsApp for instant communication about your property inquiry.
          </p>
        </div>

        {/* Property Info */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-gray-900 mb-1">Property:</h3>
          <p className="text-sm text-gray-600 mb-2">{property.title}</p>
          <p className="text-sm font-medium text-gray-900">₦{Number(property.display_price ?? property.price_per_night ?? 0)}/{property.display_price_label || 'night'}</p>
        </div>

        {/* User Details Preview */}
        {userDetails && (
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Your Details:</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Name:</span> {userDetails.name}</p>
              <p><span className="font-medium">Email:</span> {userDetails.email}</p>
              <p><span className="font-medium">Phone:</span> {userDetails.phone}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleWhatsAppRedirect}
            disabled={isRedirecting}
            className="w-full bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isRedirecting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Redirecting to WhatsApp...
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5" />
                Open WhatsApp Chat
              </>
            )}
          </button>
          
          <button
            onClick={onClose}
            className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>

        {/* Note */}
        <p className="text-xs text-gray-500 text-center mt-4">
          This will open WhatsApp with a pre-filled message containing your inquiry details.
        </p>
      </div>
    </div>
  );
};

export default WhatsAppModal;