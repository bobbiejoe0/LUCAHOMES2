Luca Homes Deployment Guide

Overview
- Deploy two sites: public (root) and pro-admin (admin panel).
- Each deploys independently on Vercel with serverless APIs.

Public Site (root)
- Build command: `npm run build`
- Output dir: `dist`
- Framework: `vite`
- Routes handled by root `vercel.json` (includes `/api/*`).
- Env vars:
  - `MONGODB_URI` (optional for global fallback)
  - `MONGODB_DB_NAME` (optional; defaults to `lucahomes`)
  - `VITE_PUBLIC_API_BASE_URL` (set to your public site base URL for cross-domain fetch)

Pro Admin Site (`pro-admin`)
- Build command: `npm run build`
- Output dir: `dist`
- Additional serverless APIs under `pro-admin/api/*`.
- Env vars:
  - `MONGODB_URI` and `MONGODB_DB_NAME` for CRUD endpoints
  - `BLOB_READ_WRITE_TOKEN` if using Vercel Blob

Monorepo Setup on Vercel
- Create two projects: one for root, one for `pro-admin`.
- Public project settings:
  - Root Directory: `/`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Install Command: `npm install`
  - Production Env: `VITE_PUBLIC_API_BASE_URL=https://<your-public-domain>`
- Pro Admin project settings:
  - Root Directory: `pro-admin`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Install Command: `npm install`
  - Production Env: `MONGODB_URI`, `MONGODB_DB_NAME`, `BLOB_READ_WRITE_TOKEN`

Global Property Detail Fallback
- When MongoDB isn’t configured on Public, the detail API returns `{ data: null }`.
- The UI shows “Property Not Found” gracefully.

Testing
- Public: open `/api/hello` and `/api/properties` to verify APIs.
- Admin: open `/api/properties` (GET) and create via POST.

Notes
- If the public site needs to call admin APIs hosted on a different domain, set `VITE_PUBLIC_API_BASE_URL` accordingly.
- Ensure CORS headers are present (already included in APIs).