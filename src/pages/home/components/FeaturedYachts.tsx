
import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/base/Button';

interface Yacht {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  features: string[];
  guests: number;
  length: string;
  category: string;
}

export const FeaturedYachts: React.FC = () => {
  const [yachts, setYachts] = useState<Yacht[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchYachts = async () => {
      try {
        const response = await fetch('/api/properties');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        const fetchedYachts: Yacht[] = result.data.filter((property: Yacht) => property.category === 'boats');
        setYachts(fetchedYachts);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchYachts();
  }, []);

  if (loading) {
    return <div className="text-center py-20">Loading yachts...</div>;
  }

  if (error) {
    return <div className="text-center py-20 text-red-500">Error: {error}</div>;
  }

  return (
    <section className="py-20 bg-gray-50" data-product-shop>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h3 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Featured Luxury Yachts
          </h3>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover our handpicked selection of the world's most exclusive yachts, each offering unparalleled luxury and unforgettable experiences
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 mb-12">
          {yachts.map((yacht) => (
            <div key={yacht.id} className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 group cursor-pointer">
              <div className="relative overflow-hidden">
                <img
                  src={yacht.image}
                  alt={yacht.name}
                  className="w-full h-80 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center">
                  <i className="ri-star-fill text-yellow-400 mr-1"></i>
                  <span className="font-semibold text-gray-900">{yacht.rating}</span>
                  <span className="text-gray-600 ml-1">({yacht.reviews})</span>
                </div>
                <div className="absolute top-4 left-4 bg-blue-600 text-white rounded-full px-3 py-1 text-sm font-semibold">
                  Featured
                </div>
              </div>
              
              <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-2">{yacht.name}</h4>
                    <p className="text-gray-600 flex items-center">
                      <i className="ri-map-pin-line mr-2"></i>
                      {yacht.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-blue-600">${yacht.price.toLocaleString()}</div>
                    <div className="text-gray-500 text-sm">per day</div>
                  </div>
                </div>

                <div className="flex items-center gap-6 mb-6 text-gray-600">
                  <div className="flex items-center">
                    <i className="ri-user-line mr-2"></i>
                    <span>{yacht.guests} guests</span>
                  </div>
                  <div className="flex items-center">
                    <i className="ri-ruler-line mr-2"></i>
                    <span>{yacht.length}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {yacht.features.map((feature, index) => (
                    <span
                      key={index}
                      className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1">
                    <i className="ri-heart-line mr-2"></i>
                    Save
                  </Button>
                  <Button variant="primary" className="flex-1">
                    <i className="ri-calendar-check-line mr-2"></i>
                    Book Now
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button variant="outline" size="lg" className="px-12">
            View All Yachts
            <i className="ri-arrow-right-line ml-2"></i>
          </Button>
        </div>
      </div>
    </section>
  );
};
