import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../base/Button';

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  const handlePropertiesClick = () => {
    navigate('/properties');
    setIsMenuOpen(false);
  };

  const handleContactClick = () => {
    navigate('/contact');
    setIsMenuOpen(false);
  };

  const handleAIAssistant = () => {
    const widget = document.querySelector('#vapi-widget-floating-button') as HTMLElement;
    if (widget) {
      widget.click();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-lg">
      <div className="w-full px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 cursor-pointer" style={{ fontFamily: 'Pacifico, serif' }} onClick={() => navigate('/')}>
              Luca Homes
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8">
            <button 
              onClick={() => navigate('/')}
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium text-sm xl:text-base cursor-pointer"
            >
              Home
            </button>
            <button 
              onClick={handlePropertiesClick}
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium text-sm xl:text-base cursor-pointer"
            >
              Properties
            </button>
            <button 
              onClick={handleContactClick}
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium text-sm xl:text-base cursor-pointer"
            >
              Contact
            </button>
            <button 
              onClick={handleAIAssistant}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm xl:text-base cursor-pointer whitespace-nowrap"
            >
              <i className="ri-robot-2-line mr-2"></i>
              AI Assistant
            </button>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-3 xl:space-x-4">
            <Button variant="outline" size="sm" className="text-sm xl:text-base px-4 xl:px-6 py-2 xl:py-2.5 whitespace-nowrap">
              Sign In
            </Button>
            {/* Removed List Property button as requested */}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Toggle menu"
          >
            <i className={`text-xl transition-transform duration-300 ${isMenuOpen ? 'ri-close-line' : 'ri-menu-line'}`}></i>
          </button>
        </div>

        {/* Mobile Navigation */}
        <div className={`lg:hidden transition-all duration-300 ease-in-out ${isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
          <nav className="py-4 space-y-3 border-t border-gray-200">
            <button 
              onClick={() => navigate('/')}
              className="block w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium cursor-pointer"
            >
              Home
            </button>
            <button 
              onClick={handlePropertiesClick}
              className="block w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium cursor-pointer"
            >
              Properties
            </button>
            <button 
              onClick={handleContactClick}
              className="block w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium cursor-pointer"
            >
              Contact
            </button>
            <button 
              onClick={handleAIAssistant}
              className="block w-full text-left px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium cursor-pointer"
            >
              <i className="ri-robot-2-line mr-2"></i>
              AI Assistant
            </button>
            
            <div className="pt-3 space-y-2 border-t border-gray-200">
               <Button variant="outline" size="sm" className="w-full text-sm py-2.5 whitespace-nowrap">
                 Sign In
               </Button>
               {/* Removed List Property button in mobile menu as requested */}
             </div>
          </nav>
        </div>
      </div>
    </header>
  );
};
