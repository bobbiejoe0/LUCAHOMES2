import { Star, Heart } from 'lucide-react';
import type { PublicProperty } from '../lib/api';
import { useState } from 'react';

interface PropertyCardProps {
  property: PublicProperty;
  onClick?: () => void;
}

export default function PropertyCard({ property, onClick }: PropertyCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  
  return (
    <div 
-      className="flex-shrink-0 cursor-pointer group w-full rounded-2xl p-2 bg-white shadow hover:shadow-md transition-transform duration-200"
+      className="flex-shrink-0 cursor-pointer group w-full rounded-2xl p-2 bg-white shadow hover:shadow-lg border border-orange-100 hover:border-orange-200 hover:ring-2 hover:ring-orange-300/40 transition-transform duration-200 hover:scale-[1.02]"
       onClick={onClick}
    >
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-1.5 sm:mb-2">
        {/* Status watermark */}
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
        
        {/* Favorite button */}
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
-            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[1.5px] transition-colors ${
-              isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-700 hover:text-rose-500'
-            }`} 
+            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[1.5px] transition-colors ${
+              isFavorite ? 'fill-orange-500 text-orange-500' : 'text-gray-700 hover:text-orange-500'
+            }`} 
          />
        </button>
        
        {/* Image */}
        <img
          src={property.image_url}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity bg-gradient-to-r from-orange-500 to-blue-600"></div>
      </div>

      <div className="space-y-0.5 sm:space-y-1">
        <div className="flex items-center justify-between">
-          <h3 className="font-medium text-slate-900 text-[10px] sm:text-xs truncate pr-2">
+          <h3 className="font-medium text-slate-900 text-[10px] sm:text-xs truncate pr-2">
            {property.location}
          </h3>
          {property.rating > 0 ? (
            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
-              <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-current text-[var(--secondary-color)]" />
+              <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-current text-orange-500" />
              <span className="text-[9px] sm:text-[10px] font-medium">
                {property.rating.toFixed(1)}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
-              <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-[var(--secondary-color)]" />
+              <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-orange-500" />
              <span className="text-[9px] sm:text-[10px] font-medium">New</span>
            </div>
          )}
        </div>

-        <p className="text-gray-500 text-[9px] sm:text-[10px] truncate">
+        <p className="text-gray-600 text-[9px] sm:text-[10px] truncate">
          {property.title}
        </p>

-        <p className="text-gray-500 text-[9px] sm:text-[10px]">
+        <p className="text-gray-600 text-[9px] sm:text-[10px]">
          {property.total_reviews > 0 ? `${property.total_reviews} reviews` : ""}
        </p>

        <p className="text-[9px] sm:text-[10px] mt-1">
          <span className="font-semibold text-slate-900">₦{Number((property as any).display_price ?? property.price_per_night ?? 0).toLocaleString()}</span>
          { (property as any).display_price_label && (
            <span className="text-gray-500"> {(property as any).display_price_label}</span>
          )}
        </p>

        {property.category === 'Land' && property.land_dimensions && (
          <p className="text-gray-500 text-[9px] sm:text-[10px]">
            Size: {property.land_dimensions}
          </p>
        )}
      </div>
    </div>
  );
}
