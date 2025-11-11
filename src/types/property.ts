// Type definition for property data returned by the /api/properties endpoint
interface Property {
  id: string; // Converted from MongoDB _id
  name: string;
  description: string;
  category: string;
  price: number;
  image_url: string;
  duration?: string; // Optional for properties without duration data
  highlights?: string[]; // Optional for properties without highlight tags
  location?: string; // Optional additional field for future use
  rating?: number; // Optional additional field for future use
}

export default Property;