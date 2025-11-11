import React from 'react';
import { Header } from '../../components/feature/Header';
import { HeroSection } from './components/HeroSection';
import { PropertyCategories } from './components/PropertyCategories';
import { Footer } from './components/Footer';

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <HeroSection />
        <div id="properties">
          <PropertyCategories />
        </div>
        {/* Experiences section removed as requested */}
        <div id="contact">
          <Footer />
        </div>
      </main>
    </div>
  );
};

export default HomePage;