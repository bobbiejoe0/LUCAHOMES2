import { useState } from 'react';

export default function Auth() {
  const [countryCode, setCountryCode] = useState('+234'); // Default to Nigeria
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');

  const countryCodes = [
    { code: '+1', country: 'United States' },
    { code: '+234', country: 'Nigeria' },
    { code: '+44', country: 'United Kingdom' },
    { code: '+91', country: 'India' },
    // Add more country codes as needed
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!phoneNumber) {
      setError('Please enter a phone number');
      return;
    }
    setError('');
    // Add your authentication logic here (e.g., API call)
    console.log(`Submitting with country code: ${countryCode}, phone: ${phoneNumber}`);
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Welcome to LUCA HOMES</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border border-gray-300 rounded-lg p-4">
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-full mb-2 border border-gray-300 rounded p-2"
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
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full border border-gray-300 rounded p-2"
          />
          {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
          <p className="text-sm text-gray-500 mt-1">
            We'll call or text you to confirm your number. Standard message and data rates apply.{' '}
            <a href="#" className="text-rose-500">Privacy Policy</a>.
          </p>
          <button
            type="submit"
            className="w-full mt-4 bg-rose-500 text-white py-2 rounded-lg hover:bg-rose-600 transition"
          >
            Continue
          </button>
        </div>
        <div className="text-center">or</div>
        <button
          type="button"
          className="w-full border border-gray-300 rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition"
        >
          <img
            src="https://www.google.com/favicon.ico"
            alt="Google"
            className="w-5 h-5"
          />
          Continue with Google
        </button>
        <button
          type="button"
          className="w-full border border-gray-300 rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition"
        >
          <img
            src="https://www.apple.com/favicon.ico"
            alt="Apple"
            className="w-5 h-5"
          />
          Continue with Apple
        </button>
        <button
          type="button"
          className="w-full border border-gray-300 rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition"
        >
          <span className="w-5 h-5">📧</span> Continue with email
        </button>
        <button
          type="button"
          className="w-full border border-gray-300 rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-gray-50 transition"
        >
          <img
            src="https://www.facebook.com/favicon.ico"
            alt="Facebook"
            className="w-5 h-5"
          />
          Continue with Facebook
        </button>
      </form>
    </div>
  );
}