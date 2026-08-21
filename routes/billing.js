const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireAdmin, requireStaffOrAdmin } = require('./auth');

// Get all invoices (Admin and Staff can view)
router.get('/', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const { start_date, end_date, customer_id } = req.query;
        
        let query = `
            SELECT i.*, 
                   c.name as customer_name, c.phone as customer_phone,
                   st.name as staff_name
            FROM invoices i
            LEFT JOIN customers c ON i.customer_id = c.id
            LEFT JOIN staff st ON i.staff_id = st.id
            WHERE 1=1
        `;
        const params = [];
        
        if (start_date) {
            params.push(start_date);
            query += ` AND DATE(i.invoice_date) >= $${params.length}`;
        }
        if (end_date) {
            params.push(end_date);
            query += ` AND DATE(i.invoice_date) <= $${params.length}`;
        }
        if (customer_id) {
            params.push(customer_id);
            query += ` AND i.customer_id = $${params.length}`;
        }
        
        query += ' ORDER BY i.invoice_date DESC';
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get invoice by ID with items (Admin and Staff)
router.get('/:id', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        // Get invoice details
        const invoiceResult = await db.query(`
            SELECT i.*, 
                   c.name as customer_name, c.phone as customer_phone,
                   st.name as staff_name
            FROM invoices i
            LEFT JOIN customers c ON i.customer_id = c.id
            LEFT JOIN staff st ON i.staff_id = st.id
            WHERE i.id = $1
        `, [req.params.id]);
        
        if (invoiceResult.rows.length === 0) {
            return res.status(404).json({ error: 'Invoice not found' });
        }
        
        // Get invoice items
        const itemsResult = await db.query(`
            SELECT ii.*,
                   CASE 
                       WHEN ii.item_type = 'service' THEN s.name
                       WHEN ii.item_type = 'product' THEN p.name
                   END as item_name
            FROM invoice_items ii
            LEFT JOIN services s ON ii.item_type = 'service' AND ii.item_id = s.id
            LEFT JOIN products p ON ii.item_type = 'product' AND ii.item_id = p.id
            WHERE ii.invoice_id = $1
        `, [req.params.id]);
        
        const invoice = invoiceResult.rows[0];
        invoice.items = itemsResult.rows;
        
        res.json(invoice);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new invoice (from appointment) (Admin and Staff)
router.post('/', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    const { appointment_id, customer_id, staff_id, items, discount, payment_mode } = req.body;
    
    const client = await db.getClient();
    try {
        await client.query('BEGIN');
        
        // Calculate totals
        let subtotal = 0;
        items.forEach(item => {
            subtotal += parseFloat(item.unit_price) * parseFloat(item.quantity);
        });
        
        const discountAmount = parseFloat(discount) || 0;
        
        // Validate discount
        if (discountAmount < 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'Discount cannot be negative' });
        }
        
        if (discountAmount > subtotal) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'Discount cannot exceed subtotal' });
        }
        
        const tax = (subtotal - discountAmount) * 0.18; // 18% GST
        const total = subtotal - discountAmount + tax;
        
        // Validate total is positive
        if (total <= 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'Invoice total cannot be zero or negative' });
        }
        
        // Create invoice
        const invoiceResult = await client.query(
            `INSERT INTO invoices (appointment_id, customer_id, staff_id, subtotal, discount, tax, total, payment_mode)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [appointment_id, customer_id, staff_id, subtotal, discountAmount, tax, total, payment_mode]
        );
        
        const invoice = invoiceResult.rows[0];
        
        // Add invoice items and deduct product stock
        for (const item of items) {
            const lineTotal = parseFloat(item.unit_price) * parseFloat(item.quantity);
            await client.query(
                `INSERT INTO invoice_items (invoice_id, item_type, item_id, quantity, unit_price, line_total)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [invoice.id, item.item_type, item.item_id, item.quantity, item.unit_price, lineTotal]
            );
            
            // Deduct product stock if item is a product
            if (item.item_type === 'product') {
                await client.query(
                    `UPDATE products SET stock_qty = stock_qty - $1 WHERE id = $2`,
                    [item.quantity, item.item_id]
                );
            }
        }
        
        // Update appointment status
        if (appointment_id) {
            await client.query(
                `UPDATE appointments SET status = 'completed' WHERE id = $1`,
                [appointment_id]
            );
        }
        
        await client.query('COMMIT');
        
        // Return full invoice with items
        const fullInvoice = await db.query(`
            SELECT i.*, 
                   c.name as customer_name, c.phone as customer_phone,
                   st.name as staff_name
            FROM invoices i
            LEFT JOIN customers c ON i.customer_id = c.id
            LEFT JOIN staff st ON i.staff_id = st.id
            WHERE i.id = $1
        `, [invoice.id]);
        
        // Get invoice items
        const itemsResult = await db.query(`
            SELECT ii.*,
                   CASE 
                       WHEN ii.item_type = 'service' THEN s.name
                       WHEN ii.item_type = 'product' THEN p.name
                   END as item_name
            FROM invoice_items ii
            LEFT JOIN services s ON ii.item_type = 'service' AND ii.item_id = s.id
            LEFT JOIN products p ON ii.item_type = 'product' AND ii.item_id = p.id
            WHERE ii.invoice_id = $1
        `, [invoice.id]);
        
        const invoiceData = fullInvoice.rows[0];
        invoiceData.items = itemsResult.rows;
        
        res.status(201).json(invoiceData);
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    } finally {
        client.release();
    }
});

// Get daily sales report (Admin only - contains revenue data)
router.get('/reports/daily', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { date } = req.query;
        const reportDate = date || new Date().toISOString().split('T')[0];
        
        const result = await db.query(`
            SELECT 
                DATE(invoice_date) as date,
                COUNT(*) as total_invoices,
                SUM(subtotal) as total_subtotal,
                SUM(discount) as total_discount,
                SUM(tax) as total_tax,
                SUM(total) as total_revenue,
                SUM(CASE WHEN payment_mode = 'cash' THEN total ELSE 0 END) as cash_total,
                SUM(CASE WHEN payment_mode = 'card' THEN total ELSE 0 END) as card_total,
                SUM(CASE WHEN payment_mode = 'upi' THEN total ELSE 0 END) as upi_total,
                SUM(CASE WHEN payment_mode = 'wallet' THEN total ELSE 0 END) as wallet_total,
                SUM(CASE WHEN payment_mode LIKE 'split%' THEN total ELSE 0 END) as split_total
            FROM invoices
            WHERE DATE(invoice_date) = $1
            GROUP BY DATE(invoice_date)
        `, [reportDate]);
        
        res.json(result.rows[0] || {});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get sales summary (Admin only - contains revenue data)
router.get('/reports/summary', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        
        const result = await db.query(`
            SELECT 
                COUNT(*) as total_invoices,
                SUM(subtotal) as total_subtotal,
                SUM(discount) as total_discount,
                SUM(tax) as total_tax,
                SUM(total) as total_revenue,
                AVG(total) as avg_invoice_value
            FROM invoices
            WHERE DATE(invoice_date) BETWEEN $1 AND $2
        `, [start_date, end_date]);
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get top services
router.get('/reports/top-services', async (req, res) => {
    try {
        const { start_date, end_date, limit } = req.query;
        
        const result = await db.query(`
            SELECT 
                s.name as service_name,
                s.category,
                COUNT(*) as times_sold,
                SUM(ii.line_total) as total_revenue
            FROM invoice_items ii
            INNER JOIN invoices i ON ii.invoice_id = i.id
            INNER JOIN services s ON ii.item_id = s.id
            WHERE ii.item_type = 'service'
                AND DATE(i.invoice_date) BETWEEN $1 AND $2
            GROUP BY s.id, s.name, s.category
            ORDER BY times_sold DESC
            LIMIT $3
        `, [start_date, end_date, limit || 10]);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get staff performance report
router.get('/reports/staff-performance', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        
        const result = await db.query(`
            SELECT 
                st.id,
                st.name as staff_name,
                COUNT(i.id) as total_services,
                SUM(i.total) as total_revenue,
                AVG(i.total) as avg_invoice_value,
                SUM(cl.amount) as total_commission
            FROM staff st
            LEFT JOIN invoices i ON st.id = i.staff_id 
                AND DATE(i.invoice_date) BETWEEN $1 AND $2
            LEFT JOIN commission_ledger cl ON st.id = cl.staff_id
                AND cl.earned_on BETWEEN $1 AND $2
            WHERE st.active = true
            GROUP BY st.id, st.name
            ORDER BY total_revenue DESC
        `, [start_date, end_date]);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
