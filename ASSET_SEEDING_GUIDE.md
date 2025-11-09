Asset seeding guide

Place your images/videos under `public/luca-testing/` with subfolders named by section:

- `cars/` — image and video files for Car section
- `apartment/` — for Apartment properties
- `boat/` — for Boat properties
- `building and selling/` — for Building & Selling properties
- `beach house/` — for Beach House properties
- `furniture/` — for Furniture properties

Then run:

- `npm run seed:assets` — generates `api/dev/seed-assets.json`
- Start dev server: `npm run dev` (ensure it serves `/api/dev/seed-bulk`)
- Seed locally: `npm run seed:bulk` or POST to `/api/dev/seed-bulk` with `{ "count": 10 }` body

On Vercel, the manifest will be used if `api/dev/seed-assets.json` is present in the deployed build. Ensure assets are uploaded to a CDN (e.g., Vercel Blob or Cloudinary) and the manifest contains their public URLs.

Notes:
- If no assets found for a section, the seeder falls back to Unsplash random images.
- Folder names are normalized, so `cars`, `car`, `apartments` will map correctly.