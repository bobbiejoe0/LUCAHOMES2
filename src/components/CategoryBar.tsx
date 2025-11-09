import React, { useRef } from 'react';
import {
  Home,
  Building,
  Ship,
  Hotel,
  Car,
  ChevronRight,
} from 'lucide-react';

// Categories mapped to actual property categories
const categories = [
  { id: 'all', label: 'All', icon: Home },
  { id: 'Car', label: 'Car', icon: Car },
  { id: 'Apartment', label: 'Apartment', icon: Hotel },
  { id: 'Boat', label: 'Boat', icon: Ship },
  { id: 'Building & Selling', label: 'Building & Selling', icon: Building },
  { id: 'Beach House', label: 'Beach House', icon: Home },
  { id: 'Furniture', label: 'Furniture', icon: Home },
];

interface CategoryBarProps {
  onSelect?: (categoryId: string) => void; // compatibility
  onSelectCategory?: (categoryId: string) => void;
  activeCategory?: string;
}

const CategoryBar: React.FC<CategoryBarProps> = ({ onSelect, onSelectCategory, activeCategory = 'all' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    containerRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
  };

  const scrollRight = () => {
    containerRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
  };

  const scrollToSection = (catId: string) => {
    let sectionId = '';
    switch (catId) {
      case 'Car':
        sectionId = 'section-car';
        break;
      case 'Apartment':
        sectionId = 'section-apartment';
        break;
      case 'Boat':
        sectionId = 'section-boat';
        break;
      case 'Building & Selling':
        sectionId = 'section-building';
        break;
      case 'Beach House':
        sectionId = 'section-beach-house';
        break;
      case 'Furniture':
        sectionId = 'section-furniture';
        break;
      case 'all':
        sectionId = 'main-content';
        break;
      default:
        sectionId = `section-${catId.toLowerCase().replace(/\s+/g, '-')}`;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative py-3 sm:py-4 px-3 sm:px-4 lg:px-6">
        <div
          ref={containerRef}
          className="flex items-center gap-4 overflow-x-auto scrollbar-hide pb-2"
        >
          {categories.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { scrollToSection(id); onSelectCategory?.(id); onSelect?.(id); }}
              className="flex flex-col items-center gap-1 sm:gap-2 px-2 py-2 rounded-xl whitespace-nowrap transition-colors"
              aria-label={`Browse ${label}`}
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-sm border bg-[var(--background-light)] text-[var(--text-dark)] border-[var(--border-color)] hover:bg-orange-50 hover:border-orange-200 hover:text-orange-700 focus:outline-none focus:ring-2 focus:ring-blue-300`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] sm:text-sm font-medium text-[var(--text-dark)]">{label}</span>
            </button>
          ))}
        </div>
    
        <button
          onClick={scrollRight}
          className="hidden sm:flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white border border-[var(--border-color)] text-[var(--text-dark)] w-8 h-8 shadow-md hover:bg-orange-50 hover:text-orange-700 hover:border-orange-200"
          aria-label="Scroll categories right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
    </div>
  );
};

export default CategoryBar;