import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import PropertyCard from './PropertyCard';
import type { PublicProperty } from '../lib/api';

interface PropertySectionProps {
  id?: string;
  title?: string;
  showTitle?: boolean;
  properties: PublicProperty[];
  onPropertyClick?: (propertyId: string) => void;
}

export default function PropertySection({ 
  id,
  title, 
  showTitle = true, 
  properties,
  onPropertyClick
}: PropertySectionProps) {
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
    <section 
      id={id} 
      className="relative py-1 sm:py-2 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="relative z-10">
        {showTitle && title && (
          <div className="mb-2 sm:mb-2">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold bg-gradient-to-r from-orange-600 to-blue-600 bg-clip-text text-transparent">{title}</h2>
          </div>
        )}

        <div className="relative">
          {/* Left Scroll Button - simplified */}
          {showLeftButton && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20"
              aria-label="Scroll left"
            >
              <div className="relative">
                <div className="relative bg-gradient-to-r from-orange-500 to-blue-600 text-white rounded-2xl shadow p-3 hover:opacity-90 transition">
                  <ChevronLeft className="w-6 h-6" strokeWidth={2.5} />
                </div>
              </div>
            </button>
          )}

          {/* Scroll Container */}
          <div 
            ref={scrollContainerRef}
            className="flex overflow-x-auto overflow-y-hidden gap-3 sm:gap-4 lg:gap-5 pb-2 scrollbar-hide scroll-smooth"
            style={{ 
              scrollbarWidth: 'none', 
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch'
            }}
            onScroll={checkScroll}
          >
            {/* Left Fade Gradient */}
            {showLeftButton && (
              <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-orange-100 via-transparent to-transparent z-10 pointer-events-none"></div>
            )}

            {properties.map((property, index) => (
              <div 
                key={property.id} 
                className="flex-shrink-0 w-[220px] sm:w-[240px] md:w-[260px] lg:w-[280px] transform transition-all duration-500 hover:scale-[1.02]"
                 style={{
                   animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`
                 }}
              >
                <PropertyCard 
                  property={property} 
                  onClick={() => onPropertyClick && onPropertyClick(property.id)} 
                />
              </div>
            ))}

            {/* Right Fade Gradient */}
            {showRightButton && (
              <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-blue-100 via-transparent to-transparent z-10 pointer-events-none"></div>
            )}
          </div>

          {/* Right Scroll Button - simplified */}
          {showRightButton && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20"
              aria-label="Scroll right"
            >
              <div className="relative">
                <div className="relative bg-gradient-to-r from-orange-500 to-blue-600 text-white rounded-2xl shadow p-3 hover:opacity-90 transition">
                  <ChevronRight className="w-6 h-6" strokeWidth={2.5} />
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Reverted: remove bottom decorative line */}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}
