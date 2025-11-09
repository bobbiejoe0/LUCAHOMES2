-- Add sample properties with images for different categories

-- Boat Properties
INSERT INTO properties (title, description, price_per_night, location, category, image_url, video_url, rating) VALUES
('Luxury Yacht Marina Bay', 'Experience the ultimate luxury on this stunning 60-foot yacht. Perfect for romantic getaways or family adventures. Features include spacious deck, modern amenities, and professional crew service.', 450, 'Marina Bay, Singapore', 'Boat', 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.8),

('Sailboat Adventure', 'Classic sailing experience on a beautiful 40-foot sailboat. Learn to sail or just relax while our experienced captain takes you on an unforgettable journey through crystal clear waters.', 280, 'Key West, Florida', 'Boat', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.6),

('Catamaran Paradise', 'Spacious catamaran perfect for groups up to 12 people. Features multiple bedrooms, full kitchen, and expansive deck space. Ideal for island hopping and snorkeling adventures.', 380, 'Bahamas', 'Boat', 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.9);

-- Furniture Properties
INSERT INTO properties (title, description, price_per_night, location, category, image_url, video_url, rating) VALUES
('Modern Living Room Set', 'Complete modern living room furniture set including sectional sofa, coffee table, and accent chairs. Perfect for staging your home or temporary furnished living.', 85, 'Downtown Los Angeles', 'Furniture', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2058&q=80', null, 4.4),

('Luxury Bedroom Suite', 'Elegant bedroom furniture set featuring king-size bed, matching nightstands, dresser, and wardrobe. High-quality materials and sophisticated design for the perfect bedroom setup.', 120, 'Manhattan, New York', 'Furniture', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.7),

('Executive Office Setup', 'Professional office furniture package including executive desk, ergonomic chair, bookshelf, and filing cabinet. Perfect for home office or temporary workspace needs.', 95, 'Chicago, Illinois', 'Furniture', 'https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2004&q=80', null, 4.5);

-- Apartment Properties
INSERT INTO properties (title, description, price_per_night, location, category, image_url, video_url, rating) VALUES
('Downtown Luxury Loft', 'Stunning modern loft in the heart of downtown with floor-to-ceiling windows, exposed brick walls, and premium amenities. Walking distance to restaurants, shopping, and entertainment.', 220, 'Downtown Seattle', 'Apartment', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.8),

('Cozy Studio Apartment', 'Charming studio apartment with modern amenities and city views. Perfect for solo travelers or couples. Features full kitchen, comfortable sleeping area, and high-speed internet.', 150, 'Brooklyn, New York', 'Apartment', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2080&q=80', null, 4.3),

('Penthouse Suite', 'Luxurious penthouse with panoramic city views, private terrace, and premium furnishings. Features 2 bedrooms, 2 bathrooms, gourmet kitchen, and concierge services.', 450, 'Miami Beach, Florida', 'Apartment', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.9);

-- Beach House Properties
INSERT INTO properties (title, description, price_per_night, location, category, image_url, video_url, rating) VALUES
('Oceanfront Villa', 'Spectacular beachfront villa with direct beach access, infinity pool, and breathtaking ocean views. Features 4 bedrooms, gourmet kitchen, and expansive outdoor living spaces.', 650, 'Malibu, California', 'Beach House', 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.9),

('Tropical Beach Bungalow', 'Charming beach bungalow just steps from pristine white sand beaches. Features open-air design, tropical gardens, and all the amenities for a perfect beach vacation.', 320, 'Tulum, Mexico', 'Beach House', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2080&q=80', null, 4.7),

('Coastal Cottage Retreat', 'Cozy coastal cottage with stunning sunset views and private beach access. Perfect for romantic getaways with fireplace, hot tub, and charming nautical decor.', 280, 'Cape Cod, Massachusetts', 'Beach House', 'https://images.unsplash.com/photo-1520637836862-4d197d17c93a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80', null, 4.6);

-- Building & Selling Properties
INSERT INTO properties (title, description, price_per_night, location, category, image_url, video_url, rating) VALUES
('Modern Construction Site Office', 'Fully equipped temporary office space for construction projects. Features meeting rooms, drafting tables, and all necessary amenities for construction management teams.', 180, 'Austin, Texas', 'Building & Selling', 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80', null, 4.2),

('Luxury Show Home', 'Beautifully staged model home showcasing the latest in modern design and smart home technology. Perfect for real estate professionals and potential buyers to experience luxury living.', 350, 'Scottsdale, Arizona', 'Building & Selling', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2075&q=80', null, 4.8),

('Development Sales Center', 'Professional sales center for new development projects. Features interactive displays, model units, and comfortable meeting spaces for client presentations and property sales.', 250, 'Denver, Colorado', 'Building & Selling', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2073&q=80', null, 4.4);