import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { BookingProvider } from './contexts/BookingContext';
import { AuthProvider } from './contexts/AuthContext';
import { PropertyProvider } from './contexts/PropertyContext';
import HomePage from './pages/HomePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import LoginPage from './pages/LoginPage';
import FrontPageStandalone from './pages/FrontPageStandalone';

function AppContent() {
  const handlePropertyClick = (propertyId: string) => {
    window.location.href = `/property/${propertyId}`;
  };

  return (
    <div className="min-h-screen">
      <Routes>
        <Route path="/" element={<HomePage onPropertyClick={handlePropertyClick} />} />
        <Route path="/front" element={<FrontPageStandalone onPropertyClick={handlePropertyClick} />} />
        <Route path="/property/:id" element={<PropertyDetailPage />} />
        <Route path="/login" element={<LoginPage onLoginSuccess={() => { window.location.href = '/'; }} />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <PropertyProvider>
        <BookingProvider>
          <Router>
            <AppContent />
          </Router>
        </BookingProvider>
      </PropertyProvider>
    </AuthProvider>
  );
}

export default App;


