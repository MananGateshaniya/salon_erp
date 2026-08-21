const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import services
const { startAutoCancellationJob } = require('./services/appointmentAutoCancellation');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session middleware for authentication
app.use(session({
    secret: process.env.SESSION_SECRET || 'salon_erp_session_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Import routes
const { router: authRouter } = require('./routes/auth');
const customersRouter = require('./routes/customers');
const appointmentsRouter = require('./routes/appointments');
const servicesRouter = require('./routes/services');
const staffRouter = require('./routes/staff');
const inventoryRouter = require('./routes/inventory');
const billingRouter = require('./routes/billing');
const dashboardRouter = require('./routes/dashboard');

// Run migrations
async function runMigrations() {
    try {
        // Try to run migration 1
        try {
            const migration1 = require('./migrations/001_initial_schema');
            await migration1();
        } catch (e) {
            // Migration file doesn't exist, which is okay if database is already initialized
        }
        
        // Try to run migration 2
        try {
            const migration2 = require('./migrations/002_add_invoice_fields');
            await migration2();
        } catch (e) {
            // Migration file doesn't exist
        }
        
        // Try to run migration 3
        try {
            const migration3 = require('./migrations/003_add_customer_is_active');
            await migration3();
        } catch (e) {
            // Migration file doesn't exist
        }
        
        // Run migration 4 (new check-in columns)
        try {
            const migration4 = require('./migrations/004_add_checkin_to_appointments');
            await migration4();
        } catch (e) {
            console.error('Migration 4 error:', e.message);
        }
        
        // Run migration 5 (vendor is_active)
        try {
            const migration5 = require('./migrations/005_add_vendor_is_active');
            await migration5();
        } catch (e) {
            console.error('Migration 5 error:', e.message);
        }
        
        // Run migration 6 (staff is_active)
        try {
            const migration6 = require('./migrations/006_add_staff_is_active');
            await migration6();
        } catch (e) {
            console.error('Migration 6 error:', e.message);
        }
        
        // Run migration 7 (services is_active)
        try {
            const migration7 = require('./migrations/007_add_services_is_active');
            await migration7();
        } catch (e) {
            console.error('Migration 7 error:', e.message);
        }
        
        console.log('Migration process completed');
    } catch (error) {
        console.error('Error running migrations:', error.message);
    }
}

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/customers', customersRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/staff', staffRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/billing', billingRouter);
app.use('/api/dashboard', dashboardRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Salon ERP API is running' });
});

// Serve frontend
app.get('/', (req, res) => {
    // Check if user is authenticated via token or redirect to login
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Salon ERP Server running on http://localhost:${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api`);
    
    // Run migrations after server starts
    await runMigrations();
    
    // Start auto-cancellation job
    startAutoCancellationJob();
});
