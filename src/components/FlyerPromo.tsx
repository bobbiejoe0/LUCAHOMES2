import React, { useEffect, useState } from 'react';
import { Phone, ListChecks, ClipboardCheck, BadgeCheck } from 'lucide-react';

interface FlyerPromoProps {
  imageSrc?: string; // optional custom flyer path
  title?: string;
  subtitle?: string;
  rightImageSrc?: string; // optional right-side showcase image
  hideLeft?: boolean; // hide the first (left) column
  slideshowImages?: string[]; // images to cycle on the left
  slideIntervalMs?: number; // interval for slideshow
  transitionType?: 'fade' | 'slide' | 'zoom' | 'dissolve'; // animation type
}

const FlyerPromo: React.FC<FlyerPromoProps> = ({
  imageSrc = '/luca-testing/apartment/PHOTO-2025-10-05-14-14-42.jpg',
  title = 'Find it. Love it. Lease it.',
  subtitle = 'Apartments, Boats, Cars, Beach Houses — we help you locate and lease.',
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
}) => {
  // Slideshow state
  const images = (slideshowImages && slideshowImages.length > 0) ? slideshowImages : [imageSrc];
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const [transitionClass, setTransitionClass] = useState('');

  // Handle different transition types
  const getTransitionClass = (type: string, isActive: boolean) => {
    switch(type) {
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

  useEffect(() => {
    // Set initial transition class
    setTransitionClass(getTransitionClass(transitionType, true));
    
    const timer = setInterval(() => {
      // Start transition
      setTransitioning(true);
      setTransitionClass(getTransitionClass(transitionType, false));
      
      // After transition completes, update images
      setTimeout(() => {
        const nextIndex = (current + 1) % images.length;
        setCurrent(nextIndex);
        setNext((nextIndex + 1) % images.length);
        
        // Reset transition state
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
      {/* Clean gradient border wrapper */}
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
                    onError={() => {
                      setCurrent((i) => (i + 1) % images.length);
                    }}
                  />
                  {/* Preload next image */}
                  {!transitioning && (
                    <img
                      src={images[next]}
                      alt="Next Promo"
                      className="hidden"
                      onError={() => {
                        setNext((next + 1) % images.length);
                      }}
                    />
                  )}
                </div>
                {/* Overlay gradient for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/20 to-transparent"></div>
                {/* Tagline over flyer image */}
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-2 shadow">
                  <div className="text-xs sm:text-sm font-semibold text-gray-900">Find it. Love it. Lease it.</div>
                </div>
              </div>
            )}

            {/* Steps card on the right */}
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
};

export default FlyerPromo;