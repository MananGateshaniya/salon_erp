// Customer Management Module

window.customersData = window.customersData || [];

async function loadCustomers() {
    const mainContent = document.getElementById('mainContent');
    
    mainContent.innerHTML = `
        <div class="row mb-4 fade-in">
            <div class="col">
                <h2 class="text-gradient">
                    <i class="bi bi-person-hearts interactive-icon"></i> Customer Management
                </h2>
                <p class="text-muted">Manage your customer database</p>
            </div>
            <div class="col-auto">
                <button class="btn btn-primary hover-scale" onclick="showAddCustomerModal()">
                    <i class="bi bi-person-plus"></i> Add Customer
                </button>
            </div>
        </div>

        <div class="row mb-3">
            <div class="col-md-12 text-end">
                <div class="btn-group">
                    <button class="btn btn-outline-primary" onclick="exportCustomersData()">
                        <i class="bi bi-download"></i> Export
                    </button>
                    <button class="btn btn-outline-success" onclick="loadCustomers()">
                        <i class="bi bi-arrow-clockwise"></i> Refresh
                    </button>
                </div>
            </div>
        </div>

        <!-- Advanced Filters -->
        <div class="card mb-3">
            <div class="card-body">
                <div class="row g-3">
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-person"></i> Filter by Name</label>
                        <input type="text" class="form-control" id="filterName" placeholder="Enter name...">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-envelope"></i> Filter by Email</label>
                        <input type="text" class="form-control" id="filterEmail" placeholder="Enter email...">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-telephone"></i> Filter by Contact</label>
                        <input type="text" class="form-control" id="filterContact" placeholder="Enter phone...">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-calendar"></i> Joined After</label>
                        <input type="date" class="form-control" id="filterJoinedDate">
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-12 text-center">
                        <button class="btn btn-sm btn-primary" onclick="applyCustomerFilters()">
                            <i class="bi bi-funnel"></i> Apply Filters
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="clearCustomerFilters()">
                            <i class="bi bi-x-circle"></i> Clear Filters
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div class="card shadow-soft">
            <div class="card-header">
                <div class="row align-items-center">
                    <div class="col">
                        <h5 class="mb-0">
                            <i class="bi bi-people-fill"></i> All Customers
                        </h5>
                    </div>
                    <div class="col-auto">
                        <small class="text-muted" id="customerCount">Loading...</small>
                    </div>
                </div>
            </div>
            <div class="card-body p-0">
                <div id="customersList">
                    <div class="text-center py-5">
                        <div class="loading-spinner"></div>
                        <p class="text-muted mt-3">Loading customers...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    try {
        window.customersData = await API.getCustomers();
        renderCustomersList();
    } catch (error) {
        console.error('Error loading customers:', error);
        showToast('Error loading customers: ' + error.message, 'error');
        document.getElementById('customersList').innerHTML = `
            <div class="text-center py-5 text-danger">
                <i class="bi bi-exclamation-circle fs-1 d-block mb-3"></i>
                <h5>Error Loading Customers</h5>
                <p class="mb-3">${error.message}</p>
                <button class="btn btn-primary" onclick="loadCustomers()">
                    <i class="bi bi-arrow-clockwise"></i> Try Again
                </button>
            </div>
        `;
    }
}

function renderCustomersList() {
    const customersList = document.getElementById('customersList');
    const customerCount = document.getElementById('customerCount');
    
    // Filter to show only active customers (is_active = true)
    const activeCustomers = window.customersData.filter(c => c.is_active);
    
    if (activeCustomers.length === 0) {
        customersList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-people" style="font-size: 4rem; opacity: 0.3;"></i>
                <h5 class="mt-3">No Customers Found</h5>
                <p class="mb-3">Get started by adding your first customer</p>
                <button class="btn btn-primary" onclick="showAddCustomerModal()">
                    <i class="bi bi-person-plus"></i> Add Customer
                </button>
            </div>
        `;
        customerCount.textContent = '0 customers';
        return;
    }
    
    customerCount.textContent = `${activeCustomers.length} customer${activeCustomers.length !== 1 ? 's' : ''}`;
    
    customersList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover mb-0" id="customersTable">
                <thead>
                    <tr>
                        <th><i class="bi bi-person"></i> Name</th>
                        <th><i class="bi bi-telephone"></i> Contact</th>
                        <th><i class="bi bi-envelope"></i> Email</th>
                        <th><i class="bi bi-calendar"></i> Joined</th>
                        <th><i class="bi bi-gear"></i> Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${activeCustomers.map(customer => `
                        <tr class="fade-in">
                            <td>
                                <div class="d-flex align-items-center">
                                    <div class="avatar-circle bg-success text-white me-3">
                                        ${customer.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>${sanitizeHTML(customer.name)}</strong>
                                        ${customer.preferences ? `<br><small class="text-muted">${sanitizeHTML(customer.preferences)}</small>` : ''}
                                    </div>
                                </div>
                            </td>
                            <td>
                                <a href="tel:${customer.phone}" class="text-decoration-none">
                                    <i class="bi bi-telephone"></i> ${customer.phone}
                                </a>
                            </td>
                            <td>
                                ${customer.email ? `<a href="mailto:${customer.email}" class="text-decoration-none">${customer.email}</a>` : '<span class="text-muted">-</span>'}
                            </td>
                            <td>${formatDate(customer.created_at, 'DD MMM YYYY')}</td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-info" onclick="viewCustomerDetails(${customer.id})" 
                                            title="View Details" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    <button class="btn btn-outline-primary" onclick="editCustomer(${customer.id})" 
                                            title="Edit Customer" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn btn-outline-danger" onclick="confirmDeleteCustomer(${customer.id})" 
                                            title="Delete Customer" data-bs-toggle="tooltip">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    initTooltips();
}

// Apply customer filters - Only show active customers
function applyCustomerFilters() {
    const nameFilter = document.getElementById('filterName')?.value.toLowerCase().trim() || '';
    const emailFilter = document.getElementById('filterEmail')?.value.toLowerCase().trim() || '';
    const contactFilter = document.getElementById('filterContact')?.value.toLowerCase().trim() || '';
    const joinedDateFilter = document.getElementById('filterJoinedDate')?.value || '';
    
    // Filter the customer data - only is_active = true
    const filteredData = window.customersData.filter(customer => {
        // Only show active customers
        if (!customer.is_active) {
            return false;
        }
        
        // Name filter
        if (nameFilter && !customer.name.toLowerCase().includes(nameFilter)) {
            return false;
        }
        
        // Email filter
        if (emailFilter && !customer.email?.toLowerCase().includes(emailFilter)) {
            return false;
        }
        
        // Contact filter
        if (contactFilter && !customer.phone?.toLowerCase().includes(contactFilter)) {
            return false;
        }
        
        // Joined Date filter - show customers who joined after this date
        if (joinedDateFilter) {
            const filterDate = new Date(joinedDateFilter);
            const customerDate = new Date(customer.created_at);
            if (customerDate < filterDate) {
                return false;
            }
        }
        
        return true;
    });
    
    // Display filtered results
    displayFilteredCustomers(filteredData);
}

// Display filtered customer results
function displayFilteredCustomers(filteredData) {
    const customersList = document.getElementById('customersList');
    const customerCount = document.getElementById('customerCount');
    
    if (!filteredData || filteredData.length === 0) {
        customersList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-search" style="font-size: 3rem; opacity: 0.3;"></i>
                <h5 class="mt-3">No Customers Match Your Filters</h5>
                <p class="mb-3">Try adjusting your filter criteria</p>
                <button class="btn btn-primary" onclick="clearCustomerFilters()">
                    <i class="bi bi-x-circle"></i> Clear Filters
                </button>
            </div>
        `;
        customerCount.textContent = '0 customers';
        return;
    }
    
    customerCount.textContent = `${filteredData.length} customer${filteredData.length !== 1 ? 's' : ''}`;
    
    customersList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover mb-0" id="customersTable">
                <thead>
                    <tr>
                        <th><i class="bi bi-person"></i> Name</th>
                        <th><i class="bi bi-telephone"></i> Contact</th>
                        <th><i class="bi bi-envelope"></i> Email</th>
                        <th><i class="bi bi-calendar"></i> Joined</th>
                        <th><i class="bi bi-gear"></i> Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredData.map(customer => `
                        <tr class="fade-in">
                            <td>
                                <div class="d-flex align-items-center">
                                    <div class="avatar-circle bg-success text-white me-3">
                                        ${customer.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>${sanitizeHTML(customer.name)}</strong>
                                        ${customer.preferences ? `<br><small class="text-muted">${sanitizeHTML(customer.preferences)}</small>` : ''}
                                    </div>
                                </div>
                            </td>
                            <td>
                                <a href="tel:${customer.phone}" class="text-decoration-none">
                                    <i class="bi bi-telephone"></i> ${customer.phone}
                                </a>
                            </td>
                            <td>
                                ${customer.email ? `<a href="mailto:${customer.email}" class="text-decoration-none">${customer.email}</a>` : '<span class="text-muted">-</span>'}
                            </td>
                            <td>${formatDate(customer.created_at, 'DD MMM YYYY')}</td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-info" onclick="viewCustomerDetails(${customer.id})" 
                                            title="View Details" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    <button class="btn btn-outline-primary" onclick="editCustomer(${customer.id})" 
                                            title="Edit Customer" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn btn-outline-danger" onclick="confirmDeleteCustomer(${customer.id})" 
                                            title="Delete Customer" data-bs-toggle="tooltip">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    initTooltips();
}

// Clear all customer filters
function clearCustomerFilters() {
    document.getElementById('filterName').value = '';
    document.getElementById('filterEmail').value = '';
    document.getElementById('filterContact').value = '';
    document.getElementById('filterJoinedDate').value = '';
    
    // Restore full customer list
    renderCustomersList();
}

function showAddCustomerModal() {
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
                        <button type="button" class="btn btn-primary" onclick="saveCustomer()">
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
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('customerModal'));
    modal.show();
    
    setupFormValidation('customerForm');
}

async function saveCustomer() {
    const form = document.getElementById('customerForm');
    const saveBtn = document.querySelector('[onclick="saveCustomer()"]');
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
        
        await API.createCustomer(customerData);
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('customerModal'));
        modal.hide();
        
        showToast('Customer added successfully!', 'success');
        loadCustomers();
        
    } catch (error) {
        console.error('Error saving customer:', error);
        showToast('Error adding customer: ' + error.message, 'error');
    } finally {
        saveBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}

function editCustomer(id) {
    const customer = window.customersData.find(c => c.id === id);
    if (!customer) return;
    
    const modalHtml = `
        <div class="modal fade" id="editCustomerModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-gear"></i> Edit Customer
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="editCustomerForm">
                            <input type="hidden" id="editCustomerId" value="${customer.id}">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="text" class="form-control" id="editCustomerName" value="${customer.name}" required>
                                        <label for="editCustomerName"><i class="bi bi-person"></i> Full Name *</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="tel" class="form-control" id="editCustomerPhone" value="${customer.phone}" required>
                                        <label for="editCustomerPhone"><i class="bi bi-telephone"></i> Phone Number *</label>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="email" class="form-control" id="editCustomerEmail" value="${customer.email || ''}">
                                        <label for="editCustomerEmail"><i class="bi bi-envelope"></i> Email</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="date" class="form-control" id="editCustomerDOB" value="${customer.date_of_birth || ''}">
                                        <label for="editCustomerDOB"><i class="bi bi-calendar"></i> Date of Birth</label>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="date" class="form-control" id="editCustomerAnniversary" value="${customer.anniversary || ''}">
                                        <label for="editCustomerAnniversary"><i class="bi bi-heart"></i> Anniversary</label>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-exclamation-triangle"></i> Allergies</label>
                                <textarea class="form-control" id="editCustomerAllergies" rows="2">${customer.allergies || ''}</textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-heart-fill"></i> Preferences</label>
                                <textarea class="form-control" id="editCustomerPreferences" rows="2">${customer.preferences || ''}</textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn btn-primary" onclick="updateCustomer()">
                            <span class="spinner-border spinner-border-sm me-2 d-none" id="updateCustomerSpinner"></span>
                            <i class="bi bi-check-circle"></i> Update Customer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingModal = document.getElementById('editCustomerModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('editCustomerModal'));
    modal.show();
    
    setupFormValidation('editCustomerForm');
}

async function updateCustomer() {
    const form = document.getElementById('editCustomerForm');
    const updateBtn = document.querySelector('[onclick="updateCustomer()"]');
    const spinner = document.getElementById('updateCustomerSpinner');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    updateBtn.disabled = true;
    spinner.classList.remove('d-none');
    
    try {
        const id = document.getElementById('editCustomerId').value;
        const customerData = {
            name: document.getElementById('editCustomerName').value,
            phone: document.getElementById('editCustomerPhone').value,
            email: document.getElementById('editCustomerEmail').value || null,
            date_of_birth: document.getElementById('editCustomerDOB').value || null,
            anniversary: document.getElementById('editCustomerAnniversary').value || null,
            allergies: document.getElementById('editCustomerAllergies').value || null,
            preferences: document.getElementById('editCustomerPreferences').value || null
        };
        
        await API.updateCustomer(id, customerData);
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('editCustomerModal'));
        modal.hide();
        
        showToast('Customer updated successfully!', 'success');
        loadCustomers();
        
    } catch (error) {
        console.error('Error updating customer:', error);
        showToast('Error updating customer: ' + error.message, 'error');
    } finally {
        updateBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}

function viewCustomerDetails(id) {
    const customer = window.customersData.find(c => c.id === id);
    if (!customer) return;
    
    const modalHtml = `
        <div class="modal fade" id="customerDetailsModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-circle"></i> Customer Details
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-4 text-center mb-4">
                                <div class="avatar-circle bg-success text-white mx-auto mb-3" 
                                     style="width: 80px; height: 80px; line-height: 80px; font-size: 2rem;">
                                    ${customer.name.charAt(0).toUpperCase()}
                                </div>
                                <h4>${sanitizeHTML(customer.name)}</h4>
                            </div>
                            <div class="col-md-8">
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Phone:</strong></div>
                                    <div class="col-sm-8">${customer.phone}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Email:</strong></div>
                                    <div class="col-sm-8">${customer.email || 'Not provided'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Date of Birth:</strong></div>
                                    <div class="col-sm-8">${customer.date_of_birth ? formatDate(customer.date_of_birth, 'DD MMM YYYY') : 'Not provided'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Anniversary:</strong></div>
                                    <div class="col-sm-8">${customer.anniversary ? formatDate(customer.anniversary, 'DD MMM YYYY') : 'Not provided'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Allergies:</strong></div>
                                    <div class="col-sm-8">${customer.allergies || 'None'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Preferences:</strong></div>
                                    <div class="col-sm-8">${customer.preferences || 'None'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Member Since:</strong></div>
                                    <div class="col-sm-8">${formatDate(customer.created_at, 'DD MMM YYYY')}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Close
                        </button>
                        <button type="button" class="btn btn-primary" onclick="editCustomer(${customer.id}); bootstrap.Modal.getInstance(document.getElementById('customerDetailsModal')).hide();">
                            <i class="bi bi-pencil"></i> Edit Customer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingModal = document.getElementById('customerDetailsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('customerDetailsModal'));
    modal.show();
}

function confirmDeleteCustomer(id) {
    const customer = window.customersData.find(c => c.id === id);
    if (!customer) return;
    
    showConfirmModal(
        'Delete Customer',
        `Are you sure you want to delete "${customer.name}"? This action cannot be undone.`,
        () => deleteCustomer(id),
        'Delete',
        'btn-danger'
    );
}

async function deleteCustomer(id) {
    try {
        showLoading('Deleting customer...');
        await API.deleteCustomer(id);
        showToast('Customer deleted successfully!', 'success');
        loadCustomers();
    } catch (error) {
        console.error('Error deleting customer:', error);
        showToast('Error deleting customer: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function exportCustomersData() {
    if (!window.customersData || window.customersData.length === 0) {
        showToast('No data to export', 'warning');
        return;
    }
    
    // Store export data for confirmation
    window.pendingExport = {
        data: window.customersData.map(customer => ({
            Name: customer.name,
            Phone: customer.phone,
            Email: customer.email || '',
            'Date of Birth': customer.date_of_birth || '',
            Anniversary: customer.anniversary || '',
            Allergies: customer.allergies || '',
            Preferences: customer.preferences || '',
            'Joined Date': customer.created_at ? formatDate(customer.created_at, 'DD/MM/YYYY') : ''
        })),
        filename: 'customers'
    };
    
    document.getElementById('exportFileName').textContent = 'File: customers.csv';
    const modal = new bootstrap.Modal(document.getElementById('exportConfirmModal'));
    modal.show();
}
