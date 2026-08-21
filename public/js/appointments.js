// Appointment & Booking Management Module

let appointmentsData = [];
let servicesData = [];
let staffData = [];
let customersData = [];
let selectedDate = getToday();

async function loadAppointments() {
    const mainContent = document.getElementById('mainContent');
    
    mainContent.innerHTML = `
        <div class="row mb-4">
            <div class="col">
                <h2><i class="bi bi-calendar-check"></i> Appointment Management</h2>
            </div>
            <div class="col-auto">
                <button class="btn btn-primary" onclick="showNewAppointmentModal()">
                    <i class="bi bi-plus-circle"></i> New Appointment
                </button>
            </div>
        </div>

        <!-- Advanced Filters -->
        <div class="card mb-4">
            <div class="card-header">
                <h6 class="mb-0">Filters</h6>
            </div>
            <div class="card-body">
                <div class="row">
                    <!-- Date Range Filter -->
                    <div class="col-md-3">
                        <label class="form-label">From Date</label>
                        <input type="date" id="filterFromDate" class="form-control">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">To Date</label>
                        <input type="date" id="filterToDate" class="form-control">
                    </div>
                    
                    <!-- Time Range Filter -->
                    <div class="col-md-2">
                        <label class="form-label">From Time</label>
                        <input type="time" id="filterFromTime" class="form-control">
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">To Time</label>
                        <input type="time" id="filterToTime" class="form-control">
                    </div>
                </div>
                
                <div class="row mt-3">
                    <div class="col-md-3">
                        <label class="form-label">Filter by Staff</label>
                        <select id="filterStaff" class="form-select">
                            <option value="">All Staff</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Filter by Status</label>
                        <select id="filterStatus" class="form-select">
                            <option value="">All Status</option>
                            <option value="booked">Booked</option>
                            <option value="checked_in">Checked In</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">&nbsp;</label>
                        <button class="btn btn-info w-100" onclick="applyFilters()">
                            <i class="bi bi-funnel"></i> Apply Filters
                        </button>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">&nbsp;</label>
                        <button class="btn btn-secondary w-100" onclick="clearAllFilters()">
                            <i class="bi bi-x-circle"></i> Clear Filters
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Appointments List -->
        <div class="card">
            <div class="card-header">
                <h5 class="mb-0">Appointments</h5>
            </div>
            <div class="card-body">
                <div id="appointmentsList">
                    <div class="text-center py-5">
                        <div class="spinner-border text-primary" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- New Appointment Modal -->
        <div class="modal fade" id="appointmentModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-calendar-plus"></i> <span id="modalTitle">New Appointment</span>
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="appointmentForm">
                            <input type="hidden" id="appointmentId">
                            
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label class="form-label">Customer *</label>
                                    <div class="input-group">
                                        <input type="text" id="customerSearch" class="form-control" 
                                               placeholder="Search customer by name or phone" 
                                               autocomplete="off">
                                        <button type="button" class="btn btn-outline-secondary" 
                                                onclick="showNewCustomerFromAppointment()">
                                            <i class="bi bi-plus"></i>
                                        </button>
                                    </div>
                                    <input type="hidden" id="customerId" required>
                                    <div id="customerSearchResults" class="list-group mt-1" 
                                         style="position: absolute; z-index: 1000; max-height: 200px; overflow-y: auto; display: none;"></div>
                                </div>
                                
                                <div class="col-md-6">
                                    <label class="form-label">Service *</label>
                                    <select id="serviceId" class="form-select" required onchange="updateServiceDetails()">
                                        <option value="">Select Service</option>
                                    </select>
                                    <small class="text-muted">
                                        <span id="serviceDuration"></span>
                                        <span id="servicePrice"></span>
                                    </small>
                                </div>
                            </div>

                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label class="form-label">Staff *</label>
                                    <select id="staffId" class="form-select" required>
                                        <option value="">Select Staff</option>
                                    </select>
                                </div>
                                
                                <div class="col-md-6">
                                    <label class="form-label">Date *</label>
                                    <input type="date" id="apptDate" class="form-control" required>
                                </div>
                            </div>

                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label class="form-label">Time (9AM to 10PM) *</label>
                                    <input type="time" id="apptTime" class="form-control" required min="09:00" max="22:00">
                                    <small class="text-muted">Salon hours: 9:00 AM - 10:00 PM</small>
                                </div>
                                
                                <div class="col-md-6">
                                    <label class="form-label">Service Details</label>
                                    <small class="text-muted" id="serviceBasePrice">Service details will show here</small>
                                </div>
                            </div>
                            
                            <div class="row mb-3">
                                <div class="col-md-6" id="statusGroup" style="display: none;">
                                    <label class="form-label">Status</label>
                                    <select id="apptStatus" class="form-select">
                                        <option value="booked">Booked</option>
                                        <option value="checked_in">Checked In</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>

                            <div id="availabilityCheck" class="alert alert-info" style="display: none;">
                                <i class="bi bi-info-circle"></i> <span id="availabilityMessage"></span>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveAppointment()">
                            <i class="bi bi-save"></i> Save Appointment
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    await loadFormData();
    await initializeAppointmentFilters();
    // Load today's appointments by default
    await applyFilters();
}

async function loadFormData() {
    try {
        // Load services, staff, and customers for form dropdowns
        [servicesData, staffData, customersData] = await Promise.all([
            API.getServices(),
            API.getStaff(),
            API.getCustomers()
        ]);
        
        // Filter to show only active services and staff
        const activeServices = servicesData.filter(s => s.active);
        const activeStaff = staffData.filter(s => s.active);
        
        // Populate service dropdown
        const serviceSelect = document.getElementById('serviceId');
        if (serviceSelect) {
            serviceSelect.innerHTML = '<option value="">Select Service</option>' +
                activeServices.map(s => `<option value="${s.id}" data-duration="${s.duration_min}" data-price="${s.price}">
                    ${s.name} (${s.category})
                </option>`).join('');
        }
        
        // Populate staff dropdowns
        const staffSelects = document.querySelectorAll('#staffId, #filterStaff');
        staffSelects.forEach(select => {
            if (select.id === 'filterStaff') {
                select.innerHTML = '<option value="">All Staff</option>' +
                    activeStaff.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
            } else {
                select.innerHTML = '<option value="">Select Staff</option>' +
                    activeStaff.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
            }
        });
        
        // Setup customer search
        setupCustomerSearch();
        
    } catch (error) {
        console.error('Error loading form data:', error);
    }
}

function setupCustomerSearch() {
    const searchInput = document.getElementById('customerSearch');
    if (!searchInput) return;
    
    const debouncedSearch = debounce(async (query) => {
        if (query.length < 2) {
            document.getElementById('customerSearchResults').style.display = 'none';
            return;
        }
        
        try {
            const results = await API.searchCustomers(query);
            displayCustomerSearchResults(results);
        } catch (error) {
            console.error('Search error:', error);
        }
    }, 300);
    
    searchInput.addEventListener('input', (e) => {
        debouncedSearch(e.target.value);
    });
}

function displayCustomerSearchResults(customers) {
    const resultsDiv = document.getElementById('customerSearchResults');
    
    if (customers.length === 0) {
        resultsDiv.style.display = 'none';
        return;
    }
    
    resultsDiv.innerHTML = customers.map(c => `
        <button type="button" class="list-group-item list-group-item-action" 
                onclick="selectCustomer(${c.id}, '${sanitizeHTML(c.name)}', '${c.phone}')">
            <strong>${sanitizeHTML(c.name)}</strong><br>
            <small class="text-muted">${c.phone}</small>
        </button>
    `).join('');
    
    resultsDiv.style.display = 'block';
}

function selectCustomer(id, name, phone) {
    document.getElementById('customerId').value = id;
    document.getElementById('customerSearch').value = `${name} - ${phone}`;
    document.getElementById('customerSearchResults').style.display = 'none';
}

function showNewCustomerFromAppointment() {
    // Create the same customer form as in customers.js
    const modalHtml = `
        <div class="modal fade" id="customerModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-plus"></i> Add New Customer
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="customerForm">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="text" class="form-control" id="customerName" placeholder="Full Name" required>
                                        <label for="customerName"><i class="bi bi-person"></i> Full Name *</label>
                                        <div class="invalid-feedback">Name is required</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="tel" class="form-control" id="customerPhone" placeholder="Phone Number" required>
                                        <label for="customerPhone"><i class="bi bi-telephone"></i> Phone Number *</label>
                                        <div class="invalid-feedback">Valid 10-digit phone number required</div>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="email" class="form-control" id="customerEmail" placeholder="Email">
                                        <label for="customerEmail"><i class="bi bi-envelope"></i> Email (Optional)</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="date" class="form-control" id="customerDOB" placeholder="Date of Birth">
                                        <label for="customerDOB"><i class="bi bi-calendar"></i> Date of Birth (Optional)</label>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="date" class="form-control" id="customerAnniversary" placeholder="Anniversary">
                                        <label for="customerAnniversary"><i class="bi bi-heart"></i> Anniversary (Optional)</label>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-exclamation-triangle"></i> Allergies (Optional)</label>
                                <textarea class="form-control" id="customerAllergies" rows="2" placeholder="List any allergies or sensitivities..."></textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-heart-fill"></i> Preferences (Optional)</label>
                                <textarea class="form-control" id="customerPreferences" rows="2" placeholder="Customer preferences (e.g., favorite stylist, preferred services...)"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn btn-primary" onclick="saveCustomerFromAppointment()">
                            <span class="spinner-border spinner-border-sm me-2 d-none" id="saveCustomerSpinner"></span>
                            <i class="bi bi-check-circle"></i> Save Customer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingModal = document.getElementById('customerModal');
    if (existingModal) {
        const existingInstance = bootstrap.Modal.getInstance(existingModal);
        if (existingInstance) {
            existingInstance.dispose();
        }
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('customerModal'));
    modal.show();
    
    setupFormValidation('customerForm');
}

async function saveCustomerFromAppointment() {
    const form = document.getElementById('customerForm');
    const saveBtn = document.querySelector('[onclick="saveCustomerFromAppointment()"]');
    const spinner = document.getElementById('saveCustomerSpinner');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    saveBtn.disabled = true;
    spinner.classList.remove('d-none');
    
    try {
        const customerData = {
            name: document.getElementById('customerName').value,
            phone: document.getElementById('customerPhone').value,
            email: document.getElementById('customerEmail').value || null,
            date_of_birth: document.getElementById('customerDOB').value || null,
            anniversary: document.getElementById('customerAnniversary').value || null,
            allergies: document.getElementById('customerAllergies').value || null,
            preferences: document.getElementById('customerPreferences').value || null
        };
        
        const customer = await API.createCustomer(customerData);
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('customerModal'));
        modal.hide();
        
        showToast('Customer created successfully!', 'success');
        
        // Add to customersData and select in appointment form
        customersData.push(customer);
        selectCustomer(customer.id, customer.name, customer.phone);
        
    } catch (error) {
        console.error('Error saving customer:', error);
        showToast('Error creating customer: ' + error.message, 'error');
    } finally {
        saveBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}

function updateServiceDetails() {
    const select = document.getElementById('serviceId');
    const option = select.options[select.selectedIndex];
    
    if (option.value) {
        const duration = option.getAttribute('data-duration');
        const price = option.getAttribute('data-price');
        
        document.getElementById('serviceDuration').textContent = `Duration: ${duration} min | `;
        document.getElementById('servicePrice').textContent = `Price: ${formatCurrency(price)}`;
        
        // Show base price in token field
        document.getElementById('serviceBasePrice').textContent = `Base service price: ${formatCurrency(price)}`;
    } else {
        document.getElementById('serviceDuration').textContent = '';
        document.getElementById('servicePrice').textContent = '';
        document.getElementById('serviceBasePrice').textContent = 'Service base price will show here';
    }
}

async function loadAppointmentsList() {
    const appointmentsList = document.getElementById('appointmentsList');
    
    try {
        const params = { date: selectedDate };
        const staffFilter = document.getElementById('filterStaff')?.value;
        const statusFilter = document.getElementById('filterStatus')?.value;
        
        if (staffFilter) params.staff_id = staffFilter;
        if (statusFilter) params.status = statusFilter;
        
        appointmentsData = await API.getAppointments(params);
        
        if (appointmentsData.length === 0) {
            appointmentsList.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-calendar-x" style="font-size: 3rem;"></i>
                    <p class="mt-3">No appointments found for this date</p>
                </div>
            `;
            return;
        }
        
        // Sort by time
        appointmentsData.sort((a, b) => new Date(a.appt_datetime) - new Date(b.appt_datetime));
        
        appointmentsList.innerHTML = `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>Customer</th>
                            <th>Service</th>
                            <th>Staff</th>
                            <th>Duration</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appointmentsData.map(appt => `
                            <tr>
                                <td><strong>${formatDateTime(appt.appt_datetime, 'hh:mm A')}</strong></td>
                                <td>
                                    ${sanitizeHTML(appt.customer_name)}<br>
                                    <small class="text-muted">${appt.customer_phone}</small>
                                </td>
                                <td>${sanitizeHTML(appt.service_name)}</td>
                                <td>${sanitizeHTML(appt.staff_name)}</td>
                                <td>${appt.duration_min} min</td>
                                <td>${getStatusBadge(appt.status)}</td>
                                <td>
                                    <div class="btn-group btn-group-sm">
                                        ${appt.status === 'booked' ? `
                                            <!-- Booked: Check In or No Show options -->
                                            <button class="btn btn-success btn-icon" 
                                                    onclick="updateStatus(${appt.id}, 'checked_in')"
                                                    ${new Date() < new Date(appt.appt_datetime) ? 'disabled title="Wait for appointment time"' : 'title="Check In"'}
                                                    >
                                                <i class="bi bi-check-circle"></i>
                                            </button>
                                            <button class="btn btn-warning btn-icon" 
                                                    onclick="updateStatus(${appt.id}, 'cancelled')"
                                                    title="Mark as Cancelled">
                                                <i class="bi bi-x-circle"></i>
                                            </button>
                                        ` : ''}
                                        ${appt.status === 'checked_in' ? `
                                            <!-- Checked In: Only Proceed to Billing -->
                                            <button class="btn btn-primary btn-icon" 
                                                    onclick="proceedToBilling(${appt.id})"
                                                    title="Proceed to Billing">
                                                <i class="bi bi-receipt"></i>
                                            </button>
                                        ` : ''}
                                        <!-- No Show or Cancelled or Completed: No actions -->
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading appointments:', error);
        appointmentsList.innerHTML = `
            <div class="alert alert-danger">
                <i class="bi bi-exclamation-triangle"></i> Error loading appointments: ${error.message}
            </div>
        `;
    }
}

function showNewAppointmentModal() {
    document.getElementById('modalTitle').textContent = 'New Appointment';
    document.getElementById('appointmentForm').reset();
    document.getElementById('appointmentId').value = '';
    document.getElementById('statusGroup').style.display = 'none';
    document.getElementById('apptDate').value = selectedDate;
    document.getElementById('customerId').value = '';
    document.getElementById('customerSearch').value = '';
    
    // Enable date and time fields for new appointment
    document.getElementById('apptDate').disabled = false;
    document.getElementById('apptTime').disabled = false;
    
    // Set minimum date to today (prevent selecting past dates)
    const today = getToday();
    document.getElementById('apptDate').min = today;
    
    // Set maximum date to 90 days from now
    const maxDate = moment().add(90, 'days').format('YYYY-MM-DD');
    document.getElementById('apptDate').max = maxDate;
    
    const modal = new bootstrap.Modal(document.getElementById('appointmentModal'));
    modal.show();
}


async function saveAppointment() {
    const form = document.getElementById('appointmentForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const appointmentId = document.getElementById('appointmentId').value;
    const customerId = document.getElementById('customerId').value;
    
    if (!customerId) {
        showToast('Please select a customer', 'warning');
        return;
    }
    
    const apptDate = document.getElementById('apptDate').value;
    const apptTime = document.getElementById('apptTime').value;
    const apptDatetime = new Date(apptDate + 'T' + apptTime);
    const now = new Date();
    
    // Validate: Appointment cannot be in the past (for new appointments)
    if (!appointmentId && apptDatetime <= now) {
        showToast('Cannot create appointment for past date/time. Please select a future date and time.', 'warning');
        return;
    }
    
    // Validate: Appointment cannot be more than 90 days in the future
    const maxFutureDate = new Date();
    maxFutureDate.setDate(maxFutureDate.getDate() + 90);
    if (apptDatetime > maxFutureDate) {
        showToast('Cannot book appointment more than 90 days in the future', 'warning');
        return;
    }
    
    // Validate: Time should be between 9 AM and 10 PM (9:00 - 22:00)
    const hours = apptDatetime.getHours();
    if (hours < 9 || hours >= 22) {
        showToast('Appointments can only be booked between 9:00 AM and 10:00 PM', 'warning');
        return;
    }
    
    const data = {
        customer_id: parseInt(customerId),
        service_id: parseInt(document.getElementById('serviceId').value),
        staff_id: parseInt(document.getElementById('staffId').value),
        appt_datetime: apptDate + 'T' + apptTime
    };
    
    if (appointmentId) {
        data.status = document.getElementById('apptStatus').value;
    }
    
    try {
        showLoading();
        
        if (appointmentId) {
            await API.updateAppointment(appointmentId, data);
            showToast('Appointment updated successfully', 'success');
        } else {
            await API.createAppointment(data);
            showToast('Appointment created successfully', 'success');
        }
        
        bootstrap.Modal.getInstance(document.getElementById('appointmentModal')).hide();
        await loadAppointmentsList();
    } catch (error) {
        showToast('Error saving appointment: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function updateStatus(id, status) {
    try {
        showLoading();
        
        // Use special check-in endpoint for check_in status
        if (status === 'checked_in') {
            await API.checkInAppointment(id);
        } else {
            await API.updateAppointmentStatus(id, status);
        }
        
        showToast('Status updated successfully', 'success');
        await loadAppointmentsList();
    } catch (error) {
        showToast('Error updating status: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}


function proceedToBilling(appointmentId) {
    // Find appointment to check if time has passed
    const appointment = appointmentsData?.find(a => a.id === appointmentId);
    
    if (!appointment) {
        showToast('Appointment not found', 'error');
        return;
    }
    
    // Check if appointment time has passed
    const apptDateTime = new Date(appointment.appt_datetime);
    const now = new Date();
    
    if (now < apptDateTime) {
        showToast(`Cannot create billing before appointment time (${new Date(appointment.appt_datetime).toLocaleString()}). Please wait for the appointment time.`, 'warning');
        return;
    }
    
    // Store appointment ID in session and open billing page
    sessionStorage.setItem('billingAppointmentId', appointmentId);
    
    // Switch to billing page with proper navbar update
    showPage('billing');
}

function setDefaultDateRange() {
    const today = getToday();
    document.getElementById('filterFromDate').value = today;
    document.getElementById('filterToDate').value = today;
    document.getElementById('filterFromTime').value = '';
    document.getElementById('filterToTime').value = '';
    applyFilters();
}

function clearAllFilters() {
    // Reset to today's data
    const today = getToday();
    document.getElementById('filterFromDate').value = today;
    document.getElementById('filterToDate').value = today;
    document.getElementById('filterFromTime').value = '';
    document.getElementById('filterToTime').value = '';
    document.getElementById('filterStaff').value = '';
    document.getElementById('filterStatus').value = '';
    
    // Apply filters with today's date
    applyFilters();
}

async function applyFilters() {
    try {
        const fromDate = document.getElementById('filterFromDate').value;
        const toDate = document.getElementById('filterToDate').value;
        const fromTime = document.getElementById('filterFromTime').value;
        const toTime = document.getElementById('filterToTime').value;
        const staffId = document.getElementById('filterStaff').value;
        const status = document.getElementById('filterStatus').value;
        
        // Validate date range if both dates are specified
        if (fromDate && toDate && fromDate > toDate) {
            showToast('From date cannot be after To date', 'warning');
            return;
        }
        
        // Validate time range if both times are specified
        if (fromTime && toTime && fromTime > toTime) {
            showToast('From time cannot be after To time', 'warning');
            return;
        }
        
        // Build query params - only include params that have values
        let params = {};
        if (fromDate) params.start_date = fromDate;
        if (toDate) params.end_date = toDate;
        if (staffId) params.staff_id = staffId;
        if (status) params.status = status;
        
        // If no date filters, default to all appointments
        // (backend will return all appointments if no date params provided)
        
        // Fetch appointments with filters
        const response = await API.getAppointments(params);
        
        // Apply time filters on frontend if specified
        let filtered = response;
        if (fromTime || toTime) {
            filtered = response.filter(appt => {
                const apptTime = moment(appt.appt_datetime).format('HH:mm');
                
                if (fromTime && apptTime < fromTime) return false;
                if (toTime && apptTime > toTime) return false;
                
                return true;
            });
        }
        
        // Update appointmentsList
        renderFilteredAppointments(filtered);
    } catch (error) {
        showToast('Error applying filters: ' + error.message, 'error');
    }
}

function renderFilteredAppointments(appointments) {
    const appointmentsList = document.getElementById('appointmentsList');
    
    if (appointments.length === 0) {
        appointmentsList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-calendar-x" style="font-size: 3rem;"></i>
                <p class="mt-3">No appointments found matching the filters</p>
            </div>
        `;
        return;
    }
    
    appointmentsList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover" id="appointmentsTable">
                <thead>
                    <tr>
                        <th>Date & Time</th>
                        <th>Customer</th>
                        <th>Service</th>
                        <th>Staff</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointments.map(appt => {
                        const apptDateTime = moment(appt.appt_datetime);
                        const now = moment();
                        const isPastTime = apptDateTime.isBefore(now);
                        
                        return `
                            <tr class="${isPastTime && appt.status === 'booked' ? 'table-warning' : ''}">
                                <td>
                                    <strong>${apptDateTime.format('DD MMM YYYY')}</strong><br>
                                    <small>${apptDateTime.format('HH:mm')}</small>
                                </td>
                                <td>${sanitizeHTML(appt.customer_name)}</td>
                                <td>${sanitizeHTML(appt.service_name)}</td>
                                <td>${sanitizeHTML(appt.staff_name)}</td>
                                <td>
                                    <span class="badge ${getStatusBadgeClass(appt.status)}">${appt.status.toUpperCase().replace('_', ' ')}</span>
                                </td>
                                <td>
                                    <div class="btn-group btn-group-sm">
                                        ${appt.status === 'booked' ? `
                                            <button class="btn btn-success btn-icon" onclick="updateStatus(${appt.id}, 'checked_in')" title="Check In">
                                                <i class="bi bi-check-circle"></i>
                                            </button>
                                        ` : ''}
                                        ${appt.status === 'checked_in' ? `
                                            <button class="btn btn-info btn-icon" onclick="proceedToBilling(${appt.id})" title="Proceed to Billing">
                                                <i class="bi bi-receipt"></i>
                                            </button>
                                        ` : ''}
                                        ${isPastTime && appt.status === 'booked' ? `
                                            <button class="btn btn-warning btn-icon" onclick="updateStatus(${appt.id}, 'cancelled')" title="Mark as Cancelled">
                                                <i class="bi bi-x-circle"></i>
                                            </button>
                                        ` : ''}
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function getStatusBadgeClass(status) {
    switch(status) {
        case 'booked': return 'bg-primary';
        case 'checked_in': return 'bg-info';
        case 'completed': return 'bg-success';
        case 'cancelled': return 'bg-danger';
        default: return 'bg-secondary';
    }
}

// Initialize filters on page load
async function initializeAppointmentFilters() {
    // Set default date range to today
    setDefaultDateRange();
    
    // Load staff list for filter dropdown
    try {
        const staff = await API.getStaff();
        const staffSelect = document.getElementById('filterStaff');
        staff.forEach(s => {
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = s.name;
            staffSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading staff:', error);
    }
}
