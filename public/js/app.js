// Main Application Controller

// Current page tracker
let currentPage = 'dashboard';
let currentUser = null;

// Initialize once DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication first
    if (await checkAuthentication()) {
        await initializeApp();
    } else {
        redirectToLogin();
    }
});

// Check if user is authenticated
async function checkAuthentication() {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
        return false;
    }
    
    try {
        currentUser = JSON.parse(userStr);
        
        // Verify token with server
        const response = await fetch('/api/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            return true;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
    }
    
    // Clear invalid auth data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return false;
}

// Initialize application
async function initializeApp() {
    setupUserInterface();
    setupNavigation();
    await waitForModules();
    cleanupModalBackdrops(); // Clean any orphaned backdrops
    loadPage('dashboard');
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

// Setup user interface based on role
function setupUserInterface() {
    // Update user display
    document.getElementById('userName').textContent = currentUser.name || currentUser.username;
    document.getElementById('userInfo').textContent = `${currentUser.name} (${currentUser.role.toUpperCase()})`;
    
    // Hide/show navigation based on role
    if (currentUser.role === 'staff') {
        // Staff cannot see: staff, inventory, services
        const restrictedNavItems = ['staff', 'inventory', 'services'];
        restrictedNavItems.forEach(item => {
            const navItem = document.getElementById(`${item}NavItem`);
            if (navItem) {
                navItem.style.display = 'none';
            }
        });
        
        // Staff can see dashboard (limited), customers, appointments, billing
        window.isStaffUser = true;
    }
}

// Setup navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[onclick]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Extract page from onclick attribute
            const onclick = link.getAttribute('onclick');
            const match = onclick.match(/showPage\('(\w+)'\)/);
            
            if (match) {
                const page = match[1];
                showPage(page);
            }
        });
    });
}

// Show page (used by onclick handlers)
function showPage(page) {
    // Check permissions
    if (!hasPermissionForPage(page)) {
        showToast('Access denied. Insufficient permissions.', 'error');
        return;
    }
    
    loadPage(page);
    updateActiveNavLink(page);
}

// Make showPage available globally for onclick handlers
window.showPage = showPage;

// Check if user has permission for page
function hasPermissionForPage(page) {
    if (currentUser.role === 'admin') {
        return true; // Admin has access to everything
    }
    
    if (currentUser.role === 'staff') {
        // Staff can access: dashboard, customers, appointments, billing
        return ['dashboard', 'customers', 'appointments', 'billing'].includes(page);
    }
    
    return false;
}

// Update active navigation link
function updateActiveNavLink(page) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        const onclick = link.getAttribute('onclick');
        if (onclick && onclick.includes(`'${page}'`)) {
            link.classList.add('active');
        }
    });
}

// Wait for all modules to be defined
function waitForModules() {
    return new Promise((resolve) => {
        const modules = [
            'loadDashboard',
            'loadAppointments',
            'loadBilling',
            'loadInventory',
            'loadStaff',
            'loadCustomers',
            'loadServices'
        ];
        
        let attempts = 0;
        const checkModules = setInterval(() => {
            attempts++;
            const allLoaded = modules.every(mod => typeof window[mod] === 'function');
            
            if (allLoaded) {
                clearInterval(checkModules);
                console.log('✅ All modules loaded');
                resolve();
            } else if (attempts > 100) {
                clearInterval(checkModules);
                console.warn('⚠️ Some modules failed to load, but proceeding anyway');
                
                // Check which modules failed
                modules.forEach(mod => {
                    if (typeof window[mod] !== 'function') {
                        console.error(`❌ ${mod} NOT loaded`);
                    } else {
                        console.log(`✅ ${mod} loaded`);
                    }
                });
                resolve();
            }
        }, 50);
    });
}

// Load page content
async function loadPage(page) {
    currentPage = page;
    const mainContent = document.getElementById('mainContent');
    
    // Clean up any modal backdrops before loading new page
    cleanupModalBackdrops();
    
    // Add loading animation
    mainContent.style.opacity = '0';
    mainContent.style.transform = 'translateY(20px)';
    
    showLoading();
    
    try {
        switch(page) {
            case 'dashboard':
                if (typeof loadDashboard === 'function') {
                    await loadDashboard();
                } else {
                    throw new Error('loadDashboard function not found');
                }
                break;
            case 'appointments':
                if (typeof loadAppointments === 'function') {
                    // Hide loading overlay immediately after page structure renders
                    // Don't wait for all data to load
                    const appointmentsPromise = loadAppointments();
                    // Hide loading after a very short delay to allow DOM to render
                    setTimeout(() => hideLoading(), 50);
                    await appointmentsPromise;
                } else {
                    throw new Error('loadAppointments function not found');
                }
                break;
            case 'billing':
                if (typeof loadBilling === 'function') {
                    const billingPromise = loadBilling();
                    setTimeout(() => hideLoading(), 50);
                    await billingPromise;
                } else {
                    throw new Error('loadBilling function not found');
                }
                break;
            case 'inventory':
                if (typeof loadInventory === 'function') {
                    const inventoryPromise = loadInventory();
                    setTimeout(() => hideLoading(), 50);
                    await inventoryPromise;
                } else {
                    throw new Error('loadInventory function not found');
                }
                break;
            case 'staff':
                if (typeof loadStaff === 'function') {
                    const staffPromise = loadStaff();
                    setTimeout(() => hideLoading(), 50);
                    await staffPromise;
                } else {
                    throw new Error('loadStaff function not found');
                }
                break;
            case 'customers':
                if (typeof loadCustomers === 'function') {
                    const customersPromise = loadCustomers();
                    setTimeout(() => hideLoading(), 50);
                    await customersPromise;
                } else {
                    throw new Error('loadCustomers function not found');
                }
                break;
            case 'services':
                if (typeof loadServices === 'function') {
                    const servicesPromise = loadServices();
                    setTimeout(() => hideLoading(), 50);
                    await servicesPromise;
                } else {
                    throw new Error('loadServices function not found');
                }
                break;
            default:
                mainContent.innerHTML = `
                    <div class="alert alert-warning fade-in">
                        <i class="bi bi-exclamation-triangle"></i>
                        Page "${page}" not found
                    </div>
                `;
                hideLoading();
        }
        
        // Smooth fade in animation
        setTimeout(() => {
            mainContent.style.opacity = '1';
            mainContent.style.transform = 'translateY(0)';
        }, 100);
        
    } catch (error) {
        console.error('Error loading page:', error);
        showToast('Error loading page: ' + error.message, 'error');
        mainContent.innerHTML = `
            <div class="alert alert-danger fade-in">
                <i class="bi bi-exclamation-circle"></i>
                Error loading page. Please try again.
                <br><small>${error.message}</small>
            </div>
        `;
        
        mainContent.style.opacity = '1';
        mainContent.style.transform = 'translateY(0)';
    } finally {
        hideLoading();
    }
}

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    
    const dateTimeElement = document.getElementById('currentDateTime');
    if (dateTimeElement) {
        dateTimeElement.textContent = now.toLocaleDateString('en-US', options);
    }
}

// Logout function
async function logout() {
    try {
        const token = localStorage.getItem('token');
        
        if (token) {
            await fetch('/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        // Clear local storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        currentUser = null;
        
        showToast('Logged out successfully', 'success');
        
        // Redirect to login
        setTimeout(() => {
            window.location.href = '/login';
        }, 1000);
    }
}

// Make logout available globally for onclick handler
window.logout = logout;

// Redirect to login
function redirectToLogin() {
    window.location.href = '/login';
}

// Make functions available globally
window.redirectToLogin = redirectToLogin;

// Get current user
function getCurrentUser() {
    return currentUser;
}

// Check if current user is admin
function isAdmin() {
    return currentUser && currentUser.role === 'admin';
}

// Check if current user is staff
function isStaff() {
    return currentUser && currentUser.role === 'staff';
}

// Make functions available globally
window.getCurrentUser = getCurrentUser;
window.isAdmin = isAdmin;
window.isStaff = isStaff;

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

// Global unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
