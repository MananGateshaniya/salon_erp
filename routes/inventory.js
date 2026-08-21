const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('./auth');

// Get all products (Admin only)
router.get('/products', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT p.*, v.name as vendor_name
            FROM products p
            LEFT JOIN vendors v ON p.vendor_id = v.id
            ORDER BY p.name
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get low stock products (Admin only)
router.get('/products/low-stock', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT p.*, v.name as vendor_name
            FROM products p
            LEFT JOIN vendors v ON p.vendor_id = v.id
            WHERE p.stock_qty <= p.reorder_level
            ORDER BY p.stock_qty ASC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get product by ID (Admin only)
router.get('/products/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM products WHERE id = $1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new product (Admin only)
router.post('/products', authenticateToken, requireAdmin, async (req, res) => {
    const { name, unit, stock_size, stock_qty, reorder_level, unit_cost, is_resale, vendor_id } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO products (name, unit, stock_size, stock_qty, reorder_level, unit_cost, is_resale, vendor_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [name, unit, stock_size || 1, stock_qty, reorder_level, unit_cost, is_resale, vendor_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update product (Admin only)
router.put('/products/:id', authenticateToken, requireAdmin, async (req, res) => {
    const { name, unit, stock_size, stock_qty, reorder_level, unit_cost, is_resale, vendor_id } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE products 
             SET name = $1, unit = $2, stock_size = $3, stock_qty = $4, reorder_level = $5, 
                 unit_cost = $6, is_resale = $7, vendor_id = $8
             WHERE id = $9 RETURNING *`,
            [name, unit, stock_size || 1, stock_qty, reorder_level, unit_cost, is_resale, vendor_id, req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete product (Admin only)
router.delete('/products/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        // Check if product is used in purchase orders or invoice items
        const poCheck = await db.query(
            'SELECT COUNT(*) as count FROM purchase_orders WHERE product_id = $1',
            [req.params.id]
        );
        const invoiceCheck = await db.query(
            'SELECT COUNT(*) as count FROM invoice_items WHERE item_id = $1 AND item_type = $2',
            [req.params.id, 'product']
        );
        
        if (parseInt(poCheck.rows[0].count) > 0 || parseInt(invoiceCheck.rows[0].count) > 0) {
            return res.status(400).json({ 
                error: 'Cannot delete product. This product has associated purchase orders or invoices.',
                hasRelatedRecords: true
            });
        }
        
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [req.params.id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Stock adjustment
router.post('/products/:id/adjust', async (req, res) => {
    const { qty_change, reason } = req.body;
    
    const client = await db.getClient();
    try {
        await client.query('BEGIN');
        
        // Insert adjustment record
        await client.query(
            `INSERT INTO stock_adjustments (product_id, qty_change, reason)
             VALUES ($1, $2, $3)`,
            [req.params.id, qty_change, reason]
        );
        
        // Update product stock
        const result = await client.query(
            `UPDATE products 
             SET stock_qty = stock_qty + $1
             WHERE id = $2 RETURNING *`,
            [qty_change, req.params.id]
        );
        
        await client.query('COMMIT');
        res.json(result.rows[0]);
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    } finally {
        client.release();
    }
});

// Get all vendors (Admin only)
router.get('/vendors', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM vendors WHERE is_active = true ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new vendor (Admin only)
router.post('/vendors', authenticateToken, requireAdmin, async (req, res) => {
    const { name, phone, email } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO vendors (name, phone, email)
             VALUES ($1, $2, $3) RETURNING *`,
            [name, phone, email]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get vendor by ID (Admin only)
router.get('/vendors/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM vendors WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update vendor (Admin only)
router.put('/vendors/:id', authenticateToken, requireAdmin, async (req, res) => {
    const { name, phone, email } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE vendors SET name = $1, phone = $2, email = $3 WHERE id = $4 RETURNING *`,
            [name, phone, email, req.params.id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete vendor (Admin only)
router.delete('/vendors/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'UPDATE vendors SET is_active = false WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }
        
        res.json({ success: true, message: 'Vendor deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get all purchase orders
router.get('/purchase-orders', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT po.*, v.name as vendor_name, p.name as product_name, p.unit, p.stock_size
            FROM purchase_orders po
            LEFT JOIN vendors v ON po.vendor_id = v.id
            LEFT JOIN products p ON po.product_id = p.id
            ORDER BY po.ordered_on DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create purchase order
router.post('/purchase-orders', async (req, res) => {
    const { vendor_id, product_id, qty_ordered } = req.body;
    
    // Validate required fields
    if (!vendor_id || !product_id || !qty_ordered) {
        return res.status(400).json({ error: 'Vendor, product, and quantity are required' });
    }
    
    // Validate qty_ordered is a positive integer
    const qty = parseFloat(qty_ordered);
    if (!Number.isInteger(qty)) {
        return res.status(400).json({ error: 'Quantity must be a whole number' });
    }
    
    if (qty <= 0) {
        return res.status(400).json({ error: 'Quantity must be greater than 0' });
    }
    
    try {
        // Verify vendor exists
        const vendorCheck = await db.query('SELECT id FROM vendors WHERE id = $1', [vendor_id]);
        if (vendorCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }
        
        // Verify product exists
        const productCheck = await db.query('SELECT id FROM products WHERE id = $1', [product_id]);
        if (productCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const result = await db.query(
            `INSERT INTO purchase_orders (vendor_id, product_id, qty_ordered, status)
             VALUES ($1, $2, $3, 'pending') RETURNING *`,
            [vendor_id, product_id, qty]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Receive purchase order
router.post('/purchase-orders/:id/receive', async (req, res) => {
    const client = await db.getClient();
    try {
        await client.query('BEGIN');
        
        // Get PO details
        const poResult = await client.query(
            'SELECT * FROM purchase_orders WHERE id = $1',
            [req.params.id]
        );
        
        if (poResult.rows.length === 0) {
            throw new Error('Purchase order not found');
        }
        
        const po = poResult.rows[0];
        
        // Update PO status
        await client.query(
            `UPDATE purchase_orders 
             SET status = 'received', received_on = CURRENT_DATE
             WHERE id = $1`,
            [req.params.id]
        );
        
        // Update product stock
        await client.query(
            `UPDATE products 
             SET stock_qty = stock_qty + $1
             WHERE id = $2`,
            [po.qty_ordered, po.product_id]
        );
        
        await client.query('COMMIT');
        res.json({ message: 'Purchase order received successfully' });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    } finally {
        client.release();
    }
});

// Get stock adjustments history
router.get('/adjustments', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT sa.*, p.name as product_name, p.unit
            FROM stock_adjustments sa
            LEFT JOIN products p ON sa.product_id = p.id
            ORDER BY sa.adjusted_on DESC
            LIMIT 100
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
