const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Transform database row to API response format (snake_case to camelCase)
const transformProduct = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    material: row.material,
    sizes: row.sizes,
    colors: row.colors,
    costPrice: row.cost_price !== null && row.cost_price !== undefined ? parseFloat(row.cost_price) : 0,
    sellingPrice: row.selling_price !== null && row.selling_price !== undefined ? parseFloat(row.selling_price) : 0,
    discountPrice: row.discount_price ? parseFloat(row.discount_price) : null,
    stock: row.stock_quantity !== null && row.stock_quantity !== undefined ? parseInt(row.stock_quantity) : 0,
    image: row.image,
    images: row.images || [],
    description: row.description,
    featured: row.featured,
    newArrival: row.new_arrival,
    bestSeller: row.best_seller,
    limitedEdition: row.limited_edition,
    salesCount: row.sales_count || 0,
    createdAt: row.created_at,
    createdBy: row.created_by,
    updatedAt: row.updated_at
  };
};

// === Static routes MUST come before /:id ===

// GET /api/products/stats/best-sellers - Get best selling products
router.get('/stats/best-sellers', asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT * FROM products ORDER BY sales_count DESC LIMIT 8'
  );
  res.json(result.rows.map(transformProduct));
}));

// GET /api/products/stats/new-arrivals - Get new arrivals
router.get('/stats/new-arrivals', asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT * FROM products ORDER BY created_at DESC LIMIT 8'
  );
  res.json(result.rows.map(transformProduct));
}));

// GET /api/products/stats/featured - Get featured products
router.get('/stats/featured', asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT * FROM products WHERE featured = true'
  );
  res.json(result.rows.map(transformProduct));
}));

// GET /api/products/stats/limited-edition - Get limited edition products
router.get('/stats/limited-edition', asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT * FROM products WHERE limited_edition = true'
  );
  res.json(result.rows.map(transformProduct));
}));

// GET /api/products/stats/low-stock - Get low stock products
router.get('/stats/low-stock', asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT * FROM products WHERE stock_quantity <= 5'
  );
  res.json(result.rows.map(transformProduct));
}));

// === Dynamic routes ===

// GET /api/products - Get all products (public)
router.get('/', asyncHandler(async (req, res) => {
  const { type, featured, newArrival, bestSeller, limitedEdition } = req.query;
  
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (type) {
    query += ` AND type = $${paramIndex}`;
    params.push(type);
    paramIndex++;
  }
  
  if (featured === 'true') {
    query += ` AND featured = true`;
  }
  
  if (newArrival === 'true') {
    query += ` AND new_arrival = true`;
  }
  
  if (bestSeller === 'true') {
    query += ` AND best_seller = true`;
  }
  
  if (limitedEdition === 'true') {
    query += ` AND limited_edition = true`;
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.query(query, params);
  res.json(result.rows.map(transformProduct));
}));

// GET /api/products/:id - Get product by ID (public)
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);
  
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  res.json(transformProduct(result.rows[0]));
}));

// POST /api/products - Create new product (staff/admin only)
router.post('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const {
    name, type, material, sizes, colors, costPrice, sellingPrice,
    discountPrice, stock, image, images, description, featured,
    newArrival, bestSeller, limitedEdition
  } = req.body;

  const query = `
    INSERT INTO products (
      name, type, material, sizes, colors, cost_price, selling_price,
      discount_price, stock_quantity, image, images, description, featured,
      new_arrival, best_seller, limited_edition, created_by
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    RETURNING *
  `;

  const values = [
    name, type, material, sizes, colors, costPrice, sellingPrice,
    discountPrice, stock, image, images || [], description, 
    featured || false, newArrival || false, bestSeller || false, limitedEdition || false,
    req.user.userId
  ];

  const result = await db.query(query, values);
  res.status(201).json(transformProduct(result.rows[0]));
}));

// PUT /api/products/:id - Update product (staff/admin only)
router.put('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name, type, material, sizes, colors, costPrice, sellingPrice,
    discountPrice, stock, image, images, description, featured,
    newArrival, bestSeller, limitedEdition
  } = req.body;

  const query = `
    UPDATE products SET
      name = $1, type = $2, material = $3, sizes = $4, colors = $5,
      cost_price = $6, selling_price = $7, discount_price = $8,
      stock_quantity = $9, image = $10, images = $11, description = $12,
      featured = $13, new_arrival = $14, best_seller = $15,
      limited_edition = $16
    WHERE id = $17
    RETURNING *
  `;

  const values = [
    name, type, material, sizes, colors, costPrice, sellingPrice,
    discountPrice, stock, image, images || [], description,
    featured, newArrival, bestSeller, limitedEdition, id
  ];

  const result = await db.query(query, values);
  
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  res.json(transformProduct(result.rows[0]));
}));

// DELETE /api/products/:id - Delete product (staff/admin only)
router.delete('/:id', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // CASCADE will handle order_items and inventory_logs
  const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
  
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  res.json({ message: 'Product deleted successfully' });
}));

module.exports = router;