import { Search, Menu, User, Heart, Globe } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';
import UserMenu from './UserMenu';

type HeaderProps = {
  onSearch: (query: string) => void;
};

export default function Header({ onSearch }: HeaderProps) {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 bg-[#FF385C] rounded-lg flex items-center justify-center">
                <Home className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-[#FF385C] hidden sm:block">airbnb</span>
            </div>

            <form onSubmit={handleSearch} className="hidden md:flex items-center border border-gray-300 rounded-full shadow-sm hover:shadow-md transition-shadow">
              <input
                type="text"
                placeholder="Where to?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-6 py-3 rounded-full border-none focus:outline-none text-sm"
              />
              <button
                type="submit"
                className="bg-[#FF385C] text-white rounded-full p-2 mr-2 hover:bg-[#E31C5F] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center gap-4">
              {user && (
                <button className="hidden md:block text-sm font-semibold text-gray-800 hover:bg-gray-100 px-4 py-2 rounded-full transition-colors">
                  Become a Host
                </button>
              )}

              <button className="p-3 hover:bg-gray-100 rounded-full transition-colors">
                <Globe className="w-4 h-4 text-gray-700" />
              </button>

              <div className="relative">
                <button
                  onClick={() => user ? setShowUserMenu(!showUserMenu) : setShowAuthModal(true)}
                  className="flex items-center gap-2 border border-gray-300 rounded-full py-2 px-3 hover:shadow-md transition-shadow"
                >
                  <Menu className="w-4 h-4 text-gray-700" />
                  <div className="w-7 h-7 bg-gray-500 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                </button>

                {showUserMenu && user && (
                  <UserMenu onClose={() => setShowUserMenu(false)} />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </>
  );
}

function Home({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" />
    </svg>
  );
}
