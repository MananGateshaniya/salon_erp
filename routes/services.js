const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('./auth');

// Get all services (Admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM services WHERE is_active = true ORDER BY category, name'
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get service by ID (Admin only)
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM services WHERE id = $1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get service consumables (Admin only)
router.get('/:id/consumables', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT scm.*, p.name as product_name, p.unit
            FROM service_consumables_map scm
            LEFT JOIN products p ON scm.product_id = p.id
            WHERE scm.service_id = $1
        `, [req.params.id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new service (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    const { name, category, duration_min, price } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO services (name, category, duration_min, price)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [name, category, duration_min, price]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update service (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    const { name, category, duration_min, price, active } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE services 
             SET name = $1, category = $2, duration_min = $3, price = $4, active = $5
             WHERE id = $6 RETURNING *`,
            [name, category, duration_min, price, active, req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Add consumable mapping to service
router.post('/:id/consumables', async (req, res) => {
    const { product_id, qty_used } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO service_consumables_map (service_id, product_id, qty_used)
             VALUES ($1, $2, $3) RETURNING *`,
            [req.params.id, product_id, qty_used]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete service
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query(
            'UPDATE services SET is_active = false WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json({ message: 'Service deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
