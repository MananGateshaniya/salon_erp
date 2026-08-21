// API Base URL
const API_BASE_URL = '/api';

// API Helper Functions
const API = {
    // Get authentication headers
    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    },

    // Generic fetch wrapper
    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...this.getAuthHeaders(),
                    ...options.headers,
                },
                ...options,
            });

            if (!response.ok) {
                if (response.status === 401) {
                    // Unauthorized - redirect to login
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                    return;
                }
                
                const error = await response.json();
                throw new Error(error.message || error.error || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Dashboard APIs
    getDashboardOverview: () => API.request('/dashboard/overview'),
    getRevenueTrend: () => API.request('/dashboard/revenue-trend'),
    getTopCustomers: (limit = 10) => API.request(`/dashboard/top-customers?limit=${limit}`),
    getServiceBreakdown: () => API.request('/dashboard/service-breakdown'),
    getUpcomingAppointments: () => API.request('/dashboard/upcoming-appointments'),
    getMonthlyComparison: () => API.request('/dashboard/monthly-comparison'),

    // Customer APIs
    getCustomers: () => API.request('/customers'),
    getCustomer: (id) => API.request(`/customers/${id}`),
    getCustomerHistory: (id) => API.request(`/customers/${id}/history`),
    searchCustomers: (query) => API.request(`/customers/search/${query}`),
    createCustomer: (data) => API.request('/customers', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    updateCustomer: (id, data) => API.request(`/customers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    deleteCustomer: (id) => API.request(`/customers/${id}`, {
        method: 'DELETE',
    }),

    // Appointment APIs
    getAppointments: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return API.request(`/appointments?${queryString}`);
    },
    getAppointment: (id) => API.request(`/appointments/${id}`),
    checkAvailability: (data) => API.request('/appointments/check-availability', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    createAppointment: (data) => API.request('/appointments', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    updateAppointment: (id, data) => API.request(`/appointments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    updateAppointmentStatus: (id, status) => API.request(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    }),
    checkInAppointment: (id) => API.request(`/appointments/${id}/check-in`, {
        method: 'POST',
    }),
    deleteAppointment: (id) => API.request(`/appointments/${id}`, {
        method: 'DELETE',
    }),

    // Service APIs
    getServices: () => API.request('/services'),
    getService: (id) => API.request(`/services/${id}`),
    getServiceConsumables: (id) => API.request(`/services/${id}/consumables`),
    createService: (data) => API.request('/services', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    updateService: (id, data) => API.request(`/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    deleteService: (id) => API.request(`/services/${id}`, {
        method: 'DELETE',
    }),
    addServiceConsumable: (serviceId, data) => API.request(`/services/${serviceId}/consumables`, {
        method: 'POST',
        body: JSON.stringify(data),
    }),

    // Staff APIs
    getStaff: () => API.request('/staff'),
    getStaffMember: (id) => API.request(`/staff/${id}`),
    getStaffPerformance: (id, month) => API.request(`/staff/${id}/performance?month=${month || ''}`),
    getStaffCommission: (id, month) => API.request(`/staff/${id}/commission?month=${month || ''}`),
    getStaffAttendance: (id, month) => API.request(`/staff/${id}/attendance?month=${month || ''}`),
    getStaffCommissionRules: (id) => API.request(`/staff/${id}/commission-rules`),
    createStaff: (data) => API.request('/staff', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    updateStaff: (id, data) => API.request(`/staff/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    deleteStaff: (id) => API.request(`/staff/${id}`, {
        method: 'DELETE',
    }),
    markAttendance: (id, data) => API.request(`/staff/${id}/attendance`, {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    addCommissionRule: (id, data) => API.request(`/staff/${id}/commission-rule`, {
        method: 'POST',
        body: JSON.stringify(data),
    }),

    // Inventory APIs
    getProducts: () => API.request('/inventory/products'),
    getLowStockProducts: () => API.request('/inventory/products/low-stock'),
    getProduct: (id) => API.request(`/inventory/products/${id}`),
    createProduct: (data) => API.request('/inventory/products', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    updateProduct: (id, data) => API.request(`/inventory/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    deleteProduct: (id) => API.request(`/inventory/products/${id}`, {
        method: 'DELETE',
    }),
    adjustStock: (id, data) => API.request(`/inventory/products/${id}/adjust`, {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    getVendors: () => API.request('/inventory/vendors'),
    getVendor: (id) => API.request(`/inventory/vendors/${id}`),
    createVendor: (data) => API.request('/inventory/vendors', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    updateVendor: (id, data) => API.request(`/inventory/vendors/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    deleteVendor: (id) => API.request(`/inventory/vendors/${id}`, {
        method: 'DELETE',
    }),
    getPurchaseOrders: () => API.request('/inventory/purchase-orders'),
    createPurchaseOrder: (data) => API.request('/inventory/purchase-orders', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    receivePurchaseOrder: (id) => API.request(`/inventory/purchase-orders/${id}/receive`, {
        method: 'POST',
    }),
    getStockAdjustments: () => API.request('/inventory/adjustments'),

    // Billing APIs
    getInvoices: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return API.request(`/billing?${queryString}`);
    },
    getInvoice: (id) => API.request(`/billing/${id}`),
    createInvoice: (data) => API.request('/billing', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    getDailySalesReport: (date) => API.request(`/billing/reports/daily?date=${date}`),
    getSalesSummary: (startDate, endDate) => API.request(`/billing/reports/summary?start_date=${startDate}&end_date=${endDate}`),
    getTopServices: (startDate, endDate, limit = 10) => API.request(`/billing/reports/top-services?start_date=${startDate}&end_date=${endDate}&limit=${limit}`),
    getStaffPerformanceReport: (startDate, endDate) => API.request(`/billing/reports/staff-performance?start_date=${startDate}&end_date=${endDate}`),
};
