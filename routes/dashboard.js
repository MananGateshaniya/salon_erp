const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireAdmin, requireStaffOrAdmin } = require('./auth');

// Get dashboard overview (Admin only - contains revenue data)
router.get('/overview', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // Today's revenue
        const revenueResult = await db.query(`
            SELECT COALESCE(SUM(total), 0) as today_revenue
            FROM invoices
            WHERE DATE(invoice_date) = $1
        `, [today]);
        
        // Today's appointments
        const appointmentsResult = await db.query(`
            SELECT 
                COUNT(*) as total_appointments,
                SUM(CASE WHEN status = 'booked' THEN 1 ELSE 0 END) as booked,
                SUM(CASE WHEN status = 'checked_in' THEN 1 ELSE 0 END) as checked_in,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
                SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) as no_show
            FROM appointments
            WHERE DATE(appt_datetime) = $1
        `, [today]);
        
        // Total customers
        const customersResult = await db.query(`
            SELECT COUNT(*) as total_customers FROM customers WHERE is_active = true
        `);
        
        // Active staff
        const staffResult = await db.query(`
            SELECT COUNT(*) as active_staff FROM staff WHERE active = true
        `);
        
        // Low stock products
        const lowStockResult = await db.query(`
            SELECT COUNT(*) as low_stock_count
            FROM products
            WHERE stock_qty <= reorder_level
        `);
        
        res.json({
            today_revenue: parseFloat(revenueResult.rows[0].today_revenue),
            appointments: appointmentsResult.rows[0],
            total_customers: parseInt(customersResult.rows[0].total_customers),
            active_staff: parseInt(staffResult.rows[0].active_staff),
            low_stock_count: parseInt(lowStockResult.rows[0].low_stock_count)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get revenue trend (last 7 days) (Admin only)
router.get('/revenue-trend', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                DATE(invoice_date) as date,
                COUNT(*) as invoice_count,
                SUM(total) as revenue
            FROM invoices
            WHERE invoice_date >= CURRENT_DATE - INTERVAL '7 days'
            GROUP BY DATE(invoice_date)
            ORDER BY date ASC
        `);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get top customers (Admin only)
router.get('/top-customers', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { limit } = req.query;
        
        const result = await db.query(`
            SELECT 
                c.id,
                c.name,
                c.phone,
                COUNT(i.id) as visit_count,
                SUM(i.total) as total_spent,
                MAX(i.invoice_date) as last_visit
            FROM customers c
            LEFT JOIN invoices i ON c.id = i.customer_id
            WHERE c.is_active = true
            GROUP BY c.id, c.name, c.phone
            HAVING COUNT(i.id) > 0
            ORDER BY total_spent DESC
            LIMIT $1
        `, [limit || 10]);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get service category breakdown (Admin only)
router.get('/service-breakdown', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                s.category,
                COUNT(ii.id) as service_count,
                SUM(ii.line_total) as revenue
            FROM invoice_items ii
            INNER JOIN services s ON ii.item_id = s.id
            WHERE ii.item_type = 'service'
                AND ii.invoice_id IN (
                    SELECT id FROM invoices 
                    WHERE invoice_date >= CURRENT_DATE - INTERVAL '30 days'
                )
            GROUP BY s.category
            ORDER BY revenue DESC
        `);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get upcoming appointments (Staff and Admin)
router.get('/upcoming-appointments', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                a.id,
                a.appt_datetime,
                a.status,
                c.name as customer_name,
                c.phone as customer_phone,
                s.name as service_name,
                s.duration_min,
                st.name as staff_name
            FROM appointments a
            LEFT JOIN customers c ON a.customer_id = c.id
            LEFT JOIN services s ON a.service_id = s.id
            LEFT JOIN staff st ON a.staff_id = st.id
            WHERE a.appt_datetime >= NOW()
                AND a.appt_datetime <= NOW() + INTERVAL '24 hours'
                AND a.status IN ('booked', 'checked_in')
            ORDER BY a.appt_datetime ASC
            LIMIT 10
        `);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get monthly comparison
router.get('/monthly-comparison', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                TO_CHAR(invoice_date, 'YYYY-MM') as month,
                COUNT(*) as invoice_count,
                SUM(total) as revenue,
                AVG(total) as avg_invoice_value
            FROM invoices
            WHERE invoice_date >= CURRENT_DATE - INTERVAL '12 months'
            GROUP BY TO_CHAR(invoice_date, 'YYYY-MM')
            ORDER BY month ASC
        `);
        
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
