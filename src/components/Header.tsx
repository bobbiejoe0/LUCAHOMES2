import { Search, Globe, Menu, User, X, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBooking } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

interface HeaderProps {
  onCartClick?: () => void;
}

export default function Header({ onCartClick }: HeaderProps) {
  const navigate = useNavigate();
  const { getTotalItems } = useBooking();
  const { isAuthenticated, user, showAuthModal, setShowAuthModal, logout } = useAuth();
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [showGuestsModal, setShowGuestsModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const [adults, setAdults] = useState(0);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close modals when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.modal-container')) {
        closeAllModals();
        setShowUserMenu(false);
      }
    };

    if (showLocationModal || showDateModal || showGuestsModal || showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showLocationModal, showDateModal, showGuestsModal, showUserMenu]);

  const handleOpenLocationModal = () => {
    setShowLocationModal(true);
    setShowDateModal(false);
    setShowGuestsModal(false);
  };

  const handleOpenDateModal = () => {
    setShowDateModal(true);
    setShowLocationModal(false);
    setShowGuestsModal(false);
  };

  const handleOpenGuestsModal = () => {
    setShowGuestsModal(true);
    setShowLocationModal(false);
    setShowDateModal(false);
  };

  const closeAllModals = () => {
    setShowLocationModal(false);
    setShowDateModal(false);
    setShowGuestsModal(false);
  };

  const incrementCount = (type: 'adults' | 'children' | 'infants') => {
    if (type === 'adults') setAdults(adults + 1);
    if (type === 'children') setChildren(children + 1);
    if (type === 'infants') setInfants(infants + 1);
  };

  const decrementCount = (type: 'adults' | 'children' | 'infants') => {
    if (type === 'adults' && adults > 0) setAdults(adults - 1);
    if (type === 'children' && children > 0) setChildren(children - 1);
    if (type === 'infants' && infants > 0) setInfants(infants - 1);
  };

  const getTotalGuests = () => {
    const total = adults + children + infants;
    return total === 0 ? 'Add guests' : `${total} guest${total > 1 ? 's' : ''}`;
  };

  const handleSelectLocation = (loc: string) => {
    const q = encodeURIComponent(loc);
    navigate(`/?location=${q}`);
    closeAllModals();
    setTimeout(() => {
      const el = document.getElementById('main-content');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 transition-all duration-300 ${isScrolled ? 'py-2 shadow-lg' : 'py-3'}`}>
        <div className="max-w-[2520px] mx-auto px-3 sm:px-4 lg:px-6 xl:px-8">
          <div className="flex items-center justify-between">
            {/* Logo - Mobile Optimized */}
            <div className="flex-shrink-0">
              <Link
                to="/"
                reloadDocument
                aria-label="Go to home"
                className="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[var(--primary-color)] hover:text-[var(--primary-dark)] transition-colors"
              >
                LUCA HOMES
              </Link>
            </div>

            {/* Mobile Search Button - Only when not scrolled */}
            {!isScrolled && (
              <div className="flex sm:hidden">
                <button 
                  onClick={handleOpenLocationModal}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <Search className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">Search</span>
                </button>
              </div>
            )}

            {/* Center Navigation Tabs - Hidden on mobile and when scrolled */}
            {!isScrolled && (
              <div className="hidden lg:flex items-center justify-center flex-grow">
                <div className="flex space-x-4 xl:space-x-6">
                  <button className="flex items-center px-3 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg transition-colors">
                    <span className="mr-2">🏠</span> Homes
                  </button>
                  <div className="relative">
                    <button className="flex items-center px-3 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg transition-colors">
                      <span className="mr-2">🎈</span> Experiences
                      <span className="absolute -top-1 -right-1 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded-full">NEW</span>
                    </button>
                  </div>
                  <div className="relative">
                    <button className="flex items-center px-3 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg transition-colors">
                      <span className="mr-2">🔔</span> Services
                      <span className="absolute -top-1 -right-1 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded-full">NEW</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Compact Search Bar - Shown when scrolled */}
            {isScrolled && (
              <div className="hidden sm:flex flex-grow justify-center mx-3 lg:mx-6 xl:mx-8">
                <div className="flex items-center border border-gray-200 rounded-full shadow-md hover:shadow-lg transition-shadow cursor-pointer divide-x divide-gray-200 bg-white max-w-md w-full modal-container">
                  <div 
                    className={`px-2 py-2 sm:px-3 ${showLocationModal ? 'bg-gray-100' : ''} flex-1 text-center rounded-l-full hover:bg-gray-50 transition-colors`}
                    onClick={handleOpenLocationModal}
                  >
                    <div className="text-xs sm:text-sm font-medium text-gray-700">Where</div>
                  </div>
                  <div 
                    className={`px-2 py-2 sm:px-3 ${showDateModal ? 'bg-gray-100' : ''} flex-1 text-center hover:bg-gray-50 transition-colors`}
                    onClick={handleOpenDateModal}
                  >
                    <div className="text-xs sm:text-sm font-medium text-gray-700">When</div>
                  </div>
                  <div 
                    className={`px-2 py-2 sm:px-3 ${showGuestsModal ? 'bg-gray-100' : ''} flex-1 text-center hover:bg-gray-50 transition-colors`}
                    onClick={handleOpenGuestsModal}
                  >
                    <div className="text-xs sm:text-sm font-medium text-gray-700">Who</div>
                  </div>
                  <div className="pl-1 pr-1 py-2 sm:pl-2 sm:pr-2">
                    <button className="bg-[var(--primary-color)] rounded-full p-1.5 sm:p-2 flex items-center justify-center hover:bg-[var(--primary-dark)] transition-colors">
                      <Search className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Search Bar - Only when scrolled */}
            {isScrolled && (
              <div className="flex sm:hidden flex-grow justify-center mx-2">
                <button 
                  onClick={handleOpenLocationModal}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors w-full max-w-[200px] justify-center"
                >
                  <Search className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">Search</span>
                </button>
              </div>
            )}

            {/* Right Side Buttons - Mobile First */}
            <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
              {/* Globe Button - Hidden on mobile */}
              <button className="hidden lg:flex p-2 rounded-full hover:bg-gray-100 transition-colors">
                <Globe className="w-5 h-5 text-gray-600" />
              </button>
              
              {/* Cart Button - Mobile Optimized */}
              {getTotalItems() > 0 && (
                <button 
                  onClick={onCartClick}
                  className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <ShoppingCart className="w-5 h-5 text-gray-600" />
                  <span className="absolute -top-1 -right-1 bg-[var(--secondary-color)] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                    {getTotalItems()}
                  </span>
                </button>
              )}
              
              {/* User Menu - Mobile Optimized */}
              <div className="relative modal-container">
                <div 
                  className="flex items-center gap-1 sm:gap-2 border border-gray-300 rounded-full py-1 pl-2 sm:pl-3 pr-1 hover:shadow-md transition-all cursor-pointer bg-white"
                  onClick={() => {
                    if (isAuthenticated) {
                      setShowUserMenu(!showUserMenu);
                    } else {
                      setShowAuthModal(true);
                    }
                  }}
                >
                  <Menu className="w-4 h-4" />
                  <div className="bg-gray-700 rounded-full p-2">
                    <User className="w-4 h-4 text-white" />
                  </div>
                </div>
                
                {/* User Dropdown Menu */}
                {showUserMenu && isAuthenticated && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-medium text-gray-900">{user?.name}</p>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full Search Bar - Only shown when not scrolled and on larger screens */}
          {!isScrolled && (
            <div className="hidden sm:flex justify-center mt-5 relative">
              <div className="flex items-center border border-gray-200 rounded-full shadow-md hover:shadow-lg transition-shadow cursor-pointer divide-x divide-gray-200 w-full max-w-2xl bg-white modal-container">
                <div 
                  className={`px-4 sm:px-6 py-3 ${showLocationModal ? 'bg-gray-100' : ''} flex-1 rounded-l-full hover:bg-gray-50 transition`}
                  onClick={handleOpenLocationModal}
                >
                  <div className="text-sm font-medium">Where</div>
                  <div className="text-xs text-gray-500">Search destinations</div>
                </div>
                <div 
                  className={`px-4 sm:px-6 py-3 ${showDateModal ? 'bg-gray-100' : ''} flex-1 hover:bg-gray-50 transition`}
                  onClick={handleOpenDateModal}
                >
                  <div className="text-sm font-medium">When</div>
                  <div className="text-xs text-gray-500">Add dates</div>
                </div>
                <div 
                  className={`px-4 sm:px-6 py-3 ${showGuestsModal ? 'bg-gray-100' : ''} flex-1 hover:bg-gray-50 transition`}
                  onClick={handleOpenGuestsModal}
                >
                  <div className="text-sm font-medium">Who</div>
                  <div className="text-xs text-gray-500">{getTotalGuests()}</div>
                </div>
                <div className="pl-4 pr-2 py-2">
                  <button className="bg-[var(--secondary-color)] rounded-full p-2 flex items-center justify-center hover:brightness-90 transition">
                    <Search className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Search Bar - Only shown when not scrolled and on mobile */}
          {!isScrolled && (
            <div className="sm:hidden mt-4">
              <div className="flex items-center border border-gray-200 rounded-full shadow-md bg-white px-4 py-3 modal-container">
                <Search className="w-4 h-4 text-gray-400 mr-3" />
                <input 
                  type="text" 
                  placeholder="Where are you going?" 
                  className="flex-1 text-sm outline-none"
                  onClick={handleOpenLocationModal}
                  readOnly
                />
              </div>
            </div>
          )}
          </div>
      </header>

      {/* Spacer to prevent content from going under fixed header */}
      <div className={`${isScrolled ? 'h-20 sm:h-24' : 'h-32 sm:h-36 lg:h-40'} transition-all duration-300`}></div>

      {/* Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg modal-container">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base sm:text-lg font-semibold">Where to?</h3>
              <button onClick={closeAllModals} className="p-1 rounded-full hover:bg-gray-100">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <input 
              type="text" 
              placeholder="Search destinations in Nigeria..." 
              className="w-full p-2.5 sm:p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-[var(--secondary-color)] text-sm sm:text-base"
            />
            <div className="space-y-2 sm:space-y-3">
              <div onClick={() => handleSelectLocation('Lagos State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Lagos State</p>
                <p className="text-xs text-gray-500">Victoria Island, Ikoyi, Lekki</p>
              </div>
              <div onClick={() => handleSelectLocation('Abuja (FCT)')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Abuja (FCT)</p>
                <p className="text-xs text-gray-500">Maitama, Asokoro, Wuse</p>
              </div>
              <div onClick={() => handleSelectLocation('Rivers State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Rivers State</p>
                <p className="text-xs text-gray-500">Port Harcourt, GRA</p>
              </div>
              <div onClick={() => handleSelectLocation('Oyo State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Oyo State</p>
                <p className="text-xs text-gray-500">Ibadan, Bodija, UI</p>
              </div>
              <div onClick={() => handleSelectLocation('Kano State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Kano State</p>
                <p className="text-xs text-gray-500">Kano City, Nassarawa</p>
              </div>
              <div onClick={() => handleSelectLocation('Edo State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Edo State</p>
                <p className="text-xs text-gray-500">Benin City, GRA</p>
              </div>
              <div onClick={() => handleSelectLocation('Kaduna State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Kaduna State</p>
                <p className="text-xs text-gray-500">Kaduna, Zaria</p>
              </div>
              <div onClick={() => handleSelectLocation('Abia State')} className="p-2.5 sm:p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                <p className="font-medium text-sm sm:text-base">Abia State</p>
                <p className="text-xs text-gray-500">Aba, Umuahia</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Date Modal */}
      {showDateModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 w-full max-w-2xl modal-container">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base sm:text-lg font-semibold">When's your trip?</h3>
              <button onClick={closeAllModals} className="p-1 rounded-full hover:bg-gray-100">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <div className="w-full sm:w-1/4 sm:border-r sm:pr-4">
                <div className="p-3 sm:p-4 bg-gray-100 rounded-lg mb-2">
                  <p className="font-medium text-sm sm:text-base">Today</p>
                  <p className="text-xs sm:text-sm text-gray-500">Oct 5</p>
                </div>
                <div className="p-3 sm:p-4 hover:bg-gray-100 rounded-lg mb-2 cursor-pointer transition">
                  <p className="font-medium text-sm sm:text-base">Tomorrow</p>
                  <p className="text-xs sm:text-sm text-gray-500">Oct 6</p>
                </div>
                <div className="p-3 sm:p-4 hover:bg-gray-100 rounded-lg cursor-pointer transition">
                  <p className="font-medium text-sm sm:text-base">Next weekend</p>
                  <p className="text-xs sm:text-sm text-gray-500">Oct 10 – 12</p>
                </div>
              </div>
              <div className="w-full sm:w-3/4">
                <div className="text-center mb-4">
                  <h4 className="text-base sm:text-lg font-medium">October 2025</h4>
                </div>
                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
                  <div className="text-xs sm:text-sm font-medium p-2">S</div>
                  <div className="text-xs sm:text-sm font-medium p-2">M</div>
                  <div className="text-xs sm:text-sm font-medium p-2">T</div>
                  <div className="text-xs sm:text-sm font-medium p-2">W</div>
                  <div className="text-xs sm:text-sm font-medium p-2">T</div>
                  <div className="text-xs sm:text-sm font-medium p-2">F</div>
                  <div className="text-xs sm:text-sm font-medium p-2">S</div>
                  
                  <div className="text-gray-300 text-xs sm:text-sm p-2">29</div>
                  <div className="text-gray-300 text-xs sm:text-sm p-2">30</div>
                  <div className="text-gray-300 text-xs sm:text-sm p-2">1</div>
                  <div className="text-gray-300 text-xs sm:text-sm p-2">2</div>
                  <div className="text-gray-300 text-xs sm:text-sm p-2">3</div>
                  <div className="text-gray-300 text-xs sm:text-sm p-2">4</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">5</div>
                  
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">6</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">7</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">8</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">9</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">10</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">11</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">12</div>
                  
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">13</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">14</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">15</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">16</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">17</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">18</div>
                  <div className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 cursor-pointer text-xs sm:text-sm transition">19</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Guests Modal */}
      {showGuestsModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 w-full max-w-md modal-container">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base sm:text-lg font-semibold">Who's coming?</h3>
              <button onClick={closeAllModals} className="p-1 rounded-full hover:bg-gray-100">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            
            <div className="border-b pb-4 mb-4">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="font-medium text-sm sm:text-base">Adults</p>
                  <p className="text-xs sm:text-sm text-gray-500">Ages 13 or above</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => decrementCount('adults')} 
                    className={`p-2 rounded-full border transition ${adults === 0 ? 'border-gray-200 text-gray-300' : 'border-gray-400 hover:border-gray-600'}`}
                    disabled={adults === 0}
                  >
                    <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <span className="w-6 text-center text-sm sm:text-base">{adults}</span>
                  <button 
                    onClick={() => incrementCount('adults')} 
                    className="p-2 rounded-full border border-gray-400 hover:border-gray-600 transition"
                  >
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="border-b pb-4 mb-4">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="font-medium text-sm sm:text-base">Children</p>
                  <p className="text-xs sm:text-sm text-gray-500">Ages 2 – 12</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => decrementCount('children')} 
                    className={`p-2 rounded-full border transition ${children === 0 ? 'border-gray-200 text-gray-300' : 'border-gray-400 hover:border-gray-600'}`}
                    disabled={children === 0}
                  >
                    <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <span className="w-6 text-center text-sm sm:text-base">{children}</span>
                  <button 
                    onClick={() => incrementCount('children')} 
                    className="p-2 rounded-full border border-gray-400 hover:border-gray-600 transition"
                  >
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-sm sm:text-base">Infants</p>
                  <p className="text-xs sm:text-sm text-gray-500">Under 2</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => decrementCount('infants')} 
                    className={`p-2 rounded-full border transition ${infants === 0 ? 'border-gray-200 text-gray-300' : 'border-gray-400 hover:border-gray-600'}`}
                    disabled={infants === 0}
                  >
                    <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <span className="w-6 text-center text-sm sm:text-base">{infants}</span>
                  <button 
                    onClick={() => incrementCount('infants')} 
                    className="p-2 rounded-full border border-gray-400 hover:border-gray-600 transition"
                  >
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
      )}
    </>
  );
}