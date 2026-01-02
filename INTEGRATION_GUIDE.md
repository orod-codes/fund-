# Frontend-Backend Integration Guide

## Overview
All data is now stored in MongoDB and accessed through the backend API. No mock data or localStorage is used for data persistence.

## Architecture

### Backend (Node.js + Express + MongoDB)
- **Location**: `/backend`
- **Port**: 5000 (default)
- **Database**: MongoDB
- **Models**: User, Campaign, Donation, Category, Blog, Settings

### Frontend (React + TypeScript + Vite)
- **Location**: `/frontend`
- **Port**: 3000 (default)
- **API Service**: `/frontend/services/api.ts`
- **Data Transformers**: `/frontend/services/dataTransformers.ts`

## API Integration

### Authentication
- Login: `POST /api/auth/login`
- Register: `POST /api/auth/register`
- Get Current User: `GET /api/auth/me`

### Campaigns
- Get All: `GET /api/campaigns`
- Get One: `GET /api/campaigns/:id`
- Create: `POST /api/campaigns` (requires auth)
- Update: `PUT /api/campaigns/:id` (requires auth)
- Delete: `DELETE /api/campaigns/:id` (requires auth)

### Donations
- Get All: `GET /api/donations` (requires auth)
- Get One: `GET /api/donations/:id` (requires auth)
- Create: `POST /api/donations` (public)
- Update Status: `PUT /api/donations/:id/status` (requires auth)

### Categories
- Get All: `GET /api/categories`
- Get One: `GET /api/categories/:id`
- Create: `POST /api/categories` (requires auth)
- Update: `PUT /api/categories/:id` (requires auth)
- Delete: `DELETE /api/categories/:id` (requires auth)

### Users
- Get All: `GET /api/users` (requires admin/manager)
- Get One: `GET /api/users/:id` (requires admin/manager)
- Update: `PUT /api/users/:id` (requires admin)
- Delete: `DELETE /api/users/:id` (requires admin)

### Blogs
- Get All: `GET /api/blogs`
- Get One: `GET /api/blogs/:id`
- Create: `POST /api/blogs` (requires auth)
- Update: `PUT /api/blogs/:id` (requires auth)
- Delete: `DELETE /api/blogs/:id` (requires auth)

### Settings
- Get All: `GET /api/settings` (requires admin)
- Get Admin: `GET /api/settings/admin` (requires admin)
- Update: `PUT /api/settings/:key` (requires admin)

## Data Flow

1. **Frontend** makes API call via `services/api.ts`
2. **API Service** sends HTTP request to backend
3. **Backend** processes request, queries/updates MongoDB
4. **Backend** returns JSON response
5. **Frontend** transforms data using `dataTransformers.ts`
6. **Frontend** updates UI with real data

## Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ayirab-fund
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
# Create .env file with MongoDB connection
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# Create .env file with API URL
npm run dev
```

### 3. MongoDB Setup
- Install MongoDB locally or use MongoDB Atlas
- Update `MONGODB_URI` in backend `.env`
- Database will be created automatically on first connection

## Data Models

### Campaign
- Stored in MongoDB `campaigns` collection
- Fields: title, titleAr, description, descriptionAr, category, goalAmount, currentAmount, status, etc.
- Automatically updates `currentAmount` when donations are completed

### Donation
- Stored in MongoDB `donations` collection
- Fields: campaign, donorName, donorEmail, amount, paymentStatus, etc.
- Automatically updates campaign amount when status changes to 'completed'

### Category
- Stored in MongoDB `categories` collection
- Fields: name, nameAr, description, descriptionAr, icon, isActive

### User
- Stored in MongoDB `users` collection
- Fields: name, email, password (hashed), role, isActive
- Super admin created automatically on server start

### Blog
- Stored in MongoDB `blogs` collection
- Fields: title, titleAr, content, contentAr, author, isPublished, views, tags

### Settings
- Stored in MongoDB `settings` collection
- Key-value pairs for configuration
- Admin credentials stored here

## Migration from Mock Data

All pages have been updated to use real API calls:
- ✅ LoginPage - Uses authAPI.login()
- ✅ Dashboard - Uses campaignsAPI and donationsAPI
- ✅ CampaignManagement - Uses campaignsAPI
- ✅ CategoryManagement - Uses categoriesAPI
- ✅ UserManagement - Uses usersAPI
- ✅ Blog - Uses blogsAPI
- ✅ LandingPage - Uses campaignsAPI
- ✅ CampaignListing - Uses campaignsAPI
- ✅ CampaignDetail - Uses campaignsAPI
- ✅ DonatePage - Uses donationsAPI

## Testing

1. Start MongoDB
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm run dev`
4. Login with: `admin@ayrabtech.com` / `ayrabtech@254212@`
5. All data operations will save to MongoDB

## Notes

- All data is persisted in MongoDB
- No localStorage for data storage (only for auth token)
- All CRUD operations go through the API
- Real-time updates when data changes
- Proper error handling and validation


