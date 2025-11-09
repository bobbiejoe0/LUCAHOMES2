# Luca Homes Admin Panel

This is the admin panel for Luca Homes, built with React, TypeScript, and Vite.

## Features

- 🔐 Secure admin authentication
- 🏠 Property management (CRUD operations)
- 🗺️ Interactive map integration for property locations
- 📊 Dashboard with analytics
- 📱 Responsive design
- 🎨 Modern UI with Tailwind CSS

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account
- Cloudinary account

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_cloudinary_upload_preset
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The admin panel will be available at `http://localhost:5174`

## Building for Production

```bash
npm run build
```

## Deployment

This admin panel is configured for deployment on Vercel with the following setup:

- Build command: `npm run build`
- Output directory: `dist`
- Base path: `/admin`

The `vercel.json` file is configured to handle routing and environment variables.

## Admin Access

To access the admin panel, you need:

1. A valid user account in Supabase
2. Admin role assigned in the `profiles` table
3. Valid credentials for the login form

## Security Features

- Role-based access control
- Secure authentication with Supabase
- Protected routes
- Session management
- Login attempt monitoring

## Tech Stack

- **Frontend**: React 18, TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase
- **File Upload**: Cloudinary
- **Maps**: Leaflet
- **Icons**: Lucide React
- **Routing**: React Router DOM

## Project Structure

```
admin/
├── public/
├── src/
│   ├── components/
│   ├── contexts/
│   ├── lib/
│   ├── pages/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vercel.json
└── README.md
```