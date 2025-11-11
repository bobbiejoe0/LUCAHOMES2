
import React, { useState } from 'react';

interface SearchBarProps {
  onSearch?: (searchData: SearchData) => void;
  className?: string;
  placeholder?: string;
}

interface SearchData {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, className = '', placeholder = 'Where to?' }) => {
  const [searchData, setSearchData] = useState<SearchData>({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchData);
  };

  return (
    <form onSubmit={handleSubmit} className={`bg-white rounded-xl sm:rounded-2xl shadow-2xl p-1.5 sm:p-2 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2">
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1 px-3 sm:px-4">Location</label>
          <div className="relative">
            <i className="ri-map-pin-line absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              type="text"
              placeholder={placeholder}
              value={searchData.location}
              onChange={(e) => setSearchData({ ...searchData, location: e.target.value })}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm border-0 focus:outline-none focus:ring-0 rounded-lg sm:rounded-xl"
            />
          </div>
        </div>
        
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1 px-3 sm:px-4">Check-in</label>
          <div className="relative">
            <i className="ri-calendar-line absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              type="date"
              value={searchData.checkIn}
              onChange={(e) => setSearchData({ ...searchData, checkIn: e.target.value })}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm border-0 focus:outline-none focus:ring-0 rounded-lg sm:rounded-xl"
            />
          </div>
        </div>
        
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1 px-3 sm:px-4">Check-out</label>
          <div className="relative">
            <i className="ri-calendar-line absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              type="date"
              value={searchData.checkOut}
              onChange={(e) => setSearchData({ ...searchData, checkOut: e.target.value })}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm border-0 focus:outline-none focus:ring-0 rounded-lg sm:rounded-xl"
            />
          </div>
        </div>
        
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1 px-3 sm:px-4">Guests</label>
          <div className="relative">
            <i className="ri-user-line absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
            <select
              value={searchData.guests}
              onChange={(e) => setSearchData({ ...searchData, guests: parseInt(e.target.value) })}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm border-0 focus:outline-none focus:ring-0 rounded-lg sm:rounded-xl appearance-none"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </form>
  );
};
