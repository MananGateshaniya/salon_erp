const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'salon_erp_secret_key_2024';

// Demo users (in production, store in database)
const users = [
    {
        id: 1,
        username: 'admin',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: admin123
        role: 'admin',
        name: 'System Administrator',
        email: 'admin@salon.com'
    },
    {
        id: 2,
        username: 'staff',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: staff123
        role: 'staff',
        name: 'Staff Member',
        email: 'staff@salon.com'
    }
];

// Initialize passwords (for demo)
async function initializePasswords() {
    try {
        const adminHash = await bcrypt.hash('admin123', 10);
        const staffHash = await bcrypt.hash('staff123', 10);
        
        users[0].password = adminHash;
        users[1].password = staffHash;
        
        console.log('Demo passwords initialized');
    } catch (error) {
        console.error('Error initializing passwords:', error);
    }
}

// Initialize on startup
initializePasswords();

// Login endpoint
router.post('/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        // Validation
        if (!username || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Username, password, and role are required'
            });
        }
        
        // Find user
        const user = users.find(u => u.username === username && u.role === role);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials or role'
            });
        }
        
        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                username: user.username,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        // Return success with user info (excluding password)
        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Logout endpoint
router.post('/logout', (req, res) => {
    res.json({
        success: true,
        message: 'Logout successful'
    });
});

// Get current user endpoint
router.get('/me', authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    
    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }
    
    res.json({
        success: true,
        user: {
            id: user.id,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

// Middleware to authenticate JWT tokens
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token required'
        });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }
        
        req.user = user;
        next();
    });
}

// Middleware to check if user is admin
function requireAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }
    next();
}

// Middleware to check if user is admin or staff
function requireStaffOrAdmin(req, res, next) {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
        return res.status(403).json({
            success: false,
            message: 'Staff or admin access required'
        });
    }
    next();
}

module.exports = {
    router,
    authenticateToken,
    requireAdmin,
    requireStaffOrAdmin
};