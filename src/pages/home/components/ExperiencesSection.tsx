
import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/base/Button';
import { Property } from '../../../types/property'; // Assuming a Property type exists

export const ExperiencesSection: React.FC = () => {
  const [experiences, setExperiences] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        const response = await fetch(`/api/properties`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const { data } = await response.json();
        setExperiences(data.filter((experience) => experience.category === 'experiences'));
      } catch (error) {
        setError("Failed to fetch experiences.");
        console.error("Error fetching experiences:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExperiences();
  }, []);

  if (loading) {
    return (
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xl text-gray-600">Loading experiences...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xl text-red-600">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h3 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Curated Experiences
          </h3>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Beyond yacht charters, we offer bespoke maritime experiences designed to create lasting memories
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {experiences.map((experience) => (
            <div key={experience.id} className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-2xl mb-6">
                <img
                  src={experience.image_url || 'https://via.placeholder.com/500x350'} // Use image_url from API or placeholder
                  alt={experience.name}
                  className="w-full h-64 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <div className="text-sm font-medium mb-1">{experience.duration || 'N/A'}</div>
                  <div className="text-2xl font-bold">${experience.price?.toLocaleString() || 'N/A'}</div>
                </div>
              </div>
              
              <div>
                <h4 className="text-2xl font-bold text-gray-900 mb-3">{experience.name}</h4>
                <p className="text-gray-600 mb-4 leading-relaxed">{experience.description}</p>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {experience.highlights?.map((highlight, index) => (
                    <span
                      key={index}
                      className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {highlight}
                    </span>
                  ))}
                </div>

                <Button variant="outline" className="w-full group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300">
                  Learn More
                  <i className="ri-arrow-right-line ml-2"></i>
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button variant="secondary" size="lg" className="px-12">
            Explore All Experiences
            <i className="ri-compass-line ml-2"></i>
          </Button>
        </div>
      </div>
    </section>
  );
};
