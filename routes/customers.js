const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireStaffOrAdmin } = require('./auth');

// Get all customers - Only show is_active = true (Staff and Admin)
router.get('/', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM customers WHERE is_active = true ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get single customer - Only if is_active = true (Staff and Admin)
router.get('/:id', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM customers WHERE id = $1 AND is_active = true',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get customer visit history (Staff and Admin)
router.get('/:id/history', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT i.*, s.name as service_name, st.name as staff_name
            FROM invoices i
            LEFT JOIN appointments a ON i.appointment_id = a.id
            LEFT JOIN services s ON a.service_id = s.id
            LEFT JOIN staff st ON i.staff_id = st.id
            WHERE i.customer_id = $1
            ORDER BY i.invoice_date DESC
        `, [req.params.id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new customer (Staff and Admin)
router.post('/', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    const { name, phone, email, date_of_birth, anniversary, allergies, preferences } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO customers (name, phone, email, date_of_birth, anniversary, allergies, preferences)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [name, phone, email, date_of_birth, anniversary, allergies, preferences]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        if (err.code === '23505') { // Unique violation
            res.status(400).json({ error: 'Phone number already exists' });
        } else {
            res.status(500).json({ error: 'Server error' });
        }
    }
});

// Update customer (Staff and Admin)
router.put('/:id', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    const { name, phone, email, date_of_birth, anniversary, allergies, preferences } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE customers 
             SET name = $1, phone = $2, email = $3, date_of_birth = $4, 
                 anniversary = $5, allergies = $6, preferences = $7
             WHERE id = $8 RETURNING *`,
            [name, phone, email, date_of_birth, anniversary, allergies, preferences, req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete customer (Admin only) - Soft delete: set is_active = false
router.delete('/:id', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        // Check if customer exists and is active
        const checkResult = await db.query(
            'SELECT id FROM customers WHERE id = $1 AND is_active = true',
            [req.params.id]
        );
        
        if (checkResult.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found or already deleted' });
        }
        
        // Soft delete: Set is_active to false
        const result = await db.query(
            'UPDATE customers SET is_active = false WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        
        res.json({ 
            message: 'Customer deleted successfully. Record preserved in database.',
            customer: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error: ' + err.message });
    }
});

// Search customers by phone or name (Staff and Admin) - Only active customers
router.get('/search/:query', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT * FROM customers 
             WHERE (phone ILIKE $1 OR name ILIKE $1) AND is_active = true
             ORDER BY created_at DESC LIMIT 20`,
            [`%${req.params.query}%`]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
