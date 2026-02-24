# PostgreSQL Setup Guide for Women Handbag E-commerce Site

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)

## Setup Instructions

### 1. Install PostgreSQL

**Windows:**

- Download from https://www.postgresql.org/download/windows/
- Run the installer and follow the setup wizard
- Remember the password you set for the postgres user

**macOS:**

```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Database

Open PostgreSQL command line or pgAdmin and run:

```sql
CREATE DATABASE handbag_ecommerce;
```

### 3. Update Environment Variables

Edit `backend/.env` file with your PostgreSQL credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=handbag_ecommerce
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
```

### 4. Run Database Migration

From the backend directory:

```bash
cd backend
node migrate.js
```

This will:

- Create all necessary tables
- Insert sample data (products, customers, orders, etc.)

### 5. Start Backend Server

```bash
npm run dev
```

The server will run on http://localhost:3000

### 6. Start Frontend Application

In a new terminal from the root directory:

```bash
npm run dev
```

The frontend will run on http://localhost:5173

## API Endpoints

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders

- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status

### Customers

- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer

### Payments

- `GET /api/payments` - Get all payments
- `POST /api/payments` - Create new payment

### Expenses

- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create new expense

### Promotions

- `GET /api/promotions` - Get all promotions
- `POST /api/promotions` - Create new promotion

### Inventory

- `GET /api/inventory` - Get inventory data
- `POST /api/inventory/:productId/restock` - Restock product

## Testing the Integration

1. Make sure both backend (port 3000) and frontend (port 5173) are running
2. Open http://localhost:5173 in your browser
3. Navigate to different pages to test data loading
4. Try creating a new product or order to test write operations

## Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running
- Check if the database `handbag_ecommerce` exists
- Verify credentials in `.env` file
- Check if port 5432 is not blocked by firewall

### API Connection Issues

- Ensure backend server is running on port 3000
- Check browser console for CORS errors
- Verify the frontend is making requests to http://localhost:3000

### Common Errors

- `ECONNREFUSED`: PostgreSQL is not running
- `database "handbag_ecommerce" does not exist`: Run the CREATE DATABASE command
- `relation "products" does not exist`: Run the migration script

## Development Notes

- The frontend now uses API calls instead of localStorage
- All data operations are persisted in PostgreSQL
- The StoreProvider handles loading states and error handling
- API service includes comprehensive error handling and type safety
