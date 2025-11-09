import { useState, useEffect, FormEvent } from 'react';
import { Link } from 'react-router-dom';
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
  category: Property['category'];
  image_url: string;
  video_url: string;
  rating: string;
  status: 'available' | 'unavailable' | 'maintenance';
  latitude: number | null;
  longitude: number | null;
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
  
  // Remove duplicate authentication states - handled by App.tsx routing
  
  const { properties, addProperty, updateProperty, deleteProperty: deletePropertyFromContext, loading: propertiesLoading, fetchProperties } = useProperties();
  
  const [newProperty, setNewProperty] = useState<NewProperty>({
    title: '',
    description: '',
    price_per_night: '',
    location: '',
    category: 'Standard',
    image_url: '',
    video_url: '',
    rating: '4.5',
    status: 'available',
    latitude: null,
    longitude: null
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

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

  // Title text for price input based on category
  const getUnitTitle = (cat?: Property['category']): string => {
    const unit = getUnitLabel(cat);
    if (unit === 'day') return 'Price per Day ($)';
    if (unit === 'full') return 'Full Price ($)';
    return 'Price per Night ($)';
  };

  useEffect(() => {
    fetchStats();
    fetchProperties(); // Fetch properties on component mount
  }, []);

  // Remove authentication functions - handled by App.tsx routing

  const fetchStats = async () => {
    try {
      setLoading(true);
      const { count } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true });
      
      setStats({
        totalProperties: count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File): Promise<string> => {
    setUploadingImage(true);
    try {
      const response: CloudinaryResponse = await cloudinaryUploader.uploadFile(file);
      return response.secure_url;
    } catch (error) {
      console.error('Image upload error:', error);
      throw new Error('Failed to upload image');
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
      
      if (imageFile) {
        imageUrl = await handleImageUpload(imageFile);
      }
      
      const { data, error } = await supabase
        .from('properties')
        .insert([
          {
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
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();

      if (error) {
        console.error('Insert error:', error);
        throw error;
      }

      console.log('Property added successfully:', data);
      
      // Update context state
      if (data && data.length > 0) {
        addProperty(data[0]);
      }
      
      // Reset form
      setNewProperty({
        title: '',
        description: '',
        price_per_night: '',
        location: '',
        category: 'Standard',
        image_url: '',
        video_url: '',
        rating: '4.5',
        status: 'available',
        latitude: null,
        longitude: null
      });
      setImageFile(null);
      setShowAddProperty(false);
      
      // Refresh stats
      await fetchStats();
    } catch (error: any) {
      console.error('Error adding property:', error);
      setError(`Failed to add property: ${error.message || 'Unknown error'}`);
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
        category: 'Standard',
        image_url: '',
        video_url: '',
        rating: '4.5',
        status: 'available',
        latitude: null,
        longitude: null
      });
      setShowAddProperty(false);
    } catch (error: any) {
      console.error('Error updating property:', error);
      setError(`Failed to update property: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this property?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', propertyId);

      if (error) {
        throw error;
      }

      // Update context state
      deletePropertyFromContext(propertyId);
      
      // Refresh stats
      await fetchStats();
    } catch (error: any) {
      console.error('Error deleting property:', error);
      setError(`Failed to delete property: ${error.message || 'Unknown error'}`);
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
      category: property.category,
      image_url: property.image_url,
      video_url: property.video_url || '',
      rating: property.rating.toString(),
      status: property.status || 'available',
      latitude: property.latitude || null,
      longitude: property.longitude || null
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
      category: 'Standard',
      image_url: '',
      video_url: '',
      rating: '4.5',
      status: 'available',
      latitude: null,
      longitude: null
    });
    setShowAddProperty(false);
  };

  // Remove the authentication check - handled by App.tsx routing

  return (
    <div className="min-h-screen w-full bg-gray-100 overflow-x-hidden">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Link to="/" reloadDocument aria-label="Go to admin home" className="text-2xl font-bold text-gray-900 hover:text-gray-700 transition-colors">
                Luca Homes Admin
              </Link>
            </div>
            <button
              onClick={() => {
                // Just reload the page since there's no authentication required
                window.location.reload();
              }}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('properties')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'properties'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Properties
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="w-full mx-auto py-6 px-4 sm:px-6 lg:px-8 max-w-7xl">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="py-6">
            <div className="border-4 border-dashed border-gray-200 rounded-lg p-4 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
              
              {loading ? (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading stats...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                            <span className="text-white font-bold">P</span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Total Properties
                            </dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {stats.totalProperties}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'properties' && (
          <div className="py-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h2 className="text-2xl font-bold text-gray-900">Properties</h2>
              <button
                onClick={() => setShowAddProperty(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Property
              </button>
            </div>

            {propertiesLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading properties...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {properties.map((property) => (
                  <div key={property.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                    <img
                      src={property.image_url}
                      alt={property.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {property.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-2">{property.location}</p>
                      <p className="text-blue-600 font-bold mb-2">
                        ${property.price_per_night}/{getUnitLabel(property.category)}
                      </p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-500">
                          Rating: {property.rating}/5
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          property.status === 'available' 
                            ? 'bg-green-100 text-green-800'
                            : property.status === 'unavailable'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {property.status || 'available'}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => startEditProperty(property)}
                          className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProperty(property.id)}
                          className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Property Modal */}
        {showAddProperty && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">
                    {editingProperty ? 'Edit Property' : 'Add New Property'}
                  </h3>
                  <button
                    onClick={cancelEdit}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={editingProperty ? handleUpdateProperty : handleAddProperty} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={newProperty.title}
                      onChange={(e) => setNewProperty(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={newProperty.description}
                      onChange={(e) => setNewProperty(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {getUnitTitle(newProperty.category)}
                      </label>
                      <input
                        type="number"
                        value={newProperty.price_per_night}
                        onChange={(e) => setNewProperty(prev => ({ ...prev, price_per_night: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                        min="0"
                        step="0.01"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Rating
                      </label>
                      <input
                        type="number"
                        value={newProperty.rating}
                        onChange={(e) => setNewProperty(prev => ({ ...prev, rating: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                        min="0"
                        max="5"
                        step="0.1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={newProperty.location}
                      onChange={(e) => setNewProperty(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category
                      </label>
                      <select
                        value={newProperty.category}
                        onChange={(e) => setNewProperty(prev => ({ ...prev, category: e.target.value as Property['category'] }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="Standard">Standard</option>
                        <option value="Premium">Premium</option>
                        <option value="Luxury">Luxury</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <select
                        value={newProperty.status}
                        onChange={(e) => setNewProperty(prev => ({ ...prev, status: e.target.value as 'available' | 'unavailable' | 'maintenance' }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="available">Available</option>
                        <option value="unavailable">Unavailable</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Image URL
                    </label>
                    <input
                      type="url"
                      value={newProperty.image_url}
                      onChange={(e) => setNewProperty(prev => ({ ...prev, image_url: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Video URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={newProperty.video_url}
                      onChange={(e) => setNewProperty(prev => ({ ...prev, video_url: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location on Map (Click to select)
                    </label>
                    <div className="h-64 border border-gray-300 rounded-md overflow-hidden">
                      <MapComponent
                        address={newProperty.location}
                        latitude={newProperty.latitude}
                        longitude={newProperty.longitude}
                        onLocationChange={(address, lat, lng) => {
                          setNewProperty(prev => ({
                            ...prev,
                            location: address,
                            latitude: lat,
                            longitude: lng
                          }));
                        }}
                      />
                    </div>
                    {newProperty.latitude && newProperty.longitude && (
                      <p className="text-sm text-gray-600 mt-1">
                        Selected: {newProperty.latitude.toFixed(6)}, {newProperty.longitude.toFixed(6)}
                      </p>
                    )}
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="submit"
                      disabled={loading || uploadingImage}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                      {loading || uploadingImage ? 'Processing...' : (editingProperty ? 'Update Property' : 'Add Property')}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
