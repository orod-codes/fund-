# Ayirab Backend API

Backend API for the Ayirab Fundraising Platform built with Node.js, Express, TypeScript, and MongoDB.

## Features

- 🔐 JWT Authentication
- 📊 Campaign Management
- 💰 Donation Processing
- 👥 User Management
- 📝 Blog Management
- 🏷️ Category Management
- 🛡️ Role-based Access Control (Admin, Manager, Viewer)

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ayirab-fund
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Campaigns
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/:id` - Get single campaign
- `POST /api/campaigns` - Create campaign (protected)
- `PUT /api/campaigns/:id` - Update campaign (protected)
- `DELETE /api/campaigns/:id` - Delete campaign (protected)

### Donations
- `POST /api/donations` - Create donation (public)
- `GET /api/donations` - Get all donations (protected)
- `GET /api/donations/:id` - Get single donation (protected)
- `PUT /api/donations/:id/status` - Update donation status (protected)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create category (protected)
- `PUT /api/categories/:id` - Update category (protected)
- `DELETE /api/categories/:id` - Delete category (protected)

### Users
- `GET /api/users` - Get all users (protected, admin/manager)
- `GET /api/users/:id` - Get single user (protected, admin/manager)
- `PUT /api/users/:id` - Update user (protected, admin)
- `DELETE /api/users/:id` - Delete user (protected, admin)

### Blogs
- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs` - Create blog (protected)
- `PUT /api/blogs/:id` - Update blog (protected)
- `DELETE /api/blogs/:id` - Delete blog (protected)

## Authentication

Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-token>
```

## User Roles

- **admin**: Full access to all features
- **manager**: Can create and manage campaigns, categories, blogs
- **viewer**: Read-only access

## Database Models

- **User**: User accounts with authentication
- **Campaign**: Fundraising campaigns
- **Donation**: Donation records
- **Category**: Campaign categories
- **Blog**: Blog posts

## Error Handling

The API returns errors in the following format:
```json
{
  "success": false,
  "message": "Error message"
}
```

## License

ISC


