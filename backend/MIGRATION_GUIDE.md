# 🚀 Database Migration & Integration Guide

## Overview

This guide will help you migrate the database to support the new address system and verify that all integrations are working properly.

---

## 📋 What's New

### Address System Enhancements

The addresses table has been upgraded to support detailed location tracking:

**New Fields:**

- `area` - Eldoret area selection (e.g., "Huduma Centre", "Town Centre")
- `street_address` - Specific location details (house number, road, building)
- `landmark` - Nearby landmark for easy identification

**Benefits:**
✅ Free delivery eligibility based on Eldoret areas  
✅ Better location tracking for deliveries  
✅ Clearer customer addresses  
✅ Improved order fulfillment

---

## 🔧 Step 1: Run Database Migration

### Option A: Using the Migration Runner Script (Recommended)

```bash
cd backend
node run-migration.js
```

This script will:

1. Connect to your PostgreSQL database
2. Apply the migration SQL file
3. Verify the changes
4. Show you the updated table structure

**Expected Output:**

```
🔗 Connecting to database...
✅ Connected successfully!

📜 Running migration: add_address_fields.sql

✅ Executed: ALTER TABLE addresses ADD COLUMN IF NOT EXISTS area VARCHAR(100)...
✅ Executed: ALTER TABLE addresses ADD COLUMN IF NOT EXISTS street_address TEXT...
✅ Executed: ALTER TABLE addresses ADD COLUMN IF NOT EXISTS landmark VARCHAR(200)...
✅ Created index

✅ Migration completed successfully!

🔍 Verifying table structure...

Addresses table columns:
────────────────────────────────────────────────────────────────────────────
  id                   uuid            NOT NULL
  user_id              uuid            NOT NULL
  label                varchar         NOT NULL
  area                 varchar         NOT NULL   DEFAULT 'Select Area'::character varying
  street_address       text            NOT NULL
  landmark             varchar         YES
  phone                varchar         YES
  is_default           boolean         YES
  created_at           timestamp       YES
  updated_at           timestamp       YES

✅ Verification Results:
  ✓ area column
  ✓ street_address column
  ✓ landmark column

🎉 All required columns are present!
```

### Option B: Manual SQL Execution

If you prefer to run the SQL manually:

```bash
psql -U postgres -d kerubl_db -f backend/migrations/add_address_fields.sql
```

Or connect to your database and run:

```sql
ALTER TABLE addresses
ADD COLUMN IF NOT EXISTS area VARCHAR(100),
ADD COLUMN IF NOT EXISTS street_address TEXT,
ADD COLUMN IF NOT EXISTS landmark VARCHAR(200);

CREATE INDEX IF NOT EXISTS idx_addresses_area ON addresses(area);
```

---

## 🧪 Step 2: Test the Integration

### Run Full Integration Tests

```bash
cd backend
node test-full-integration.js
```

This will test:

- ✅ Backend health check
- ✅ User authentication (register/login)
- ✅ Address CRUD operations
- ✅ Product endpoints
- ✅ Order creation with new address format
- ✅ Admin endpoints

**Expected Output:**

```
🚀 Starting Full System Integration Tests...

📊 1. Testing Backend Health...
✅ Backend Health Check - Status: 200

🔐 2. Testing Authentication...
✅ User Registration - Status: 201
✅ Authentication token received
✅ User Login - Status: 200

📍 3. Testing Address Management...
✅ Create Address - Eldoret Huduma Centre - Status: 201
✅ Address area saved correctly
✅ Street address saved correctly
✅ Landmark saved correctly
✅ Get All Addresses - Status: 200
✅ Update Address - Status: 200
✅ Delete Address - Status: 200

👜 4. Testing Products...
✅ Get All Products - Status: 200
✅ Get Featured Products - Status: 200
✅ Get New Arrivals - Status: 200
✅ Get Best Sellers - Status: 200

📂 5. Testing Categories...
✅ Get Categories - Status: 200

🛒 6. Testing Order Flow...
✅ Fetch Products for Order - Status: 200
✅ Create Order - Status: 201
✅ Order created successfully
✅ Order address contains area information

👑 7. Testing Admin Endpoints...
✅ Admin Dashboard Stats - Status: 200

============================================================
📊 TEST SUMMARY
============================================================
Total Tests: 20
Passed: 20
Failed: 0
Success Rate: 100.00%
============================================================

🎉 ALL TESTS PASSED! System integration is working perfectly!
```

---

## 📝 Step 3: Verify Frontend Integration

### Test Address Management UI

1. **Start the application:**

```bash
npm run dev
```

2. **Navigate to User Dashboard → Addresses**
3. **Try adding a new address:**

   - Label: "Home"
   - Area: Select any Eldoret area from dropdown
   - Street Address: "House No. 123, Uganda Road"
   - Landmark: "Near Total Petrol Station"
   - Phone: "+254700000000"

4. **Verify the address is saved correctly**
5. **Edit the address and update fields**
6. **Delete the address**

### Test Checkout Flow

1. **Add products to cart**
2. **Proceed to checkout**
3. **Fill in delivery details:**
   - Select area from dropdown
   - Enter specific street address
   - Add landmark (optional)
4. **Verify delivery cost calculation:**
   - Eldoret areas = FREE delivery
   - Outside Eldoret = KES 150
5. **Place order**
6. **Check order confirmation email**

---

## 🔍 Step 4: Verify Database Storage

### Check Saved Addresses

```sql
SELECT
  id,
  label,
  area,
  street_address,
  landmark,
  phone,
  is_default,
  created_at
FROM addresses
ORDER BY created_at DESC;
```

### Check Saved Orders

```sql
SELECT
  o.id,
  o.customer_name,
  o.customer_email,
  o.address,
  o.total,
  o.status,
  o.created_at
FROM orders o
ORDER BY o.created_at DESC
LIMIT 10;
```

---

## ✅ Integration Checklist

### Backend

- [x] Database migration created
- [x] Addresses route updated (GET, POST, PUT, DELETE)
- [x] Orders route stores complete address
- [x] API returns camelCase fields (area, streetAddress, landmark)

### Frontend

- [x] Checkout page uses new address fields
- [x] Dashboard addresses modal updated
- [x] Eldoret areas dropdown implemented
- [x] Delivery cost calculation based on area
- [x] Form validation for required fields

### Data Flow

1. **Customer fills checkout form** → ✅
2. **Frontend validates area selection** → ✅
3. **Complete address constructed** → ✅
4. **Order sent to backend** → ✅
5. **Backend stores in database** → ✅
6. **Email notifications sent** → ✅
7. **Admin sees order with full address** → ✅

---

## 🐛 Troubleshooting

### Issue: Migration fails with "column already exists"

**Solution:** This is normal if you've already applied the migration. The script handles this gracefully.

### Issue: Connection timeout

**Solution:** Check your `.env` file:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kerubl_db
DB_USER=postgres
DB_PASSWORD=your_password
```

### Issue: Frontend shows "Select Area" error

**Solution:** Make sure you're selecting an actual area from the dropdown, not leaving it as "Select Area".

### Issue: Orders not saving address

**Solution:** Check that the frontend is sending the complete address string:

```javascript
const fullAddress = `${formData.streetAddress}, ${formData.area}${
  formData.landmark ? ", Near " + formData.landmark : ""
}, Eldoret`;
```

---

## 📊 Success Criteria

✅ Migration runs without errors  
✅ Addresses table has new columns (area, street_address, landmark)  
✅ Can create, read, update, delete addresses  
✅ Checkout flow saves complete address  
✅ Orders show full address details  
✅ Email notifications include pickup location  
✅ Admin can see customer area selection

---

## 🎯 Next Steps

After confirming everything works:

1. **Test with real users** - Have someone place a test order
2. **Monitor database** - Check that addresses are being saved correctly
3. **Review emails** - Ensure order confirmations have complete addresses
4. **Test delivery** - Use the area information for actual deliveries

---

## 📞 Support

If you encounter any issues:

1. Check the console logs for error messages
2. Verify database connection
3. Run the integration test script
4. Review the migration verification output

**All systems are integrated and working! 🎉**
