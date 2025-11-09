import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Heart } from 'lucide-react';
import { FaLayerGroup, FaCarSide, FaBuilding, FaShip, FaUmbrellaBeach, FaHammer, FaCouch } from 'react-icons/fa';
import type { PublicProperty } from '../lib/api';
import { useProperties } from '../contexts/PropertyContext';

// Inline Category Filter
const categories = [
  { id: 'all', name: 'All', icon: FaLayerGroup },
  { id: 'Car', name: 'Car', icon: FaCarSide },
  { id: 'Apartment', name: 'Apartment', icon: FaBuilding },
  { id: 'Boat', name: 'Boat', icon: FaShip },
  { id: 'Beach House', name: 'Beach House', icon: FaUmbrellaBeach },
  { id: 'Building & Selling', name: 'Building & Selling', icon: FaHammer },
  { id: 'Furniture', name: 'Furniture', icon: FaCouch },
];

type CategoryFilterInlineProps = {
  selected: string;
  onSelect: (category: string) => void;
};

function CategoryFilterInline({ selected, onSelect }: CategoryFilterInlineProps) {
  return (
    <div className="border-b border-gray-200 bg-white sticky top-20 z-40">
      <div className="max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center gap-6 sm:gap-8 py-3 sm:py-4 overflow-x-auto scrollbar-hide">
          {categories.map((category) => {
            const Icon = category.icon;
            const isSelected = selected === category.id;
            return (
              <button
                key={category.id}
                onClick={() => onSelect(category.id)}
                className={`flex flex-col items-center gap-2 pb-2 border-b-2 transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-orange-600 hover:border-orange-300'
                }`}
              >
                <Icon size={22} className="text-current" />
                <span className="text-xs font-medium">{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Inline Property Card
interface PropertyCardInlineProps {
  property: PublicProperty;
  onClick?: () => void;
}

function PropertyCardInline({ property, onClick }: PropertyCardInlineProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  return (
    <div 
      className="flex-shrink-0 cursor-pointer group w-full rounded-2xl p-2 bg-white shadow hover:shadow-md transition-transform duration-200"
      onClick={onClick}
    >
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-1.5 sm:mb-2">
        {property.status && property.status !== 'available' && (
          <div className={`absolute top-2 left-2 z-20 px-2 py-1 rounded-md text-xs font-semibold text-white shadow-lg ${
            property.status === 'sold_out' 
              ? 'bg-red-500 bg-opacity-90' 
              : property.status === 'booked' 
              ? 'bg-yellow-500 bg-opacity-90' 
              : ''
          }`}>
            {property.status === 'sold_out' ? 'SOLD OUT' : property.status === 'booked' ? 'BOOKED' : ''}
          </div>
        )}
        <button 
          className="absolute top-1.5 right-1.5 z-10 p-0.5 sm:p-1 bg-white bg-opacity-70 hover:bg-opacity-90 rounded-full transition-colors"
          aria-label="Add to wishlist"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
        >
          <Heart 
            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[1.5px] transition-colors ${
              isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-700 hover:text-rose-500'
            }`} 
          />
        </button>
        <img
          src={property.image_url}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="space-y-0.5 sm:space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-slate-900 text-[10px] sm:text-xs truncate pr-2">
            {property.location}
          </h3>
          {property.rating > 0 ? (
            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
              <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-current text-[var(--secondary-color)]" />
              <span className="text-[9px] sm:text-[10px] font-medium">
                {property.rating.toFixed(1)}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
              <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-[var(--secondary-color)]" />
              <span className="text-[9px] sm:text-[10px] font-medium">New</span>
            </div>
          )}
        </div>
        <p className="text-gray-500 text-[9px] sm:text-[10px] truncate">{property.title}</p>
        <p className="text-gray-500 text-[9px] sm:text-[10px]">{property.total_reviews > 0 ? `${property.total_reviews} reviews` : ''}</p>
        <p className="text-[9px] sm:text-[10px] mt-1">
          <span className="font-semibold text-slate-900">{Number((property as any).display_price ?? property.price_per_night ?? 0).toLocaleString()}</span>
          {(property as any).display_price_label && (
            <span className="text-gray-500"> {(property as any).display_price_label}</span>
          )}
        </p>
        {property.category === 'Land' && property.land_dimensions && (
          <p className="text-gray-500 text-[9px] sm:text-[10px]">Size: {property.land_dimensions}</p>
        )}
      </div>
    </div>
  );
}

// Inline Property Section
import { useRef, useEffect } from 'react';

interface PropertySectionInlineProps {
  id?: string;
  title?: string;
  showTitle?: boolean;
  properties: PublicProperty[];
  onPropertyClick?: (propertyId: string) => void;
}

function PropertySectionInline({ id, title, showTitle = true, properties, onPropertyClick }: PropertySectionInlineProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftButton, setShowLeftButton] = useState(false);
  const [showRightButton, setShowRightButton] = useState(true);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [properties]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftButton(scrollLeft > 0);
      setShowRightButton(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  if (properties.length === 0) return null;

  return (
    <section id={id} className="relative py-1 sm:py-2 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="relative z-10">
        {showTitle && title && (
          <div className="mb-2 sm:mb-2">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">{title}</h2>
          </div>
        )}
        <div className="relative">
          {showLeftButton && (
            <button onClick={() => scroll('left')} className="absolute left-0 top-1/2 -translate-y-1/2 z-20" aria-label="Scroll left">
              <div className="relative">
                <div className="relative bg-gradient-to-r from-orange-500 to-blue-600 text-white rounded-2xl shadow p-3 hover:opacity-90 transition">
                  <ChevronLeft className="w-6 h-6" strokeWidth={2.5} />
                </div>
              </div>
            </button>
          )}
          <div 
            ref={scrollContainerRef}
            className="flex overflow-x-auto overflow-y-hidden gap-3 sm:gap-4 lg:gap-5 pb-2 scrollbar-hide scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            onScroll={checkScroll}
          >
            {showLeftButton && (<div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-orange-100 via-transparent to-transparent z-10 pointer-events-none"></div>)}
            {properties.map((property, index) => (
              <div key={property.id} className="flex-shrink-0 w-[220px] sm:w-[240px] md:w-[260px] lg:w-[280px] transform transition-all duration-500 hover:scale-[1.02]" style={{ animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both` }}>
                <PropertyCardInline property={property} onClick={() => onPropertyClick && onPropertyClick(property.id)} />
              </div>
            ))}
            {showRightButton && (<div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-blue-100 via-transparent to-transparent z-10 pointer-events-none"></div>)}
          </div>
          {showRightButton && (
            <button onClick={() => scroll('right')} className="absolute right-0 top-1/2 -translate-y-1/2 z-20" aria-label="Scroll right">
              <div className="relative">
                <div className="relative bg-gradient-to-r from-orange-500 to-blue-600 text-white rounded-2xl shadow p-3 hover:opacity-90 transition">
                  <ChevronRight className="w-6 h-6" strokeWidth={2.5} />
                </div>
              </div>
            </button>
          )}
        </div>
      </div>
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
}

// Inline Flyer Promo
import React, { useEffect as useEffectReact, useState as useStateReact } from 'react';
import { Phone, ListChecks, ClipboardCheck, BadgeCheck } from 'lucide-react';

interface FlyerPromoProps {
  imageSrc?: string;
  title?: string;
  subtitle?: string;
  rightImageSrc?: string;
  hideLeft?: boolean;
  slideshowImages?: string[];
  slideIntervalMs?: number;
  transitionType?: 'fade' | 'slide' | 'zoom' | 'dissolve';
}

function FlyerPromoInline({
  imageSrc = '/luca-testing/apartment/PHOTO-2025-10-05-14-14-42.jpg',
  title = 'Find it. Love it. Lease it.',
  subtitle = 'Apartments, Boats, Cars, Beach Houses  we help you locate and lease.',
  rightImageSrc = '/luca-testing/apartment/PHOTO-2025-10-05-14-14-42.jpg',
  hideLeft = false,
  slideshowImages = [
    '/Luca home testing/property-1760269666526-0-download.jpg',
    '/Luca home testing/property-1760348132557-0-IMG_1968.jpeg',
    '/Luca home testing/property-1760382987186-0-IMG_1945.jpeg',
    '/Luca home testing/property-1760876413687-0-IMG_4766.jpeg',
    '/Luca home testing/property-1760877671549-0-e32ad3b1-896e-48fa-b01b-890425cb570c.jpeg',
    '/Luca home testing/property-1760879423629-0-83d14fb4-e4b4-46b3-b059-31d3b7853dff.jpeg',
    '/Luca home testing/property-1760879752776-0-IMG_4777.jpeg',
    '/luca-testing/apartment/PHOTO-2025-10-05-14-14-42.jpg',
    '/luca-testing/apartment/PHOTO-2025-10-05-14-14-43.jpg',
  ],
  slideIntervalMs = 4000,
  transitionType = 'dissolve',
}: FlyerPromoProps) {
  const images = (slideshowImages && slideshowImages.length > 0) ? slideshowImages : [imageSrc];
  const [current, setCurrent] = useStateReact(0);
  const [next, setNext] = useStateReact(1);
  const [transitioning, setTransitioning] = useStateReact(false);
  const [transitionClass, setTransitionClass] = useStateReact('');

  const getTransitionClass = (type: string, isActive: boolean) => {
    switch (type) {
      case 'fade':
        return isActive ? 'opacity-100' : 'opacity-0';
      case 'slide':
        return isActive ? 'translate-x-0' : 'translate-x-full';
      case 'zoom':
        return isActive ? 'scale-100 opacity-100' : 'scale-110 opacity-0';
      case 'dissolve':
      default:
        return isActive ? 'opacity-100 blur-0' : 'opacity-0 blur-sm';
    }
  };

  useEffectReact(() => {
    setTransitionClass(getTransitionClass(transitionType, true));
    const timer = setInterval(() => {
      setTransitioning(true);
      setTransitionClass(getTransitionClass(transitionType, false));
      setTimeout(() => {
        const nextIndex = (current + 1) % images.length;
        setCurrent(nextIndex);
        setNext((nextIndex + 1) % images.length);
        setTimeout(() => {
          setTransitionClass(getTransitionClass(transitionType, true));
          setTransitioning(false);
        }, 50);
      }, 600);
    }, slideIntervalMs);
    return () => clearInterval(timer);
  }, [current, images.length, slideIntervalMs, transitionType]);

  return (
    <section className="mt-4 sm:mt-6">
      <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg p-[2px] bg-gradient-to-r from-orange-500 to-blue-600">
        <div className="p-3 sm:p-4 md:p-6 bg-white rounded-xl sm:rounded-2xl">
          <div className={hideLeft ? 'grid grid-cols-1' : 'grid grid-cols-1 md:grid-cols-2'}>
            {!hideLeft && (
              <div className="relative overflow-hidden">
                <div className="relative w-full h-full min-h-[240px] md:min-h-[360px]">
                  <img
                    src={images[current]}
                    alt="Promo Flyer"
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out ${transitionClass}`}
                    onError={() => { setCurrent((i) => (i + 1) % images.length); }}
                  />
                  {!transitioning && (
                    <img
                      src={images[next]}
                      alt="Next Promo"
                      className="hidden"
                      onError={() => { setNext((next + 1) % images.length); }}
                    />
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/20 to-transparent"></div>
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-2 shadow">
                  <div className="text-xs sm:text-sm font-semibold text-gray-900">Find it. Love it. Lease it.</div>
                </div>
              </div>
            )}
            <div className="p-4 sm:p-6 md:p-8">
              <div className="mb-3 sm:mb-4">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-800 to-slate-900 bg-clip-text text-transparent">{title}</h2>
                <p className="text-sm sm:text-base text-gray-600 mt-1">{subtitle}</p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Contact Us</div>
                    <div className="text-sm text-gray-600">Tell us what you're looking for and we'll start the search.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                    <ListChecks className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Review List</div>
                    <div className="text-sm text-gray-600">Browse curated options that match your taste and budget.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Application</div>
                    <div className="text-sm text-gray-600">Tour places, pick your favorite, and complete booking/buy steps.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                    <BadgeCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Claim Rebate</div>
                    <div className="text-sm text-gray-600">Get your rebate when everything is finalized.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Main consolidated front page (no header/footer)
export default function FrontPageStandalone({ onPropertyClick }: { onPropertyClick?: (propertyId: string) => void }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { properties, loading } = useProperties();

  const locationParam = new URLSearchParams(window.location.search).get('location');
  const applyCategoryFilter = (list: typeof properties) =>
    selectedCategory === 'all'
      ? list
      : list.filter((p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase());
  const applyLocationFilter = (list: typeof properties) =>
    locationParam
      ? list.filter((p) => (p.location || '').toLowerCase().includes(decodeURIComponent(locationParam).toLowerCase()))
      : list;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-light)] relative overflow-hidden">
      <div className="relative z-10 container-responsive">
        <CategoryFilterInline selected={selectedCategory} onSelect={setSelectedCategory} />
        <div className="max-w-[1760px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 w-full">
          <div className="pt-6 sm:pt-8 lg:pt-10">
            <FlyerPromoInline />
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
                      <p className="text-gray-600">Try adjusting the category or search by location from the header.</p>
                    </div>
                  );
                }
                return (
                  <div className="space-y-2">
                    {locationParam && (
                      <h3 className="text-sm text-gray-600">Results for "{decodeURIComponent(locationParam)}"</h3>
                    )}
                    {sectionsToRender.map((cat) => {
                      const items = locationFiltered.filter((p) => (p.category || '').toLowerCase() === cat.toLowerCase());
                      return (
                        <PropertySectionInline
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
    </div>
  );
}
