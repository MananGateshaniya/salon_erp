const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, requireStaffOrAdmin } = require('./auth');

// Get all appointments (Staff and Admin)
router.get('/', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const { start_date, end_date, staff_id, status } = req.query;
        let query = `
            SELECT a.*, 
                   c.name as customer_name, c.phone as customer_phone,
                   s.name as service_name, s.duration_min, s.price as service_price,
                   st.name as staff_name
            FROM appointments a
            LEFT JOIN customers c ON a.customer_id = c.id
            LEFT JOIN services s ON a.service_id = s.id
            LEFT JOIN staff st ON a.staff_id = st.id
            WHERE 1=1
        `;
        const params = [];
        
        // Date range filter
        if (start_date) {
            params.push(start_date);
            query += ` AND DATE(a.appt_datetime) >= $${params.length}`;
        }
        if (end_date) {
            params.push(end_date);
            query += ` AND DATE(a.appt_datetime) <= $${params.length}`;
        }
        
        // Staff filter
        if (staff_id) {
            params.push(staff_id);
            query += ` AND a.staff_id = $${params.length}`;
        }
        
        // Status filter
        if (status) {
            params.push(status);
            query += ` AND a.status = $${params.length}`;
        }
        
        query += ' ORDER BY a.appt_datetime ASC';
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get appointment by ID (Staff and Admin)
router.get('/:id', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT a.*, 
                   c.name as customer_name, c.phone as customer_phone,
                   s.name as service_name, s.duration_min, s.price as service_price,
                   st.name as staff_name
            FROM appointments a
            LEFT JOIN customers c ON a.customer_id = c.id
            LEFT JOIN services s ON a.service_id = s.id
            LEFT JOIN staff st ON a.staff_id = st.id
            WHERE a.id = $1
        `, [req.params.id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Check staff availability (Staff and Admin)
router.post('/check-availability', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    const { staff_id, appt_datetime, duration_min } = req.body;
    
    try {
        // Check if staff has conflicting appointments
        const result = await db.query(`
            SELECT a.*, s.duration_min
            FROM appointments a
            LEFT JOIN services s ON a.service_id = s.id
            WHERE a.staff_id = $1
              AND a.status NOT IN ('cancelled', 'no_show')
              AND (
                  (a.appt_datetime <= $2 AND a.appt_datetime + (s.duration_min || ' minutes')::interval > $2)
                  OR
                  (a.appt_datetime < $2 + ($3 || ' minutes')::interval AND a.appt_datetime >= $2)
              )
        `, [staff_id, appt_datetime, duration_min]);
        
        if (result.rows.length > 0) {
            return res.json({ available: false, conflicts: result.rows });
        }
        
        res.json({ available: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Check in to appointment (Staff and Admin)
router.post('/:id/check-in', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    try {
        // First, get the appointment to check the time
        const apptResult = await db.query(
            'SELECT * FROM appointments WHERE id = $1 AND status = $2',
            [req.params.id, 'booked']
        );
        
        if (apptResult.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found or already checked in' });
        }
        
        const appointment = apptResult.rows[0];
        const appointmentTime = new Date(appointment.appt_datetime);
        const currentTime = new Date();
        
        // Check if current time is at or after appointment time
        if (currentTime < appointmentTime) {
            return res.status(400).json({ 
                error: 'Cannot check in before appointment time',
                message: `Appointment is scheduled for ${appointmentTime.toLocaleString()}. Please wait until that time to check in.`
            });
        }
        
        // Update appointment with check-in
        const result = await db.query(
            `UPDATE appointments 
             SET checked_in_time = NOW(), status = 'checked_in'
             WHERE id = $1 AND status = 'booked'
             RETURNING *`,
            [req.params.id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found or already checked in' });
        }
        
        res.json({ message: 'Checked in successfully', appointment: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new appointment (Staff and Admin)
router.post('/', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    const { customer_id, staff_id, service_id, appt_datetime, token_amount } = req.body;
    
    try {
        const result = await db.query(
            `INSERT INTO appointments (customer_id, staff_id, service_id, appt_datetime, status, token_amount)
             VALUES ($1, $2, $3, $4, 'booked', $5) RETURNING *`,
            [customer_id, staff_id, service_id, appt_datetime, token_amount || 0]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update appointment (Staff and Admin)
router.put('/:id', authenticateToken, requireStaffOrAdmin, async (req, res) => {
    const { customer_id, staff_id, service_id, appt_datetime, status, token_amount } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE appointments 
             SET customer_id = $1, staff_id = $2, service_id = $3, 
                 appt_datetime = $4, status = $5, token_amount = $6
             WHERE id = $7 RETURNING *`,
            [customer_id, staff_id, service_id, appt_datetime, status, token_amount || 0, req.params.id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update appointment status
router.patch('/:id/status', async (req, res) => {
    const { status } = req.body;
    
    try {
        const result = await db.query(
            'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *',
            [status, req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete appointment
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query(
            'DELETE FROM appointments WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        res.json({ message: 'Appointment deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
