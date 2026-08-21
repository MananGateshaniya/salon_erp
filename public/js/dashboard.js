// Dashboard Module

let revenueChart = null;
let serviceChart = null;

async function loadDashboard() {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        redirectToLogin();
        return;
    }
    
    const mainContent = document.getElementById('mainContent');
    
    if (currentUser.role === 'staff') {
        await loadStaffDashboard(mainContent);
    } else {
        await loadAdminDashboard(mainContent);
    }
}

// Staff Dashboard - Limited view
async function loadStaffDashboard(mainContent) {
    mainContent.innerHTML = `
        <div class="row mb-4 fade-in">
            <div class="col">
                <h2 class="text-gradient">
                    <i class="bi bi-person-workspace interactive-icon"></i> Staff Dashboard
                </h2>
                <p class="text-muted">Welcome back, ${getCurrentUser().name}!</p>
            </div>
            <div class="col-auto">
                <span class="badge bg-success fs-6">
                    <i class="bi bi-person-badge"></i> Staff Member
                </span>
            </div>
        </div>

        <!-- Staff Metrics -->
        <div class="row mb-4">
            <div class="col-md-4">
                <div class="card stat-card" style="background: var(--gradient-success);">
                    <div class="stat-icon"><i class="bi bi-calendar-check"></i></div>
                    <div class="stat-value" id="staffTodayAppointments">0</div>
                    <div class="stat-label">Today's Appointments</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card stat-card" style="background: var(--gradient-primary);">
                    <div class="stat-icon"><i class="bi bi-people"></i></div>
                    <div class="stat-value" id="staffTotalCustomers">0</div>
                    <div class="stat-label">Your Customers</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card stat-card" style="background: var(--gradient-warning);">
                    <div class="stat-icon"><i class="bi bi-clock"></i></div>
                    <div class="stat-value" id="nextAppointment">--:--</div>
                    <div class="stat-label">Next Appointment</div>
                </div>
            </div>
        </div>

        <!-- Quick Actions -->
        <div class="row mb-4">
            <div class="col-md-6">
                <div class="card shadow-soft h-100">
                    <div class="card-header">
                        <h5 class="mb-0">
                            <i class="bi bi-lightning-charge"></i> Quick Actions
                        </h5>
                    </div>
                    <div class="card-body">
                        <div class="d-grid gap-3">
                            <button class="btn btn-outline-primary btn-lg hover-scale" onclick="showPage('customers')">
                                <i class="bi bi-person-plus"></i> Add New Customer
                            </button>
                            <button class="btn btn-outline-success btn-lg hover-scale" onclick="showPage('appointments')">
                                <i class="bi bi-calendar-plus"></i> Book Appointment
                            </button>
                            <button class="btn btn-outline-info btn-lg hover-scale" onclick="showPage('appointments')">
                                <i class="bi bi-calendar-week"></i> View My Schedule
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card shadow-soft h-100">
                    <div class="card-header">
                        <h5 class="mb-0">
                            <i class="bi bi-clock-history"></i> Recent Activity
                        </h5>
                    </div>
                    <div class="card-body">
                        <div id="staffRecentActivity">
                            <div class="text-center py-3">
                                <div class="loading-spinner"></div>
                                <p class="text-muted mt-2">Loading recent activity...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Today's Schedule -->
        <div class="row mb-4">
            <div class="col-12">
                <div class="card shadow-soft">
                    <div class="card-header">
                        <div class="row align-items-center">
                            <div class="col">
                                <h5 class="mb-0">
                                    <i class="bi bi-calendar-day"></i> Today's Schedule
                                </h5>
                            </div>
                            <div class="col-auto">
                                <button class="btn btn-sm btn-outline-primary" onclick="refreshSchedule()">
                                    <i class="bi bi-arrow-clockwise"></i> Refresh
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <div id="todaySchedule">
                            <div class="text-center py-3">
                                <div class="loading-spinner"></div>
                                <p class="text-muted mt-2">Loading today's schedule...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    try {
        await loadStaffMetrics();
        await loadTodaySchedule();
        await loadStaffRecentActivity();
    } catch (error) {
        console.error('Error loading staff dashboard:', error);
        showToast('Error loading dashboard data: ' + error.message, 'error');
    }
}

// Admin Dashboard - Full view
async function loadAdminDashboard(mainContent) {
    mainContent.innerHTML = `
        <div class="row mb-4 fade-in">
            <div class="col">
                <h2 class="text-gradient">
                    <i class="bi bi-speedometer2 interactive-icon"></i> Admin Dashboard
                </h2>
                <p class="text-muted">Complete business overview and analytics</p>
            </div>
            <div class="col-auto">
                <span class="badge bg-primary fs-6">
                    <i class="bi bi-shield-check"></i> Administrator
                </span>
            </div>
        </div>

        <!-- Key Metrics -->
        <div class="row mb-4" id="dashboardMetrics">
            <div class="col-md-3">
                <div class="card stat-card" style="background: var(--gradient-primary);">
                    <div class="stat-icon"><i class="bi bi-cash-stack"></i></div>
                    <div class="stat-value" id="todayRevenue">₹0</div>
                    <div class="stat-label">Today's Revenue</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card" style="background: var(--gradient-success);">
                    <div class="stat-icon"><i class="bi bi-calendar-check"></i></div>
                    <div class="stat-value" id="todayAppointments">0</div>
                    <div class="stat-label">Today's Appointments</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card" style="background: var(--gradient-warning);">
                    <div class="stat-icon"><i class="bi bi-people"></i></div>
                    <div class="stat-value" id="totalCustomers">0</div>
                    <div class="stat-label">Total Customers</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card" style="background: var(--gradient-danger);">
                    <div class="stat-icon"><i class="bi bi-exclamation-triangle"></i></div>
                    <div class="stat-value" id="lowStockItems">0</div>
                    <div class="stat-label">Low Stock Items</div>
                </div>
            </div>
        </div>

        <!-- Charts Row -->
        <div class="row mb-4">
            <div class="col-md-8">
                <div class="card shadow-soft">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bi bi-graph-up"></i> Revenue Trend (Last 7 Days)</h5>
                    </div>
                    <div class="card-body">
                        <canvas id="revenueChart" height="100"></canvas>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card shadow-soft">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bi bi-pie-chart"></i> Service Breakdown</h5>
                    </div>
                    <div class="card-body">
                        <canvas id="serviceChart"></canvas>
                    </div>
                </div>
            </div>
        </div>

        <!-- Recent Activity and Top Customers -->
        <div class="row mb-4">
            <div class="col-md-6">
                <div class="card shadow-soft">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bi bi-clock-history"></i> Recent Appointments</h5>
                    </div>
                    <div class="card-body">
                        <div id="recentAppointments">
                            <div class="text-center py-3">
                                <div class="loading-spinner"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card shadow-soft">
                    <div class="card-header">
                        <h5 class="mb-0"><i class="bi bi-trophy"></i> Top Customers</h5>
                    </div>
                    <div class="card-body">
                        <div id="topCustomers">
                            <div class="text-center py-3">
                                <div class="loading-spinner"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    try {
        await loadDashboardOverview();
        await loadRevenueChart();
        await loadServiceChart();
        await loadRecentAppointments();
        await loadTopCustomers();
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        showToast('Error loading dashboard data: ' + error.message, 'error');
    }
}

// Staff-specific functions
async function loadStaffMetrics() {
    try {
        // Mock data for staff metrics (in real app, fetch from API)
        const today = new Date().toISOString().split('T')[0];
        
        // Simulate API calls with mock data
        const staffMetrics = {
            todayAppointments: 5,
            totalCustomers: 23,
            nextAppointment: '14:30'
        };
        
        document.getElementById('staffTodayAppointments').textContent = staffMetrics.todayAppointments;
        document.getElementById('staffTotalCustomers').textContent = staffMetrics.totalCustomers;
        document.getElementById('nextAppointment').textContent = staffMetrics.nextAppointment;
        
    } catch (error) {
        console.error('Error loading staff metrics:', error);
        // Set default values on error
        document.getElementById('staffTodayAppointments').textContent = '--';
        document.getElementById('staffTotalCustomers').textContent = '--';
        document.getElementById('nextAppointment').textContent = '--:--';
    }
}

async function loadTodaySchedule() {
    const container = document.getElementById('todaySchedule');
    
    try {
        // Mock schedule data
        const schedule = [
            {
                time: '10:00',
                customer: 'Sarah Johnson',
                service: 'Haircut & Style',
                duration: '60 min',
                status: 'confirmed'
            },
            {
                time: '11:30',
                customer: 'Mike Wilson',
                service: 'Beard Trim',
                duration: '30 min',
                status: 'confirmed'
            },
            {
                time: '14:30',
                customer: 'Emma Davis',
                service: 'Hair Coloring',
                duration: '120 min',
                status: 'pending'
            }
        ];
        
        if (schedule.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4 text-muted">
                    <i class="bi bi-calendar-x fs-1 d-block mb-2"></i>
                    <h5>No appointments today</h5>
                    <p class="mb-0">Enjoy your free day!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = schedule.map(appt => `
            <div class="card mb-3 hover-scale">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-2">
                            <div class="text-center">
                                <div class="badge bg-primary fs-6 px-3 py-2">${appt.time}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <h6 class="mb-1">${sanitizeHTML(appt.customer)}</h6>
                            <small class="text-muted">${sanitizeHTML(appt.service)}</small>
                        </div>
                        <div class="col-md-2">
                            <span class="badge bg-light text-dark">${appt.duration}</span>
                        </div>
                        <div class="col-md-2">
                            <span class="badge ${appt.status === 'confirmed' ? 'bg-success' : 'bg-warning'}">
                                ${appt.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading schedule:', error);
        container.innerHTML = `
            <div class="text-center py-4 text-danger">
                <i class="bi bi-exclamation-circle fs-1 d-block mb-2"></i>
                <p>Error loading schedule</p>
            </div>
        `;
    }
}

async function loadStaffRecentActivity() {
    const container = document.getElementById('staffRecentActivity');
    
    try {
        // Mock recent activity data
        const activities = [
            {
                action: 'Added new customer',
                customer: 'Lisa Brown',
                time: '2 hours ago',
                icon: 'person-plus',
                color: 'success'
            },
            {
                action: 'Completed appointment',
                customer: 'John Smith',
                time: '3 hours ago',
                icon: 'check-circle',
                color: 'primary'
            },
            {
                action: 'Booked appointment',
                customer: 'Mary Wilson',
                time: '5 hours ago',
                icon: 'calendar-plus',
                color: 'info'
            }
        ];
        
        container.innerHTML = activities.map(activity => `
            <div class="d-flex align-items-center mb-3 p-2 rounded hover-scale" style="background: rgba(0,0,0,0.02);">
                <div class="flex-shrink-0">
                    <div class="avatar-circle bg-${activity.color} text-white">
                        <i class="bi bi-${activity.icon}"></i>
                    </div>
                </div>
                <div class="flex-grow-1 ms-3">
                    <p class="mb-0 fw-bold">${activity.action}</p>
                    <small class="text-muted">${sanitizeHTML(activity.customer)} • ${activity.time}</small>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading recent activity:', error);
        container.innerHTML = `
            <div class="text-center py-3 text-muted">
                <p class="mb-0">No recent activity</p>
            </div>
        `;
    }
}

function refreshSchedule() {
    showLoading('Refreshing schedule...');
    loadTodaySchedule().finally(() => {
        hideLoading();
        showToast('Schedule refreshed!', 'success');
    });
}

// Admin dashboard functions
async function loadDashboardOverview() {
    try {
        const overview = await API.getDashboardOverview();
        updateMetrics(overview);
    } catch (error) {
        console.error('Error loading dashboard overview:', error);
        // Set default values
        document.getElementById('todayRevenue').textContent = '₹0';
        document.getElementById('todayAppointments').textContent = '0';
        document.getElementById('totalCustomers').textContent = '0';
        document.getElementById('lowStockItems').textContent = '0';
    }
}

function updateMetrics(overview) {
    document.getElementById('todayRevenue').textContent = formatCurrency(overview.today_revenue || 0);
    document.getElementById('todayAppointments').textContent = overview.appointments?.total_appointments || 0;
    document.getElementById('totalCustomers').textContent = overview.total_customers || 0;
    document.getElementById('lowStockItems').textContent = overview.low_stock_count || 0;
}

async function loadRevenueChart() {
    try {
        const data = await API.getRevenueTrend();
        renderRevenueChart(data);
    } catch (error) {
        console.error('Error loading revenue chart:', error);
        const chartContainer = document.getElementById('revenueChart').parentElement;
        chartContainer.innerHTML = '<p class="text-muted text-center py-4">Unable to load revenue chart</p>';
    }
}

async function loadServiceChart() {
    try {
        const data = await API.getServiceBreakdown();
        renderServiceChart(data);
    } catch (error) {
        console.error('Error loading service chart:', error);
        const chartContainer = document.getElementById('serviceChart').parentElement;
        chartContainer.innerHTML = '<p class="text-muted text-center py-4">Unable to load service breakdown</p>';
    }
}

async function loadRecentAppointments() {
    try {
        const appointments = await API.getUpcomingAppointments();
        renderUpcomingAppointments(appointments);
    } catch (error) {
        console.error('Error loading recent appointments:', error);
        document.getElementById('recentAppointments').innerHTML = `
            <div class="text-center py-4 text-muted">
                <i class="bi bi-exclamation-circle"></i>
                <p class="mt-2 mb-0">Unable to load appointments</p>
            </div>
        `;
    }
}

async function loadTopCustomers() {
    try {
        const customers = await API.getTopCustomers(5);
        renderTopCustomers(customers);
    } catch (error) {
        console.error('Error loading top customers:', error);
        document.getElementById('topCustomers').innerHTML = `
            <div class="text-center py-4 text-muted">
                <i class="bi bi-exclamation-circle"></i>
                <p class="mt-2 mb-0">Unable to load customer data</p>
            </div>
        `;
    }
}

function renderRevenueChart(data) {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    // Destroy existing chart if any
    if (revenueChart) {
        revenueChart.destroy();
    }
    
    const labels = data.map(d => moment(d.date).format('DD MMM'));
    const revenues = data.map(d => parseFloat(d.revenue) || 0);
    
    revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue',
                data: revenues,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Revenue: ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

function renderServiceChart(data) {
    const ctx = document.getElementById('serviceChart');
    if (!ctx) return;
    
    // Destroy existing chart if any
    if (serviceChart) {
        serviceChart.destroy();
    }
    
    if (data.length === 0) {
        ctx.parentElement.innerHTML = '<p class="text-muted text-center py-4">No service data available</p>';
        return;
    }
    
    const labels = data.map(d => d.category);
    const values = data.map(d => parseFloat(d.revenue) || 0);
    
    const colors = [
        '#667eea',
        '#764ba2',
        '#11998e',
        '#38ef7d',
        '#ff416c',
        '#ff4b2b'
    ];
    
    serviceChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, data.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + formatCurrency(context.parsed);
                        }
                    }
                }
            }
        }
    });
}

function renderUpcomingAppointments(appointments) {
    const container = document.getElementById('recentAppointments');
    
    if (appointments.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4 text-muted">
                <i class="bi bi-calendar-x fs-2 d-block mb-2"></i>
                <p class="mb-0">No upcoming appointments</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = appointments.map(appt => `
        <div class="card mb-2 hover-scale">
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${sanitizeHTML(appt.customer_name)}</h6>
                        <small class="text-muted">
                            ${sanitizeHTML(appt.service_name)} • ${sanitizeHTML(appt.staff_name)}
                        </small>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-primary">${formatDateTime(appt.appt_datetime, 'hh:mm A')}</span>
                        <br>
                        <small class="text-muted">${appt.duration_min} min</small>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderTopCustomers(customers) {
    const container = document.getElementById('topCustomers');
    
    if (customers.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4 text-muted">
                <i class="bi bi-people fs-2 d-block mb-2"></i>
                <p class="mb-0">No customer data available</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = customers.map((customer, index) => `
        <div class="card mb-2 hover-scale">
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="avatar-circle bg-primary text-white me-3" style="width: 40px; height: 40px; font-weight: bold;">
                            ${index + 1}
                        </div>
                        <div>
                            <h6 class="mb-0">${sanitizeHTML(customer.name)}</h6>
                            <small class="text-muted">${customer.phone}</small>
                        </div>
                    </div>
                    <div class="text-end">
                        <strong class="text-success">${formatCurrency(customer.total_spent || 0)}</strong>
                        <br>
                        <small class="text-muted">${customer.visit_count || 0} visits</small>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}