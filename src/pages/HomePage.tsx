import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import FlyerPromo from '../components/FlyerPromo';
import PropertyCard from '../components/PropertyCard';
import CategoryFilter from '../components/CategoryFilter';
import PropertySection from '../components/PropertySection';

import CartModal from '../components/CartModal';
import PaymentModal from '../components/PaymentModal';
import ChatBot from '../components/ChatBot';
import { useBooking } from '../contexts/BookingContext';
import { useProperties } from '../contexts/PropertyContext';
import { MapPin, Calendar, Users, BadgeCheck } from 'lucide-react';

interface HomePageProps {
  onPropertyClick?: (propertyId: string) => void;
}

export default function HomePage({ onPropertyClick }: HomePageProps) {
  const [showCartModal, setShowCartModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const { getTotalItems } = useBooking();
  const { properties, loading } = useProperties();

  const getPropertiesByCategory = (category: string) => {
    return properties.filter((p) => p.category === category);
  };

  // Location query handling
  const locationParam = new URLSearchParams(window.location.search).get('location');
  const applyCategoryFilter = (list: typeof properties) =>
    selectedCategory === 'all'
      ? list
      : list.filter((p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase());
  const applyLocationFilter = (list: typeof properties) =>
    locationParam
      ? list.filter((p) => (p.location || '').toLowerCase().includes(decodeURIComponent(locationParam).toLowerCase()))
      : list;
  const filteredProperties = applyLocationFilter(applyCategoryFilter(properties));

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-light)] relative overflow-hidden">
      <div className="relative z-10 container-responsive">
        {/* Hero/banner (header excluded) */}
        <section className="relative">
          {/* Background gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-orange-400/20 to-blue-600/20"></div>
          {/* Decorative curve echo */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="absolute -bottom-6 left-0 right-0 w-full h-[60px] text-orange-500/20"
          >
            <path
              d="M790.5,93.1c-59.3-5.3-116.8-18-192.6-50c-29.6-12.7-76.9-31-100.5-35.9c-23.6-4.9-52.6-7.8-75.5-5.3
                  c-10.2,1.1-22.6,1.4-50.1,7.4c-27.2,6.3-58.2,16.6-79.4,24.7c-41.3,15.9-94.9,21.9-134,22.6C72,58.2,0,25.8,0,25.8V100h1000V65.3
                  c0,0-51.5,19.4-106.2,25.7C839.5,97,814.1,95.2,790.5,93.1z"
              fill="currentColor"
            />
          </svg>

          <div className="relative max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 pt-14 sm:pt-18 lg:pt-20 pb-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900">
                  Find your next property with a vibrant new look
                </h1>
                <p className="mt-2 text-sm sm:text-base lg:text-lg text-gray-700 max-w-xl">
                  Explore cars, apartments, boats, beach houses, building services, and furniture — all styled with our orange–blue brand.
                </p>
                <div className="mt-4 flex gap-3">
                  <a href="#main-content" className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-orange-500 to-blue-600 shadow hover:opacity-90 transition">
                    Browse listings
                  </a>
                  <button onClick={() => setShowCartModal(true)} className="px-4 py-2 rounded-lg border-2 border-orange-400 text-orange-600 hover:bg-orange-50 transition">
                    View cart ({getTotalItems()})
                  </button>
                </div>
              </div>
              <div className="relative">
                <div className="rounded-2xl bg-white shadow-md p-4 lg:p-5 border border-orange-100">
                  <div className="text-sm text-gray-700 mb-2 font-semibold">Quick search</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button className="px-3 py-2 rounded-lg bg-white border border-orange-200 text-orange-700 hover:bg-orange-50 transition">Where</button>
                    <button className="px-3 py-2 rounded-lg bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 transition">When</button>
                    <button className="px-3 py-2 rounded-lg bg-white border border-orange-200 text-orange-700 hover:bg-orange-50 transition">Who</button>
                  </div>
                  <div className="mt-3">
                    <button className="w-full bg-gradient-to-r from-orange-500 to-blue-600 text-white rounded-lg py-2.5 shadow hover:opacity-90 transition">Search</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services row under hero, matching Luca_homes style */}
        <section className="relative -mt-2 mb-4">
          {/* Curved wave bridging hero into content */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="absolute -top-6 left-0 right-0 w-full h-[60px] text-white"
          >
            <path
              d="M790.5,93.1c-59.3-5.3-116.8-18-192.6-50c-29.6-12.7-76.9-31-100.5-35.9c-23.6-4.9-52.6-7.8-75.5-5.3
                  c-10.2,1.1-22.6,1.4-50.1,7.4c-27.2,6.3-58.2,16.6-79.4,24.7c-41.3,15.9-94.9,21.9-134,22.6C72,58.2,0,25.8,0,25.8V100h1000V65.3
                  c0,0-51.5,19.4-106.2,25.7C839.5,97,814.1,95.2,790.5,93.1z"
              fill="currentColor"
            />
          </svg>
          <div className="relative max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12">
            <div className="rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 bg-gradient-to-r from-orange-50 to-blue-50 border border-orange-100">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="flex items-center gap-3 bg-white rounded-xl border border-orange-100 p-3 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">Where</div>
                    <div className="text-xs text-gray-600">Choose your location</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-white rounded-xl border border-blue-100 p-3 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">When</div>
                    <div className="text-xs text-gray-600">Pick dates</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-white rounded-xl border border-orange-100 p-3 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">Who</div>
                    <div className="text-xs text-gray-600">Guests or agents</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-white rounded-xl border border-blue-100 p-3 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                    <BadgeCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">Done</div>
                    <div className="text-xs text-gray-600">Get results instantly</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category filter (Luca_homes style) */}
        <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />

        <div className="max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 w-full">
          {/* Promo flyer retained */}
          <div className="pt-6 sm:pt-8 lg:pt-10">
            <FlyerPromo />
          </div>

          <main id="main-content" className="flex-1 pt-4 sm:pt-6 md:pt-8 lg:pt-10 pb-8 sm:pb-12 lg:pb-16">
            {loading ? (
              <div className="flex items-center justify-center min-h-[300px] sm:min-h-[400px] lg:min-h-[500px]">
                <div className="relative">
                  <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 lg:h-20 lg:w-20 border-4 border-slate-200 border-t-slate-600"></div>
                </div>
              </div>
            ) : (
              (() => {
                const locationFiltered = applyLocationFilter(properties);
                const categoriesOrdered = ['Car','Apartment','Boat','Beach House','Building & Selling','Furniture'];
                const sectionsToRender = selectedCategory === 'all' ? categoriesOrdered : [selectedCategory];
                const hasAny = sectionsToRender.some((cat) =>
                  locationFiltered.some((p) => (p.category || '').toLowerCase() === cat.toLowerCase())
                );

                if (!hasAny) {
                  return (
                    <div className="text-center py-16">
                      <h2 className="text-2xl font-semibold text-gray-900 mb-2">No listings found</h2>
                      <p className="text-gray-600">
                        Try adjusting the category or search by location from the header.
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-2">
                    {locationParam && (
                      <h3 className="text-sm text-gray-600">
                        Results for "{decodeURIComponent(locationParam)}"
                      </h3>
                    )}

                    {sectionsToRender.map((cat) => {
                      const items = locationFiltered.filter(
                        (p) => (p.category || '').toLowerCase() === cat.toLowerCase()
                      );
                      return (
                        <PropertySection
                          key={cat}
                          id={cat.toLowerCase().replace(/\s+/g, '-')}
                          title={cat}
                          properties={items}
                          onPropertyClick={onPropertyClick ? (pid) => onPropertyClick(pid) : undefined}
                        />
                      );
                    })}
                  </div>
                );
              })()
            )}
          </main>
        </div>
      </div>

      {showCartModal && (
        <CartModal
          isOpen={showCartModal}
          onClose={() => setShowCartModal(false)}
          onCheckout={() => {
            setShowCartModal(false);
            setShowPaymentModal(true);
          }}
        />
      )}

      {showPaymentModal && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => setShowPaymentModal(false)}
        />
      )}

      <div className="relative z-30">
        <ChatBot />
      </div>

      <div className="relative z-20 bg-white border-t border-slate-200 mt-8 sm:mt-12 lg:mt-16">
        <Footer />
      </div>
    </div>
  );
}
