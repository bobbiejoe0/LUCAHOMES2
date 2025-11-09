import { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import CategoryFilter from './components/CategoryFilter';
import ListingCard from './components/ListingCard';
import ListingDetail from './components/ListingDetail';
import { supabase, Listing } from './lib/supabase';
import { useAuth } from './contexts/AuthContext';

function AppContent() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListings();
    if (user) {
      loadFavorites();
    }
  }, [user]);

  const loadListings = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setListings(data);
        setFilteredListings(data);
      }
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('listing_id')
        .eq('user_id', user.id);

      if (error) throw error;

      if (data) {
        setFavorites(new Set(data.map((f) => f.listing_id)));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setFilteredListings(listings);
      return;
    }

    const lowercaseQuery = query.toLowerCase();
    const filtered = listings.filter(
      (listing) =>
        listing.city.toLowerCase().includes(lowercaseQuery) ||
        listing.state.toLowerCase().includes(lowercaseQuery) ||
        listing.country.toLowerCase().includes(lowercaseQuery) ||
        listing.title.toLowerCase().includes(lowercaseQuery)
    );

    setFilteredListings(filtered);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);

    if (category === 'all') {
      setFilteredListings(listings);
      return;
    }

    const filtered = listings.filter(
      (listing) => listing.property_type.toLowerCase() === category.toLowerCase()
    );

    setFilteredListings(filtered);
  };

  const handleFavorite = async (listingId: string) => {
    if (!user) {
      alert('Please log in to save favorites');
      return;
    }

    try {
      if (favorites.has(listingId)) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listingId);

        if (error) throw error;

        setFavorites((prev) => {
          const newFavorites = new Set(prev);
          newFavorites.delete(listingId);
          return newFavorites;
        });
      } else {
        const { error } = await supabase.from('favorites').insert({
          user_id: user.id,
          listing_id: listingId,
        });

        if (error) throw error;

        setFavorites((prev) => new Set(prev).add(listingId));
      }
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      alert('Failed to update favorite: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#FF385C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading amazing places...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onSearch={handleSearch} />

      <div className="pt-20">
        <CategoryFilter selected={selectedCategory} onSelect={handleCategoryChange} />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {filteredListings.length === 0 ? (
            <div className="text-center py-16">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">No listings found</h2>
              <p className="text-gray-600 mb-8">
                {listings.length === 0
                  ? 'Be the first to add a listing!'
                  : 'Try adjusting your search or filters'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onFavorite={handleFavorite}
                  isFavorited={favorites.has(listing.id)}
                  onClick={() => setSelectedListing(listing)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {selectedListing && (
        <ListingDetail listing={selectedListing} onClose={() => setSelectedListing(null)} />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
