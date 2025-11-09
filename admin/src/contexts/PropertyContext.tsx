import { createContext, useContext, useState, ReactNode } from 'react';
import { supabase, Property } from '../lib/supabase';

interface PropertyContextType {
  properties: Property[];
  loading: boolean;
  error: string | null;
  fetchProperties: () => Promise<void>;
  addProperty: (property: Property) => void;
  updateProperty: (id: string, updatedProperty: Property) => void;
  deleteProperty: (id: string) => void;
  refreshProperties: () => Promise<void>;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

interface PropertyProviderProps {
  children: ReactNode;
}

export function PropertyProvider({ children }: PropertyProviderProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Attempting to fetch properties from Supabase...');
      
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      console.log('Supabase response:', { data, error });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      console.log('Properties fetched successfully:', data?.length || 0);
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`Error fetching properties: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const addProperty = (property: Property) => {
    setProperties(prev => [property, ...prev]);
  };

  const updateProperty = (id: string, updatedProperty: Property) => {
    setProperties(prev => prev.map(p => p.id === id ? updatedProperty : p));
  };

  const deleteProperty = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
  };

  const refreshProperties = async () => {
    await fetchProperties();
  };

  // Don't fetch properties automatically on mount - let components decide when to fetch
  // useEffect(() => {
  //   fetchProperties();
  // }, []);

  const value: PropertyContextType = {
    properties,
    loading,
    error,
    fetchProperties,
    addProperty,
    updateProperty,
    deleteProperty,
    refreshProperties,
  };

  return (
    <PropertyContext.Provider value={value}>
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperties() {
  const context = useContext(PropertyContext);
  if (context === undefined) {
    throw new Error('useProperties must be used within a PropertyProvider');
  }
  return context;
}