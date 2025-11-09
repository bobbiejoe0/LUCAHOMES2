import { X, Star, MapPin, Users, Home, Bed, Bath, Wifi, Car, Coffee, Tv, Wind } from 'lucide-react';
import { Listing } from '../lib/supabase';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

type ListingDetailProps = {
  listing: Listing;
  onClose: () => void;
};

export default function ListingDetail({ listing, onClose }: ListingDetailProps) {
  const { user } = useAuth();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const amenityIcons: Record<string, any> = {
    wifi: Wifi,
    parking: Car,
    kitchen: Coffee,
    tv: Tv,
    ac: Wind,
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 0;
  };

  const nights = calculateNights();
  const totalPrice = nights * listing.price_per_night;

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert('Please log in to make a booking');
      return;
    }

    if (nights <= 0) {
      alert('Please select valid check-in and check-out dates');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from('bookings').insert({
        listing_id: listing.id,
        guest_id: user.id,
        check_in: checkIn,
        check_out: checkOut,
        guests: guests,
        total_price: totalPrice,
        status: 'pending',
      });

      if (error) throw error;

      setBookingSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      alert('Booking failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const images = listing.images.length > 0 ? listing.images : [
    'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1571468/pexels-photo-1571468.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=800',
  ];

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-semibold mb-2">{listing.title}</h1>

        <div className="flex items-center gap-4 mb-6 text-sm">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-semibold">4.9</span>
            <span className="text-gray-600">(128 reviews)</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600">
            <MapPin className="w-4 h-4" />
            <span>{listing.city}, {listing.state}, {listing.country}</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 rounded-xl overflow-hidden mb-8 h-96">
          <div className="col-span-2 row-span-2">
            <img
              src={images[0]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          </div>
          {images.slice(1, 5).map((img, idx) => (
            <div key={idx} className="aspect-square">
              <img
                src={img}
                alt={`${listing.title} ${idx + 2}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <div className="pb-8 border-b border-gray-200">
              <h2 className="text-2xl font-semibold mb-4">
                {listing.room_type} in {listing.city}
              </h2>
              <div className="flex items-center gap-4 text-gray-700">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{listing.guests} guests</span>
                </div>
                <div className="flex items-center gap-2">
                  <Home className="w-5 h-5" />
                  <span>{listing.bedrooms} bedrooms</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bed className="w-5 h-5" />
                  <span>{listing.beds} beds</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bath className="w-5 h-5" />
                  <span>{listing.bathrooms} baths</span>
                </div>
              </div>
            </div>

            <div className="py-8 border-b border-gray-200">
              <h3 className="text-xl font-semibold mb-4">About this place</h3>
              <p className="text-gray-700 leading-relaxed">{listing.description}</p>
            </div>

            <div className="py-8 border-b border-gray-200">
              <h3 className="text-xl font-semibold mb-6">What this place offers</h3>
              <div className="grid grid-cols-2 gap-4">
                {listing.amenities.map((amenity, idx) => {
                  const Icon = amenityIcons[amenity.toLowerCase()] || Wifi;
                  return (
                    <div key={idx} className="flex items-center gap-3">
                      <Icon className="w-6 h-6 text-gray-700" />
                      <span className="capitalize">{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="border border-gray-300 rounded-xl shadow-xl p-6 sticky top-24">
              {bookingSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">✓</span>
                  </div>
                  <h3 className="text-xl font-semibold text-green-600 mb-2">Booking Successful!</h3>
                  <p className="text-gray-600">You will receive a confirmation email shortly.</p>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <span className="text-2xl font-semibold">${listing.price_per_night}</span>
                    <span className="text-gray-600"> / night</span>
                  </div>

                  <form onSubmit={handleBooking} className="space-y-4">
                    <div className="border border-gray-300 rounded-lg overflow-hidden">
                      <div className="grid grid-cols-2 border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">
                          <label className="block text-xs font-semibold mb-1">CHECK-IN</label>
                          <input
                            type="date"
                            value={checkIn}
                            onChange={(e) => setCheckIn(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                            className="w-full text-sm border-none focus:outline-none"
                          />
                        </div>
                        <div className="p-3">
                          <label className="block text-xs font-semibold mb-1">CHECKOUT</label>
                          <input
                            type="date"
                            value={checkOut}
                            onChange={(e) => setCheckOut(e.target.value)}
                            min={checkIn || new Date().toISOString().split('T')[0]}
                            required
                            className="w-full text-sm border-none focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="p-3">
                        <label className="block text-xs font-semibold mb-1">GUESTS</label>
                        <select
                          value={guests}
                          onChange={(e) => setGuests(Number(e.target.value))}
                          className="w-full text-sm border-none focus:outline-none"
                        >
                          {Array.from({ length: listing.guests }, (_, i) => i + 1).map((num) => (
                            <option key={num} value={num}>
                              {num} {num === 1 ? 'guest' : 'guests'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !user}
                      className="w-full bg-gradient-to-r from-[#E61E4D] to-[#D70466] text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {loading ? 'Processing...' : user ? 'Reserve' : 'Log in to book'}
                    </button>

                    {nights > 0 && (
                      <div className="space-y-3 pt-4">
                        <div className="flex justify-between text-sm">
                          <span className="underline">${listing.price_per_night} x {nights} nights</span>
                          <span>${listing.price_per_night * nights}</span>
                        </div>
                        <div className="border-t border-gray-300 pt-3 flex justify-between font-semibold">
                          <span>Total</span>
                          <span>${totalPrice}</span>
                        </div>
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
