import { Heart, Star } from 'lucide-react';
import { Listing } from '../lib/supabase';
import { useState } from 'react';

type ListingCardProps = {
  listing: Listing;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
  onClick?: () => void;
};

export default function ListingCard({ listing, onFavorite, isFavorited, onClick }: ListingCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = listing.images.length > 0 ? listing.images : ['https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800'];

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onFavorite) {
      onFavorite(listing.id);
    }
  };

  return (
    <div onClick={onClick} className="group cursor-pointer">
      <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
        <img
          src={images[currentImageIndex]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ‹
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ›
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
              {images.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'}`}
                />
              ))}
            </div>
          </>
        )}

        <button
          onClick={handleFavorite}
          className="absolute top-3 right-3 p-2 hover:scale-110 transition-transform"
        >
          <Heart
            className={`w-6 h-6 ${isFavorited ? 'fill-[#FF385C] stroke-[#FF385C]' : 'fill-black fill-opacity-20 stroke-white'}`}
          />
        </button>
      </div>

      <div className="flex items-start justify-between mb-1">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{listing.city}, {listing.state}</h3>
        </div>
        <div className="flex items-center gap-1 ml-2">
          <Star className="w-4 h-4 fill-current" />
          <span className="text-sm">4.9</span>
        </div>
      </div>

      <p className="text-gray-500 text-sm truncate">{listing.title}</p>
      <p className="text-gray-500 text-sm">
        {listing.guests} guests · {listing.bedrooms} bedrooms
      </p>

      <div className="mt-1">
        <span className="font-semibold">${listing.price_per_night}</span>
        <span className="text-gray-600"> / night</span>
      </div>
    </div>
  );
}
