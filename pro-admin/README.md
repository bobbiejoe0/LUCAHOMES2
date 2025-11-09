# Luca Homes - Professional Admin Panel

A comprehensive admin panel for managing properties, reviews, and all website content for Luca Homes.

## Features

- **Property Management**: Full CRUD operations for properties
- **Image Management**: Upload and manage property images using Vercel Blob
- **Review Management**: Add, edit, delete, and manage property reviews
- **Host Management**: Manage host information and profiles
- **Statistics Dashboard**: View property and review statistics
- **Responsive Design**: Modern, mobile-friendly interface

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase
- **File Storage**: Vercel Blob
- **Build Tool**: Vite
- **Deployment**: Vercel

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
   ```

3. **Development**
   ```bash
   npm run dev
   ```
   The app will run on `http://localhost:3002`

4. **Build**
   ```bash
   npm run build
   ```

## Deployment

### Vercel Deployment

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Environment Variables**
   Set the following environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `BLOB_READ_WRITE_TOKEN`

## Database Schema

The admin panel expects the following Supabase tables:

### Properties Table
```sql
CREATE TABLE properties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  price DECIMAL NOT NULL,
  property_type TEXT NOT NULL,
  bedrooms INTEGER,
  bathrooms INTEGER,
  area INTEGER,
  images TEXT[],
  video_url TEXT,
  amenities TEXT[],
  house_rules TEXT[],
  host_name TEXT,
  host_bio TEXT,
  host_image TEXT,
  host_response_rate INTEGER,
  host_response_time TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  status TEXT DEFAULT 'available',
  check_in_time TEXT,
  check_out_time TEXT,
  minimum_stay INTEGER DEFAULT 1,
  maximum_stay INTEGER DEFAULT 30,
  instant_book BOOLEAN DEFAULT false,
  cancellation_policy TEXT DEFAULT 'moderate',
  average_rating DECIMAL DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Reviews Table
```sql
CREATE TABLE reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  guest_image TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  response TEXT,
  response_date DATE,
  date DATE NOT NULL,
  verified BOOLEAN DEFAULT false,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Usage

1. **Properties**: View, add, edit, and delete properties with full details
2. **Reviews**: Manage property reviews, add host responses, verify reviews
3. **Images**: Upload and manage property and host images
4. **Statistics**: View comprehensive analytics and metrics

## Support

For support or questions, please contact the development team.