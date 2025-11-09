import React, { useState, useEffect } from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface MapComponentProps {
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  onLocationChange?: (address: string, lat: number, lng: number) => void;
  readOnly?: boolean;
}

const MapComponent: React.FC<MapComponentProps> = ({
  address,
  latitude,
  longitude,
  onLocationChange,
  readOnly = false
}) => {
  const [currentAddress, setCurrentAddress] = useState(address);
  const [currentLat, setCurrentLat] = useState(latitude || 6.5244); // Default to Lagos, Nigeria
  const [currentLng, setCurrentLng] = useState(longitude || 3.3792);
  const [mapCenter, setMapCenter] = useState({ lat: currentLat, lng: currentLng });
  const [isLoading, setIsLoading] = useState(false);
  const [geocodingMode, setGeocodingMode] = useState<'google' | 'simulated'>('simulated');

  // Simulate geocoding for now (will be replaced with Google Maps API)
  const simulateGeocoding = async (address: string) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock coordinates for Nigerian locations
    const nigerianLocations: { [key: string]: { lat: number; lng: number } } = {
      'lagos': { lat: 6.5244, lng: 3.3792 },
      'abuja': { lat: 9.0765, lng: 7.3986 },
      'kano': { lat: 12.0022, lng: 8.5920 },
      'ibadan': { lat: 7.3775, lng: 3.9470 },
      'port harcourt': { lat: 4.8156, lng: 7.0498 },
      'benin': { lat: 6.3350, lng: 5.6037 },
      'maiduguri': { lat: 11.8311, lng: 13.1511 },
      'zaria': { lat: 11.1119, lng: 7.7227 },
      'aba': { lat: 5.1066, lng: 7.3667 },
      'jos': { lat: 9.8965, lng: 8.8583 }
    };

    const searchKey = address.toLowerCase();
    let coords = { lat: 6.5244, lng: 3.3792 }; // Default to Lagos

    // Find matching location
    for (const [key, value] of Object.entries(nigerianLocations)) {
      if (searchKey.includes(key)) {
        coords = value;
        break;
      }
    }

    // Add some randomness to make it more realistic
    coords.lat += (Math.random() - 0.5) * 0.1;
    coords.lng += (Math.random() - 0.5) * 0.1;

    setMapCenter(coords);
    setIsLoading(false);
    
    if (onLocationChange) {
      onLocationChange(address, coords.lat, coords.lng);
    }
  };

  // Google Geocoding integration with fallback to simulation when API key is missing
  const geocodeAddress = async (addr: string) => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
    if (!apiKey) {
      setGeocodingMode('simulated');
      return simulateGeocoding(addr);
    }

    try {
      setIsLoading(true);
      setGeocodingMode('google');
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(addr)}&key=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.status === 'OK' && data.results && data.results[0]) {
        const loc = data.results[0].geometry.location;
        const coords = { lat: loc.lat, lng: loc.lng };
        setMapCenter(coords);
        if (onLocationChange) {
          onLocationChange(addr, coords.lat, coords.lng);
        }
      } else {
        // Fallback to simulated geocoding if Google returns no results
        setGeocodingMode('simulated');
        setIsLoading(false);
        return simulateGeocoding(addr);
      }
    } catch (error) {
      // Network or parsing error – fallback to simulated geocoding
      setGeocodingMode('simulated');
      setIsLoading(false);
      return simulateGeocoding(addr);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentAddress.trim()) {
      geocodeAddress(currentAddress);
    }
  };

  useEffect(() => {
    if (address && address !== currentAddress) {
      setCurrentAddress(address);
      geocodeAddress(address);
    }
  }, [address]);

  const hasCoords = typeof mapCenter.lat === 'number' && typeof mapCenter.lng === 'number'

  const googleEmbedUrl = ((): string | null => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
    const lat = mapCenter.lat
    const lng = mapCenter.lng
    if (!hasCoords) return null
    // Prefer coordinates if present; fallback to address query
    if (apiKey) {
      return `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${lat},${lng}`
    }
    const q = encodeURIComponent(currentAddress || `${lat},${lng}`)
    // Public embed without API key using maps.google URL
    return `https://maps.google.com/maps?q=${q}&t=&z=13&ie=UTF8&iwloc=&output=embed`
  })()

  return (
    <div className="w-full">
      {!readOnly && (
        <form onSubmit={handleAddressSubmit} className="mb-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={currentAddress}
                onChange={(e) => setCurrentAddress(e.target.value)}
                placeholder="Enter property address (e.g., Victoria Island, Lagos)"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Navigation className="w-4 h-4" />
              )}
              Locate
            </button>
          </div>
        </form>
      )}
      {readOnly && (
        <div className="mb-4">
          <p className="text-gray-700 font-medium">{currentAddress}</p>
        </div>
      )}

      <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ height: '300px' }}>
        {/* Real Map when possible; placeholder otherwise */}
        {googleEmbedUrl ? (
          <iframe
            title="Property Location Map"
            src={googleEmbedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100 flex items-center justify-center">
          <div className="text-center">
            <div className="relative">
              {/* Map Grid Background */}
              <svg
                className="w-full h-full absolute inset-0 opacity-20"
                viewBox="0 0 400 300"
                fill="none"
              >
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#3B82F6" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Map Marker */}
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-full z-10 animate-bounce"
                style={{ 
                  left: '50%', 
                  top: '60%'
                }}
              >
                <MapPin className="w-8 h-8 text-red-500 drop-shadow-lg" fill="currentColor" />
              </div>

              {/* Location Info */}
              <div className="absolute bottom-4 left-4 right-4 bg-white bg-opacity-90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-500" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      {currentAddress || 'Property Location'}
                    </p>
                    <p className="text-xs text-gray-600">
                      Lat: {mapCenter.lat.toFixed(4)}, Lng: {mapCenter.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Map Features */}
              <div className="absolute top-4 right-4 bg-white bg-opacity-90 backdrop-blur-sm rounded-lg p-2 shadow-lg">
                <div className="text-xs text-gray-600">
                  📍 Interactive Map
                </div>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-20">
            <div className="flex items-center gap-2 text-blue-600">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="font-medium">Locating address...</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      <div className="mt-2 flex justify-between items-center text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <span>{googleEmbedUrl ? '🗺️ Map' : '🗺️ Placeholder Map'}</span>
          <span>📍 {currentAddress || 'No address set'}</span>
        </div>
        <div className="text-xs">
          {geocodingMode === 'google' ? 'Using Google Geocoding' : 'Using simulated geocoding'}
        </div>
      </div>
    </div>
  );
};

export default MapComponent;