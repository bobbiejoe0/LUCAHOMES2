import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchProperties as fetchPropertiesFromApi, PublicProperty } from '../lib/api';

interface PropertyContextType {
  properties: PublicProperty[];
  loading: boolean;
  error: string | null;
  fetchProperties: () => Promise<void>;
  addProperty: (property: PublicProperty) => void;
  updateProperty: (id: string, updatedProperty: PublicProperty) => void;
  deleteProperty: (id: string) => void;
  refreshProperties: () => Promise<void>;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

interface PropertyProviderProps {
  children: ReactNode;
}

export function PropertyProvider({ children }: PropertyProviderProps) {
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchPropertiesFromApi();
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      const msg = error instanceof Error ? error.message : 'Unknown error';
      setError(`Failed to fetch properties: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const addProperty = (property: PublicProperty) => {
    setProperties(prev => [property, ...prev]);
  };

  const updateProperty = (id: string, updatedProperty: PublicProperty) => {
    setProperties(prev => prev.map(p => p.id === id ? updatedProperty : p));
  };

  const deleteProperty = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
  };

  const refreshProperties = async () => {
    await fetchProperties();
  };

  // Initial fetch on mount
  useEffect(() => {
    fetchProperties();
  }, []);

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