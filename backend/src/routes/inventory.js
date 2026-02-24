const express = require('express');
const db = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticateToken, staffOrAdmin } = require('../middleware/auth');

const router = express.Router();

// === Static routes MUST come before /:productId ===

// GET /api/inventory/stats/low-stock - Get low stock products
router.get('/stats/low-stock', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const result = await db.query(
    'SELECT * FROM products WHERE stock_quantity <= 5 ORDER BY stock_quantity ASC'
  );
  res.json(result.rows);
}));

// GET /api/inventory/stats/summary - Get inventory summary
router.get('/stats/summary', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const totalProducts = await db.query('SELECT COUNT(*) as count FROM products');
  const lowStock = await db.query('SELECT COUNT(*) as count FROM products WHERE stock_quantity <= 5');
  const outOfStock = await db.query('SELECT COUNT(*) as count FROM products WHERE stock_quantity = 0');
  const totalStockValue = await db.query(
    'SELECT SUM(stock_quantity * cost_price) as value FROM products'
  );

  res.json({
    totalProducts: parseInt(totalProducts.rows[0].count),
    lowStockProducts: parseInt(lowStock.rows[0].count),
    outOfStockProducts: parseInt(outOfStock.rows[0].count),
    totalStockValue: parseFloat(totalStockValue.rows[0].value) || 0
  });
}));

// === Dynamic routes ===

// GET /api/inventory - Get all inventory items (staff/admin only)
router.get('/', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const result = await db.query(`
    SELECT 
      p.id as product_id,
      p.name as product_name,
      p.stock_quantity as current_stock,
      p.sales_count,
      p.created_at as last_restocked,
      COALESCE(SUM(il.quantity), 0) as total_sold
    FROM products p
    LEFT JOIN inventory_logs il ON p.id = il.product_id AND il.action = 'Sold'
    GROUP BY p.id, p.name, p.stock_quantity, p.sales_count, p.created_at
    ORDER BY p.name
  `);

  res.json(result.rows);
}));

// GET /api/inventory/:productId - Get inventory details for specific product (staff/admin only)
router.get('/:productId', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { productId } = req.params;

  // Get product info
  const productResult = await db.query(
    'SELECT * FROM products WHERE id = $1',
    [productId]
  );

  if (productResult.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const product = productResult.rows[0];

  // Get inventory logs
  const logsResult = await db.query(
    'SELECT * FROM inventory_logs WHERE product_id = $1 ORDER BY created_at DESC',
    [productId]
  );

  res.json({
    productId: product.id,
    productName: product.name,
    currentStock: product.stock_quantity,
    lowStockThreshold: 5,
    lastRestocked: product.created_at,
    history: logsResult.rows
  });
}));

// POST /api/inventory/:productId/restock - Restock product (staff/admin only)
router.post('/:productId/restock', authenticateToken, staffOrAdmin, asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  // Update product stock
  const result = await db.query(
    'UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2 RETURNING *',
    [quantity, productId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // Add inventory log
  await db.query(
    'INSERT INTO inventory_logs (product_id, action, quantity, created_by) VALUES ($1, $2, $3, $4)',
    [productId, 'Restocked', quantity, req.user.userId]
  );

  res.json(result.rows[0]);
}));

module.exports = router;