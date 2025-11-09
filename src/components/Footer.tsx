import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="relative text-white">
      {/* Curved top shape (matches Luca_homes copy) */}
      <div className="pointer-events-none select-none">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="w-full h-[80px] sm:h-[100px] text-white"
        >
          <path
            d="M790.5,93.1c-59.3-5.3-116.8-18-192.6-50c-29.6-12.7-76.9-31-100.5-35.9c-23.6-4.9-52.6-7.8-75.5-5.3
                c-10.2,1.1-22.6,1.4-50.1,7.4c-27.2,6.3-58.2,16.6-79.4,24.7c-41.3,15.9-94.9,21.9-134,22.6C72,58.2,0,25.8,0,25.8V100h1000V65.3
                c0,0-51.5,19.4-106.2,25.7C839.5,97,814.1,95.2,790.5,93.1z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Footer content with brand gradient background */}
      <div className="bg-gradient-to-r from-orange-500 to-blue-600">
        <div className="max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand / About */}
            <div>
              <div className="mb-4">
                <img src="/assets/site-logo.png" alt="Lucacify" className="h-10" />
              </div>
              <p className="text-sm/6 text-white/80">
                Join Lucacify today and give your pet the care they deserve!
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-3 text-white/80">
                <li><a href="#" className="hover:text-white">Browse Properties</a></li>
                <li><a href="#" className="hover:text-white">Categories</a></li>
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Privacy policy</a></li>
              </ul>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="font-semibold mb-4">Contact Information</h3>
              <ul className="space-y-3 text-white/80">
                <li>115 Nnebisi Road, Asaba Delta State</li>
                <li>Phone: <a href="tel:+2349026392025" className="hover:text-white">+234 (902) 639 2025</a></li>
                <li>Email: <a href="mailto:enquiry@lucacify.com" className="hover:text-white">enquiry@lucacify.com</a></li>
              </ul>
            </div>

            {/* Downloads */}
            <div>
              <h3 className="font-semibold mb-4">Support & Downloads</h3>
              <p className="text-white/80 mb-4">Get our mobile app from the stores</p>
              <div className="flex items-center gap-3">
                <img src="/assets/img4.png" alt="App Store" className="h-10" />
                <img src="/assets/img5.png" alt="Google Play" className="h-10" />
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-white/80">
              <a href="https://www.facebook.com/lucacify" target="_blank" rel="noreferrer" className="hover:text-white">Facebook</a>
              <a href="https://www.twitter.com/lucacify" target="_blank" rel="noreferrer" className="hover:text-white">Twitter</a>
              <a href="https://www.instagram.com/lucacify" target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a>
            </div>
            <p className="text-sm text-white/80">© {new Date().getFullYear()} Lucacify. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
