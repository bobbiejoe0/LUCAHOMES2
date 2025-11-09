import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    countryCode: '+234'
  });
  const [error, setError] = useState('');

  const countryCodes = [
    { code: '+1', country: 'United States' },
    { code: '+234', country: 'Nigeria' },
    { code: '+44', country: 'United Kingdom' },
    { code: '+91', country: 'India' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.phone) {
      setError('Please fill in all required fields');
      return;
    }

    if (isSignUp && !formData.name) {
      setError('Please enter your name');
      return;
    }

    // Simulate authentication
    const userData = {
      id: Math.random().toString(36).substring(7),
      email: formData.email,
      name: formData.name || formData.email.split('@')[0],
      phone: `${formData.countryCode}${formData.phone}`
    };

    login(userData);
    onClose();
  };

  const handleSocialLogin = (provider: string) => {
    // Simulate social login
    const userData = {
      id: Math.random().toString(36).substring(7),
      email: `user@${provider}.com`,
      name: `${provider} User`,
      phone: '+234123456789'
    };
    login(userData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-xl sm:rounded-2xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold">
              {isSignUp ? 'Sign up' : 'Log in'} to LUCA HOMES
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            {isSignUp && (
              <div>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 sm:p-3 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm sm:text-base"
                />
              </div>
            )}

            <div>
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 sm:p-3 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm sm:text-base"
              />
            </div>

            <div className="border border-gray-300 rounded-lg p-2.5 sm:p-3">
              <select
                value={formData.countryCode}
                onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                className="w-full mb-2 border-0 focus:outline-none text-sm sm:text-base"
              >
                {countryCodes.map(({ code, country }) => (
                  <option key={code} value={code}>
                    {country} ({code})
                  </option>
                ))}
              </select>
              <input
                type="tel"
                placeholder="Phone number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border-0 focus:outline-none text-sm sm:text-base"
              />
            </div>

            {error && <p className="text-xs sm:text-sm text-red-500">{error}</p>}

            <p className="text-xs sm:text-sm text-gray-500">
              We'll call or text you to confirm your number. Standard message and data rates apply.{' '}
              <a href="#" className="text-rose-500 hover:underline">Privacy Policy</a>
            </p>

            <button
              type="submit"
              className="w-full bg-rose-500 text-white py-2.5 sm:py-3 rounded-lg hover:bg-rose-600 transition font-medium text-sm sm:text-base"
            >
              Continue
            </button>
          </form>

          <div className="my-4 sm:my-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-xs sm:text-sm">
                <span className="px-2 bg-white text-gray-500">or</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 sm:space-y-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
              className="w-full border border-gray-300 rounded-lg py-2.5 sm:py-3 flex items-center justify-center gap-2 sm:gap-3 hover:bg-gray-50 transition text-sm sm:text-base"
            >
              <img
                src="https://www.google.com/favicon.ico"
                alt="Google"
                className="w-4 h-4 sm:w-5 sm:h-5"
              />
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('apple')}
              className="w-full border border-gray-300 rounded-lg py-2.5 sm:py-3 flex items-center justify-center gap-2 sm:gap-3 hover:bg-gray-50 transition text-sm sm:text-base"
            >
              <img
                src="https://www.apple.com/favicon.ico"
                alt="Apple"
                className="w-4 h-4 sm:w-5 sm:h-5"
              />
              Continue with Apple
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('facebook')}
              className="w-full border border-gray-300 rounded-lg py-2.5 sm:py-3 flex items-center justify-center gap-2 sm:gap-3 hover:bg-gray-50 transition text-sm sm:text-base"
            >
              <img
                src="https://www.facebook.com/favicon.ico"
                alt="Facebook"
                className="w-4 h-4 sm:w-5 sm:h-5"
              />
              Continue with Facebook
            </button>
          </div>

          <div className="mt-4 sm:mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-rose-500 hover:underline text-sm sm:text-base"
            >
              {isSignUp ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}