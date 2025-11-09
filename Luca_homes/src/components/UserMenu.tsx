import { LogOut, User, Heart, Home } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useRef } from 'react';

type UserMenuProps = {
  onClose: () => void;
};

export default function UserMenu({ onClose }: UserMenuProps) {
  const { signOut, profile } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  return (
    <div
      ref={menuRef}
      className="absolute right-0 top-14 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50"
    >
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="font-semibold text-sm">{profile?.full_name || 'User'}</div>
        <div className="text-xs text-gray-500">{profile?.email}</div>
      </div>

      <button className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-3">
        <User className="w-4 h-4" />
        Account
      </button>

      <button className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-3">
        <Home className="w-4 h-4" />
        My Listings
      </button>

      <button className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-3">
        <Heart className="w-4 h-4" />
        Favorites
      </button>

      <div className="border-t border-gray-200 mt-2 pt-2">
        <button
          onClick={handleSignOut}
          className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
        >
          <LogOut className="w-4 h-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
