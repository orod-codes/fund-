# MongoDB Database Setup

## Database Name
`ayirab-fund` (or as specified in MONGODB_URI)

## Collections

### 1. users
Stores all user accounts including admin, managers, and viewers.

**Schema:**
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: 'admin', 'manager', 'viewer'),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- email (unique)

### 2. campaigns
Stores all fundraising campaigns.

**Schema:**
```javascript
{
  title: String (required),
  titleAr: String (required),
  description: String (required),
  descriptionAr: String (required),
  category: ObjectId (ref: 'Category'),
  goalAmount: Number (required),
  currentAmount: Number (default: 0),
  image: String,
  images: [String],
  status: String (enum: 'active', 'completed', 'paused', 'cancelled'),
  startDate: Date (default: now),
  endDate: Date,
  createdBy: ObjectId (ref: 'User'),
  isVerified: Boolean (default: false),
  isFeatured: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- status, isFeatured
- category

**Auto-updates:**
- `currentAmount` is automatically updated when donations are completed

### 3. donations
Stores all donation records.

**Schema:**
```javascript
{
  campaign: ObjectId (ref: 'Campaign', required),
  donorName: String (required),
  donorEmail: String,
  donorPhone: String,
  amount: Number (required, min: 0.01),
  paymentMethod: String (enum: 'card', 'bank_transfer', 'other'),
  paymentStatus: String (enum: 'pending', 'completed', 'failed', 'refunded'),
  transactionId: String,
  isAnonymous: Boolean (default: false),
  message: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- campaign, createdAt
- paymentStatus

**Auto-updates:**
- When status changes to 'completed', updates campaign.currentAmount
- When status changes from 'completed', decreases campaign.currentAmount

### 4. categories
Stores campaign categories.

**Schema:**
```javascript
{
  name: String (required),
  nameAr: String (required),
  description: String,
  descriptionAr: String,
  icon: String,
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- name (unique)

### 5. blogs
Stores blog posts.

**Schema:**
```javascript
{
  title: String (required),
  titleAr: String (required),
  content: String (required),
  contentAr: String (required),
  excerpt: String,
  excerptAr: String,
  image: String,
  author: ObjectId (ref: 'User'),
  isPublished: Boolean (default: false),
  publishedAt: Date,
  views: Number (default: 0),
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- isPublished, publishedAt
- tags

### 6. settings
Stores system configuration and admin credentials.

**Schema:**
```javascript
{
  key: String (required, unique),
  value: Mixed (required),
  description: String,
  updatedBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- key (unique)

**Default Settings:**
- `admin_email`: 'admin@ayrabtech.com'
- `admin_password`: 'ayrabtech@254212@'
- `admin_name`: 'Super Admin'

## Initial Data

### Super Admin User
Created automatically on server start:
- Email: `admin@ayrabtech.com`
- Password: `ayrabtech@254212@`
- Role: `admin`
- Name: `Super Admin`

Credentials can be changed via Settings API.

## Data Relationships

```
User (1) ──< (many) Campaigns
User (1) ──< (many) Blogs
Category (1) ──< (many) Campaigns
Campaign (1) ──< (many) Donations
```

## Data Validation

All models include:
- Required field validation
- Type validation
- Enum validation for status fields
- Min/max validation for numbers
- Email format validation
- Password hashing (bcrypt)

## Automatic Features

1. **Password Hashing**: User passwords are automatically hashed before saving
2. **Campaign Amount Updates**: Campaign currentAmount updates when donations are completed
3. **Timestamps**: All models have createdAt and updatedAt timestamps
4. **Admin Creation**: Super admin is created on server start if it doesn't exist
5. **Settings Sync**: Admin user is updated when settings change

## Backup & Restore

### Backup
```bash
mongodump --uri="mongodb://localhost:27017/ayirab-fund" --out=/backup/path
```

### Restore
```bash
mongorestore --uri="mongodb://localhost:27017/ayirab-fund" /backup/path/ayirab-fund
```

## Migration Notes

- All data is stored in MongoDB
- No mock data is used
- All operations go through the API
- Data is persistent and survives server restarts
- Relationships are maintained through ObjectId references


