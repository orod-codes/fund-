# Admin Settings Configuration

## Overview
The admin credentials are now stored in the database and can be changed through the Settings API. This allows you to update the admin email, password, and name without modifying code.

## How It Works

1. **Initial Setup**: On first server start, default admin credentials are saved to the database Settings collection
2. **Database Storage**: Admin credentials are stored as settings with keys:
   - `admin_email` - Admin email address
   - `admin_password` - Admin password (will be hashed when user is created)
   - `admin_name` - Admin display name

3. **Automatic Sync**: When you update admin settings, the actual admin user account is automatically updated

## API Endpoints

### Get Admin Settings
Get current admin settings (password is not returned for security):
```http
GET /api/settings/admin
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "email": "admin@ayrabtech.com",
    "name": "Super Admin",
    "hasPassword": true
  }
}
```

### Update Admin Email
```http
PUT /api/settings/admin_email
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "value": "newadmin@ayrabtech.com",
  "description": "Updated admin email"
}
```

### Update Admin Password
```http
PUT /api/settings/admin_password
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "value": "newpassword123",
  "description": "Updated admin password"
}
```

### Update Admin Name
```http
PUT /api/settings/admin_name
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "value": "New Admin Name",
  "description": "Updated admin display name"
}
```

### Get All Settings
```http
GET /api/settings
Authorization: Bearer <admin-token>
```

### Get Specific Setting
```http
GET /api/settings/:key
Authorization: Bearer <admin-token>
```

### Update Any Setting
```http
PUT /api/settings/:key
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "value": "new value",
  "description": "Setting description"
}
```

## Security

- All settings endpoints require admin authentication
- Password is never returned in API responses
- When admin credentials are updated, the actual User account is automatically updated
- Password is automatically hashed using bcrypt when the user is created/updated

## Default Credentials

On first run, the system creates:
- **Email**: `admin@ayrabtech.com`
- **Password**: `ayrabtech@254212@`
- **Name**: `Super Admin`

These are stored in the database and can be changed through the Settings API.

## Example: Changing Admin Password

```bash
# 1. Login as admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ayrabtech.com",
    "password": "ayrabtech@254212@"
  }'

# 2. Update password using the token from step 1
curl -X PUT http://localhost:5000/api/settings/admin_password \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "mynewpassword123",
    "description": "Updated admin password"
  }'
```

After updating, the admin user account will be automatically updated. You can login with the new password on next login.

## Notes

- Changes to admin credentials take effect immediately
- The admin user account is automatically created/updated when settings change
- If the admin user doesn't exist, it will be created on next server restart
- Settings are stored in MongoDB `settings` collection


