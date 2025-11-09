import React, { useState, useEffect, FormEvent } from 'react';
import AdminAuthModal from '../components/AdminAuthModal';
import { supabase, Property } from '../lib/supabase';
import { useProperties } from '../contexts/PropertyContext';
import { cloudinaryUploader, CloudinaryResponse } from '../lib/cloudinary';
import MapComponent from '../components/MapComponent';

interface Stats {
  totalProperties: number;
}

interface NewProperty {
  title: string;
  description: string;
  price_per_night: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  category: Property['category'];
  image_url: string;
  video_url: string;
  rating: string;
  status: 'available' | 'sold_out' | 'booked';
}

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<Stats>({
    totalProperties: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  
  // Authentication states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showAdminAuth, setShowAdminAuth] = useState(true);
  
  // Image upload states
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  
  // Use PropertyContext
  const { properties, addProperty, updateProperty, deleteProperty: deletePropertyFromContext, refreshProperties } = useProperties();
  
  const [newProperty, setNewProperty] = useState<NewProperty>({
    title: '',
    description: '',
    price_per_night: '',
    location: '',
    latitude: null,
    longitude: null,
    category: 'Apartment',
    image_url: '',
    video_url: '',
    rating: '4.5',
    status: 'available'
  });

  // Derive pricing unit label by category for display purposes
  const getUnitLabel = (cat?: Property['category']): 'night' | 'day' | 'full' => {
    switch (cat) {
      case 'Boat':
        return 'day';
      case 'Building & Selling':
      case 'Furniture':
        return 'full';
      case 'Apartment':
      case 'Beach House':
      default:
        return 'night';
    }
  };

  const getUnitTitle = (cat?: Property['category']): string => {
    const u = getUnitLabel(cat);
    if (u === 'full') return 'Full Price';
    return `Price per ${u.charAt(0).toUpperCase()}${u.slice(1)}`;
  };

  // Load data from Supabase
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Loading properties from Supabase...');

      // Refresh properties from context
      await refreshProperties();

      // Calculate stats
      setStats({
        totalProperties: properties.length,
      });
      console.log('Stats calculated:', { 
        properties: properties.length
      });

    } catch (error) {
      console.error('Error loading data:', error);
      setError(`Failed to load data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Check authentication status on component mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const adminAuth = localStorage.getItem('adminAuthenticated');
      
      if (session && adminAuth === 'true') {
        setIsAdminAuthenticated(true);
        setShowAdminAuth(false);
        loadData();
      } else {
        // Clear localStorage if no valid session
        localStorage.removeItem('adminAuthenticated');
      }
    };
    
    checkAuthStatus();
  }, []);

  // Load data when authenticated
  useEffect(() => {
    if (isAdminAuthenticated) {
      loadData();
    }
  }, [isAdminAuthenticated]);

  // Handle admin authentication
  const handleAdminAuthenticate = async (credentials: { email: string; password: string }) => {
    try {
      setLoading(true);
      setError(null);
      
      // Temporary admin credentials for testing
      const TEMP_ADMIN = {
        email: 'admin@lucahomes.com',
        password: 'admin123'
      };

      if (credentials.email === TEMP_ADMIN.email && credentials.password === TEMP_ADMIN.password) {
        // Create a temporary session for admin operations
        console.log('Admin authenticated with temporary credentials');
        setIsAdminAuthenticated(true);
        setShowAdminAuth(false);
        localStorage.setItem('adminAuthenticated', 'true');
        loadData();
      } else {
        // Try Supabase authentication as fallback
        const { data, error } = await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        });

        if (error) {
          throw new Error('Invalid credentials. Use admin@lucahomes.com / admin123 for demo access.');
        }

        console.log('Admin authenticated with Supabase:', data);
        setIsAdminAuthenticated(true);
        setShowAdminAuth(false);
        localStorage.setItem('adminAuthenticated', 'true');
        loadData();
      }
    } catch (error) {
      console.error('Admin login error:', error);
      setError(`Login failed: ${error instanceof Error ? error.message : 'Use admin@lucahomes.com / admin123 for demo access'}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle admin logout
  const handleAdminLogout = async () => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut();
      
      setIsAdminAuthenticated(false);
      setShowAdminAuth(true);
      localStorage.removeItem('adminAuthenticated');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Handle image file selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload image to Cloudinary
  const uploadImageToCloudinary = async (): Promise<string> => {
    if (!selectedImage) {
      throw new Error('No image selected');
    }

    setUploadingImage(true);
    try {
      const response: CloudinaryResponse = await cloudinaryUploader.uploadFile(selectedImage, {
        transformation: {
          width: 800,
          height: 600,
          crop: 'fill',
          quality: 'auto'
        },
        maxFileSize: 5 * 1024 * 1024, // 5MB
        allowedFormats: ['jpg', 'jpeg', 'png', 'webp']
      });
      
      return response.secure_url;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddProperty = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      let imageUrl = newProperty.image_url;
      
      // If an image is selected, upload it to Cloudinary first
      if (selectedImage) {
        try {
          imageUrl = await uploadImageToCloudinary();
        } catch (uploadError) {
          console.error('Error uploading image:', uploadError);
          setError(`Failed to upload image: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
          return;
        }
      }
      
      console.log('Adding new property:', newProperty);
      
      const { data, error } = await supabase
        .from('properties')
        .insert({
          title: newProperty.title,
          description: newProperty.description,
          price_per_night: parseFloat(newProperty.price_per_night),
          location: newProperty.location,
          latitude: newProperty.latitude,
          longitude: newProperty.longitude,
          category: newProperty.category,
          image_url: imageUrl,
          video_url: newProperty.video_url || null,
          rating: parseFloat(newProperty.rating),
          status: newProperty.status,
          total_reviews: 0,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Add property error:', error);
        throw error;
      }

      console.log('Property added successfully:', data);
      
      // Update context state
      if (data) {
        addProperty(data);
        setStats(prev => ({ ...prev, totalProperties: prev.totalProperties + 1 }));
      }
      
      setNewProperty({
        title: '',
        description: '',
        price_per_night: '',
        location: '',
        latitude: null,
        longitude: null,
        category: 'Apartment',
        image_url: '',
        video_url: '',
        rating: '4.5',
        status: 'available'
      });
      setSelectedImage(null);
      setImagePreview('');
      setShowAddProperty(false);
    } catch (error) {
      console.error('Error adding property:', error);
      setError(`Failed to add property: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProperty = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;
    
    try {
      setLoading(true);
      setError(null);
      console.log('Updating property with ID:', editingProperty.id);
      
      const { data, error } = await supabase
        .from('properties')
        .update({
          title: newProperty.title,
          description: newProperty.description,
          price_per_night: parseFloat(newProperty.price_per_night),
          location: newProperty.location,
          latitude: newProperty.latitude,
          longitude: newProperty.longitude,
          category: newProperty.category,
          image_url: newProperty.image_url,
          video_url: newProperty.video_url || null,
          rating: parseFloat(newProperty.rating),
          status: newProperty.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingProperty.id)
        .select();

      if (error) {
        console.error('Update error:', error);
        throw error;
      }

      console.log('Property updated successfully:', data);
      
      // Update context state
      if (data && data.length > 0) {
        updateProperty(editingProperty.id, data[0]);
      }
      
      setEditingProperty(null);
      setNewProperty({
        title: '',
        description: '',
        price_per_night: '',
        location: '',
        latitude: null,
        longitude: null,
        category: 'Apartment',
        image_url: '',
        video_url: '',
        rating: '4.5',
        status: 'available'
      });
      setShowAddProperty(false);
    } catch (error) {
      console.error('Error updating property:', error);
      setError(`Failed to update property: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return;
    
    try {
      setLoading(true);
      setError(null);
      console.log('Deleting property with ID:', id);
      
      const { data, error } = await supabase
        .from('properties')
        .delete()
        .eq('id', id)
        .select();

      if (error) {
        console.error('Delete error:', error);
        throw error;
      }

      console.log('Property deleted successfully:', data);
      
      // Update context state
      deletePropertyFromContext(id);
      setStats(prev => ({ ...prev, totalProperties: prev.totalProperties - 1 }));
      
      // Force refresh properties to ensure consistency
      await refreshProperties();
      
    } catch (error) {
      console.error('Error deleting property:', error);
      setError(`Failed to delete property: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const startEditProperty = (property: Property) => {
    setEditingProperty(property);
    setNewProperty({
      title: property.title,
      description: property.description,
      price_per_night: property.price_per_night.toString(),
      location: property.location,
      latitude: property.latitude || null,
      longitude: property.longitude || null,
      category: property.category,
      image_url: property.image_url,
      video_url: property.video_url || '',
      rating: property.rating.toString(),
      status: property.status || 'available'
    });
    setShowAddProperty(true);
  };

  const cancelEdit = () => {
    setEditingProperty(null);
    setNewProperty({
      title: '',
      description: '',
      price_per_night: '',
      location: '',
      latitude: null,
      longitude: null,
      category: 'Apartment',
      image_url: '',
      video_url: '',
      rating: '4.5',
      status: 'available'
    });
    setSelectedImage(null);
    setImagePreview('');
    setShowAddProperty(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Authentication Modal */}
      <AdminAuthModal
        isOpen={showAdminAuth}
        onClose={() => {}} // Prevent closing without authentication
        onAuthenticate={handleAdminAuthenticate}
        error={error}
        loading={loading}
      />

      {/* Only show admin panel content if authenticated */}
      {isAdminAuthenticated && (
        <>
          {/* Elegant Header */}
          <header className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Manage your properties</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-gray-700">Welcome back</p>
                    <p className="text-xs text-gray-500">admin@example.com</p>
                  </div>
                  <button
                    onClick={handleAdminLogout}
                    className="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white text-xs sm:text-sm font-semibold">A</span>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Clean Navigation */}
          <nav className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex gap-0.5 sm:gap-1 overflow-x-auto scrollbar-hide">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  )},
                  { id: 'properties', label: 'Properties', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  )},
                  { id: 'bookings', label: 'Bookings', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  )},
                  { id: 'users', label: 'Users', icon: (
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  )}
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 py-3 sm:px-6 sm:py-4 font-medium text-xs sm:text-sm transition-all duration-200 border-b-2 whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                        : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.charAt(0)}</span>
                  </button>
                ))}
              </div>
            </div>
          </nav>

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
            {error && (
              <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-sm sm:text-base">
                {error}
                <button 
                  onClick={() => setError(null)}
                  className="ml-2 sm:ml-4 text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            )}
            
            {loading ? (
              <div className="flex items-center justify-center py-12 sm:py-20">
                <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-4 border-gray-200 border-t-blue-600"></div>
              </div>
            ) : (
              <>
                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                  <div className="space-y-4 sm:space-y-6 lg:space-y-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1 sm:mb-2">Total Properties</p>
                            <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.totalProperties}</p>
                          </div>
                          <div className="bg-blue-50 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recent Properties */}
                    <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-100">
                      <div className="p-4 sm:p-6 border-b border-gray-100">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Properties</h3>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">Latest property listings</p>
                      </div>
                      <div className="p-4 sm:p-6">
                        <div className="space-y-3 sm:space-y-4">
                          {properties.slice(0, 5).map((property) => (
                            <div key={property.id} className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-xl hover:bg-gray-100 transition-colors duration-200">
                              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg sm:rounded-xl flex items-center justify-center text-white font-semibold shadow-lg flex-shrink-0">
                                  <span className="text-xs sm:text-sm">{property.title?.charAt(0) || 'P'}</span>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-medium text-gray-900 text-sm sm:text-base truncate">{property.title}</p>
                                  <p className="text-xs sm:text-sm text-gray-500 truncate">{property.location}</p>
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0 ml-2">
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">${property.price_per_night}/{getUnitLabel(property.category)}</p>
                                <p className="text-xs sm:text-sm text-gray-500">⭐ {property.rating}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Properties Tab */}
                {activeTab === 'properties' && (
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Properties</h2>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">Manage your property listings</p>
                      </div>
                      <button
                        onClick={() => setShowAddProperty(true)}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl font-medium hover:shadow-lg transition-all duration-200 flex items-center gap-2 text-sm sm:text-base w-full sm:w-auto justify-center"
                      >
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Property
                      </button>
                    </div>

                    {/* Add/Edit Property Form */}
                    {showAddProperty && (
                      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {editingProperty ? 'Edit Property' : 'Add New Property'}
                          </h3>
                        </div>
                        <form onSubmit={editingProperty ? handleUpdateProperty : handleAddProperty} className="p-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Property Title</label>
                              <input
                                type="text"
                                placeholder="Enter property title"
                                value={newProperty.title}
                                onChange={(e) => setNewProperty({ ...newProperty, title: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                              />
                            </div>
                            
                            {/* Map Component for Location */}
                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Property Location on Map</label>
                              <div className="border border-gray-300 rounded-xl overflow-hidden">
                                <MapComponent 
                                  address={newProperty.location}
                                  latitude={newProperty.latitude}
                                  longitude={newProperty.longitude}
                                  onLocationChange={(address, lat, lng) => {
                                    setNewProperty({ 
                                      ...newProperty, 
                                      location: address,
                                      latitude: lat,
                                      longitude: lng
                                    });
                                  }}
                                  readOnly={false}
                                />
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                              <input
                                type="text"
                                placeholder="Enter location"
                                value={newProperty.location}
                                onChange={(e) => setNewProperty({ ...newProperty, location: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">{getUnitTitle(newProperty.category)}</label>
                              <input
                                type="number"
                                placeholder="0"
                                value={newProperty.price_per_night}
                                onChange={(e) => setNewProperty({ ...newProperty, price_per_night: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                              <select
                                value={newProperty.category}
                                onChange={(e) => setNewProperty({ ...newProperty, category: e.target.value as Property['category'] })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                              >
                                <option value="Standard">Standard</option>
                                <option value="Apartment">Apartment</option>
                                <option value="Boat">Boat</option>
                                <option value="Building & Selling">Building & Selling</option>
                                <option value="Beach House">Beach House</option>
                                <option value="Furniture">Furniture</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Property Status</label>
                              <select
                                value={newProperty.status}
                                onChange={(e) => setNewProperty({ ...newProperty, status: e.target.value as 'available' | 'sold_out' | 'booked' })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                              >
                                <option value="available">Available</option>
                                <option value="sold_out">Sold Out</option>
                                <option value="booked">Booked</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Property Image</label>
                              <div className="space-y-4">
                                {/* File Upload Input */}
                                <div className="flex items-center justify-center w-full">
                                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors duration-200">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                      <svg className="w-8 h-8 mb-4 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
                                      </svg>
                                      <p className="mb-2 text-sm text-gray-500">
                                        <span className="font-semibold">Click to upload</span> or drag and drop
                                      </p>
                                      <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
                                    </div>
                                    <input
                                      type="file"
                                      className="hidden"
                                      accept="image/*"
                                      onChange={handleImageSelect}
                                    />
                                  </label>
                                </div>
                                
                                {/* Image Preview */}
                                {imagePreview && (
                                  <div className="relative">
                                    <img
                                      src={imagePreview}
                                      alt="Preview"
                                      className="w-full h-48 object-cover rounded-xl border border-gray-200"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedImage(null);
                                        setImagePreview('');
                                      }}
                                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors duration-200"
                                    >
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                      </svg>
                                    </button>
                                  </div>
                                )}
                                
                                {/* Alternative: Manual URL Input */}
                                <div className="text-center text-sm text-gray-500">
                                  <span>or</span>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">Image URL (Alternative)</label>
                                  <input
                                    type="url"
                                    placeholder="https://example.com/image.jpg"
                                    value={newProperty.image_url}
                                    onChange={(e) => setNewProperty({ ...newProperty, image_url: e.target.value })}
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    disabled={!!selectedImage}
                                  />
                                  {selectedImage && (
                                    <p className="text-xs text-gray-500 mt-1">
                                      Image file selected. URL input is disabled.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Rating (1-5)</label>
                              <input
                                type="number"
                                placeholder="4.5"
                                min="1"
                                max="5"
                                step="0.1"
                                value={newProperty.rating}
                                onChange={(e) => setNewProperty({ ...newProperty, rating: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Video URL (Optional)</label>
                              <input
                                type="url"
                                placeholder="https://example.com/video.mp4"
                                value={newProperty.video_url}
                                onChange={(e) => setNewProperty({ ...newProperty, video_url: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                              <textarea
                                placeholder="Enter property description"
                                value={newProperty.description}
                                onChange={(e) => setNewProperty({ ...newProperty, description: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 h-32 resize-none"
                                required
                              />
                            </div>
                          </div>
                          <div className="flex gap-4 mt-6">
                            <button
                              type="submit"
                              disabled={loading || uploadingImage}
                              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                            >
                              {uploadingImage ? 'Uploading Image...' : loading ? (editingProperty ? 'Updating...' : 'Adding...') : (editingProperty ? 'Update Property' : 'Add Property')}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors duration-200"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Properties Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {properties.map((property) => (
                        <div key={property.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300">
                          <div className="relative h-48">
                            <img 
                              src={property.image_url} 
                              alt={property.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-semibold text-gray-900 shadow-lg">
                              ⭐ {property.rating}
                            </div>
                          </div>
                          <div className="p-5">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 mb-1">{property.title}</h3>
                                <p className="text-sm text-gray-500">{property.location}</p>
                              </div>
                              <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                                {property.category}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{property.description}</p>
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                              <span className="text-xl font-bold text-gray-900">${property.price_per_night}<span className="text-sm font-normal text-gray-500">/{getUnitLabel(property.category)}</span></span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => startEditProperty(property)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                                  title="Edit"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleDeleteProperty(property.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                  title="Delete"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bookings Tab - Placeholder */}
                {activeTab === 'bookings' && (
                  <div className="space-y-6">
                    <div className="text-center py-20">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Bookings Management</h3>
                      <p className="text-gray-500">This feature is coming soon. You'll be able to manage all property bookings here.</p>
                    </div>
                  </div>
                )}

                {/* Users Tab - Placeholder */}
                {activeTab === 'users' && (
                  <div className="space-y-6">
                    <div className="text-center py-20">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">User Management</h3>
                      <p className="text-gray-500">This feature is coming soon. You'll be able to manage all users here.</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </>
      )}
    </div>
  );
};

export default AdminPanel;
