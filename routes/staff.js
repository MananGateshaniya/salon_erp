const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('./auth');

// Get all staff (Admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM staff WHERE is_active = true ORDER BY name'
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get staff by ID (Admin only)
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM staff WHERE id = $1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Staff not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get staff performance
router.get('/:id/performance', async (req, res) => {
    try {
        const { month } = req.query; // Format: YYYY-MM
        
        const result = await db.query(`
            SELECT 
                s.id,
                s.name,
                COUNT(i.id) as total_services,
                SUM(i.total) as total_revenue,
                SUM(cl.amount) as total_commission
            FROM staff s
            LEFT JOIN invoices i ON s.id = i.staff_id
            LEFT JOIN commission_ledger cl ON s.id = cl.staff_id
            WHERE s.id = $1
                AND ($2::text IS NULL OR TO_CHAR(i.invoice_date, 'YYYY-MM') = $2)
            GROUP BY s.id, s.name
        `, [req.params.id, month || null]);
        
        res.json(result.rows[0] || {});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get staff commission details
router.get('/:id/commission', async (req, res) => {
    try {
        const { month } = req.query;
        
        let query = `
            SELECT cl.*, i.invoice_date, c.name as customer_name
            FROM commission_ledger cl
            LEFT JOIN invoices i ON cl.invoice_id = i.id
            LEFT JOIN customers c ON i.customer_id = c.id
            WHERE cl.staff_id = $1
        `;
        const params = [req.params.id];
        
        if (month) {
            params.push(month);
            query += ` AND cl.payout_month = $${params.length}`;
        }
        
        query += ' ORDER BY cl.earned_on DESC';
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get staff attendance
router.get('/:id/attendance', async (req, res) => {
    try {
        const { month } = req.query;
        
        let query = `
            SELECT * FROM staff_attendance
            WHERE staff_id = $1
        `;
        const params = [req.params.id];
        
        if (month) {
            params.push(month);
            query += ` AND TO_CHAR(attendance_date, 'YYYY-MM') = $${params.length}`;
        }
        
        query += ' ORDER BY attendance_date DESC';
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new staff (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    const { name, phone, skill_tags } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO staff (name, phone, skill_tags)
             VALUES ($1, $2, $3) RETURNING *`,
            [name, phone, skill_tags]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update staff (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    const { name, phone, skill_tags, active } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE staff 
             SET name = $1, phone = $2, skill_tags = $3, active = $4
             WHERE id = $5 RETURNING *`,
            [name, phone, skill_tags, active, req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Staff not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete staff (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'UPDATE staff SET is_active = false WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Staff not found' });
        }
        res.json({ success: true, message: 'Staff deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Mark attendance (Admin only)
router.post('/:id/attendance', authenticateToken, requireAdmin, async (req, res) => {
    const { attendance_date, check_in, check_out, status } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO staff_attendance (staff_id, attendance_date, check_in, check_out, status)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (staff_id, attendance_date) 
             DO UPDATE SET check_in = $3, check_out = $4, status = $5
             RETURNING *`,
            [req.params.id, attendance_date, check_in, check_out, status]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Add/Update commission rule (Admin only)
router.post('/:id/commission-rule', authenticateToken, requireAdmin, async (req, res) => {
    const { service_category, commission_pct } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO commission_rules (staff_id, service_category, commission_pct)
             VALUES ($1, $2, $3) RETURNING *`,
            [req.params.id, service_category, commission_pct]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get commission rules for staff
router.get('/:id/commission-rules', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM commission_rules WHERE staff_id = $1',
            [req.params.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
