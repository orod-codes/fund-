# Ayirab Project Structure

## Overview
This project has been reorganized into a frontend and backend architecture.

## Directory Structure

```
ayirab/
├── frontend/          # React + TypeScript + Vite application
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── ...
│
└── backend/           # Node.js + Express + MongoDB API
    ├── src/
    │   ├── config/        # Database configuration
    │   ├── controllers/   # Business logic
    │   ├── middleware/    # Auth & error handling
    │   ├── models/        # MongoDB models
    │   ├── routes/        # API routes
    │   ├── utils/         # Helper functions
    │   └── server.ts      # Main server file
    ├── package.json
    ├── tsconfig.json
    └── .env
```

## Backend Features

### Models
- **User**: Authentication and user management
- **Campaign**: Fundraising campaigns
- **Donation**: Donation records
- **Category**: Campaign categories
- **Blog**: Blog posts

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

#### Campaigns
- `GET /api/campaigns` - List all campaigns
- `GET /api/campaigns/:id` - Get campaign details
- `POST /api/campaigns` - Create campaign (protected)
- `PUT /api/campaigns/:id` - Update campaign (protected)
- `DELETE /api/campaigns/:id` - Delete campaign (protected)

#### Donations
- `POST /api/donations` - Create donation (public)
- `GET /api/donations` - List donations (protected)
- `GET /api/donations/:id` - Get donation (protected)
- `PUT /api/donations/:id/status` - Update status (protected)

#### Categories
- `GET /api/categories` - List categories
- `GET /api/categories/:id` - Get category
- `POST /api/categories` - Create category (protected)
- `PUT /api/categories/:id` - Update category (protected)
- `DELETE /api/categories/:id` - Delete category (protected)

#### Users
- `GET /api/users` - List users (admin/manager)
- `GET /api/users/:id` - Get user (admin/manager)
- `PUT /api/users/:id` - Update user (admin)
- `DELETE /api/users/:id` - Delete user (admin)

#### Blogs
- `GET /api/blogs` - List blogs
- `GET /api/blogs/:id` - Get blog post
- `POST /api/blogs` - Create blog (protected)
- `PUT /api/blogs/:id` - Update blog (protected)
- `DELETE /api/blogs/:id` - Delete blog (protected)

## Getting Started

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# Edit .env file with your MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/ayirab-fund
```

4. Start MongoDB (if running locally):
```bash
# Make sure MongoDB is running on your system
```

5. Run the server:
```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

## Technology Stack

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React
- TypeScript
- Vite
- React Router

## Authentication

The API uses JWT tokens for authentication. Include the token in requests:
```
Authorization: Bearer <your-token>
```

## User Roles

- **admin**: Full system access
- **manager**: Can manage campaigns, categories, and blogs
- **viewer**: Read-only access


