import React from 'react';
import { Building2, Car, Home, Ship, Trees, Sofa } from 'lucide-react';

interface OfferShowcaseProps {
  className?: string;
}

const categories = [
  {
    id: 'Apartment',
    href: '#section-apartment',
    title: 'Apartments',
    desc: 'Modern spaces for short or long stays',
    icon: Home,
    gradient: 'from-sky-500 to-cyan-600',
  },
  {
    id: 'Beach House',
    href: '#section-beach-house',
    title: 'Beach Houses',
    desc: 'Sunny escapes with ocean vibes',
    icon: Trees,
    gradient: 'from-pink-500 to-rose-600',
  },
  {
    id: 'Car',
    href: '#section-car',
    title: 'Cars',
    desc: 'Comfortable rides for city or trips',
    icon: Car,
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    id: 'Boat',
    href: '#section-boat',
    title: 'Boats',
    desc: 'Premium water adventures',
    icon: Ship,
    gradient: 'from-indigo-500 to-violet-600',
  },
  {
    id: 'Building & Selling',
    href: '#section-building',
    title: 'Building & Selling',
    desc: 'Professional construction and sales',
    icon: Building2,
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'Furniture',
    href: '#section-furniture',
    title: 'Furniture',
    desc: 'Quality pieces for every space',
    icon: Sofa,
    gradient: 'from-fuchsia-500 to-purple-600',
  },
];

export default function OfferShowcase({ className = '' }: OfferShowcaseProps) {
  return (
    <section className={`relative ${className}`} aria-labelledby="offer-showcase-heading">
      <header className="mb-4 sm:mb-6 lg:mb-8 text-center">
        <h2 id="offer-showcase-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-orange-600 to-blue-600 bg-clip-text text-transparent">Discover Your Next Stay</h2>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-light)]">Colorful, cool, clean and elegant experiences curated for you.</p>
      </header>

      {/* Grid of category cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        {categories.map(({ id, href, title, desc, icon: Icon, gradient }) => (
          <a key={id}
             href={href}
             className="group relative overflow-hidden rounded-2xl p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-orange-500 via-orange-400 to-blue-600 shadow-sm hover:shadow-md transition-all duration-200 touch-manipulation active:scale-95 text-white">

              {/* Content */}
              <div className="relative z-10 flex items-center gap-3 sm:gap-4">
                <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white/15 rounded-xl border border-white/30 text-white">
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm lg:text-base text-white/85">
                    {desc}
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="relative z-10 mt-3 sm:mt-4">
                <span className="inline-block text-xs sm:text-sm lg:text-base font-semibold px-3 py-1 rounded-full bg-white text-blue-700">
                  Explore {title}
                </span>
              </div>
            </a>
        ))}
      </div>
    </section>
  );
}