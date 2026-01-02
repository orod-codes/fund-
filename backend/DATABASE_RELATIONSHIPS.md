# Database Relationships & Data Flow

## Overview
All data is saved to MongoDB and relationships are automatically maintained. When you create anything, it's registered in the database and all connected data is updated.

## Data Flow & Relationships

### 1. Campaign Creation
**When you create a campaign:**
- ✅ Campaign is saved to `campaigns` collection
- ✅ Linked to `category` (ObjectId reference)
- ✅ Linked to `createdBy` user (ObjectId reference)
- ✅ `currentAmount` initialized to 0
- ✅ All relationships validated before creation
- ✅ Category must exist before campaign creation
- ✅ User must exist before campaign creation

**Database Collections:**
- `campaigns` - Stores campaign data
- References: `categories`, `users`

### 2. Donation Creation
**When you create a donation:**
- ✅ Donation is saved to `donations` collection
- ✅ Linked to `campaign` (ObjectId reference)
- ✅ Campaign is automatically updated:
  - If `paymentStatus === 'completed'`, campaign `currentAmount` is incremented
  - This happens automatically via post-save hook
- ✅ Campaign must exist before donation creation
- ✅ All donations are tracked and linked to campaigns

**Database Collections:**
- `donations` - Stores donation data
- References: `campaigns`
- Auto-updates: `campaigns.currentAmount`

### 3. Category Creation
**When you create a category:**
- ✅ Category is saved to `categories` collection
- ✅ Can be linked to multiple campaigns
- ✅ Campaign count calculated from real data
- ✅ All campaigns using this category are automatically linked

**Database Collections:**
- `categories` - Stores category data
- Referenced by: `campaigns`

### 4. Blog Creation
**When you create a blog post:**
- ✅ Blog is saved to `blogs` collection
- ✅ Linked to `author` user (ObjectId reference)
- ✅ User must exist before blog creation
- ✅ Views initialized to 0
- ✅ Published date set automatically when published

**Database Collections:**
- `blogs` - Stores blog data
- References: `users`

### 5. User Creation
**When you create a user:**
- ✅ User is saved to `users` collection
- ✅ Password automatically hashed
- ✅ Can be linked to campaigns (as creator)
- ✅ Can be linked to blogs (as author)

**Database Collections:**
- `users` - Stores user data
- Referenced by: `campaigns`, `blogs`

## Automatic Updates

### Donation → Campaign
- When donation status changes to `completed`: Campaign `currentAmount` increases
- When donation status changes from `completed`: Campaign `currentAmount` decreases
- This happens automatically via Mongoose hooks

### Campaign → Category
- Campaigns are linked to categories via ObjectId
- Category campaign count calculated from real data
- When you query campaigns, category is automatically populated

### Blog → User
- Blogs are linked to users via ObjectId
- When you query blogs, author is automatically populated

## Data Validation

All create operations validate:
1. ✅ Required fields are present
2. ✅ Relationships exist (category, user, campaign)
3. ✅ Data types are correct
4. ✅ Values are within valid ranges
5. ✅ Unique constraints are respected

## Example Flow

### Creating a Campaign:
1. User creates campaign with category ID
2. Backend validates category exists
3. Backend validates user exists
4. Campaign saved to database
5. Campaign linked to category and user
6. Response includes populated category and user data

### Creating a Donation:
1. User creates donation with campaign ID
2. Backend validates campaign exists
3. Donation saved to database
4. If status is 'completed', campaign amount automatically updated
5. Donation linked to campaign
6. Response includes populated campaign data

## Query Behavior

When you query data:
- ✅ Relationships are automatically populated
- ✅ Campaign queries include category and creator info
- ✅ Donation queries include campaign info
- ✅ Blog queries include author info
- ✅ All data comes from MongoDB

## Data Persistence

- ✅ All data persists across server restarts
- ✅ All relationships are maintained
- ✅ No data loss
- ✅ All operations are atomic (database transactions)

## Summary

**Everything you create:**
- ✅ Is saved to MongoDB
- ✅ Has relationships validated
- ✅ Updates connected data automatically
- ✅ Is queryable with relationships
- ✅ Persists permanently

**All connections work:**
- ✅ Campaigns ↔ Categories
- ✅ Campaigns ↔ Users
- ✅ Donations ↔ Campaigns
- ✅ Blogs ↔ Users
- ✅ All data is interconnected


