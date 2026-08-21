// Services Management Module

window.servicesData = window.servicesData || [];

async function loadServices() {
    // Check permissions - Admin only
    if (!isAdmin()) {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="alert alert-warning fade-in text-center">
                <i class="bi bi-shield-exclamation fs-1 d-block mb-3"></i>
                <h4>Access Restricted</h4>
                <p class="mb-0">You don't have permission to manage services.</p>
            </div>
        `;
        return;
    }

    const mainContent = document.getElementById('mainContent');
    
    mainContent.innerHTML = `
        <div class="row mb-4 fade-in">
            <div class="col">
                <h2 class="text-gradient">
                    <i class="bi bi-brush interactive-icon"></i> Services Management
                </h2>
                <p class="text-muted">Manage salon services, pricing, and categories</p>
            </div>
            <div class="col-auto">
                <button class="btn btn-primary hover-scale" onclick="showAddServiceModal()">
                    <i class="bi bi-plus-circle"></i> Add Service
                </button>
            </div>
        </div>

        <div class="row mb-3">
            <div class="col-md-12 text-end">
                <div class="btn-group">
                    <button class="btn btn-outline-primary" onclick="exportServicesData()">
                        <i class="bi bi-download"></i> Export
                    </button>
                    <button class="btn btn-outline-success" onclick="loadServices()">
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
                        <label class="form-label"><i class="bi bi-brush"></i> Filter by Name</label>
                        <input type="text" class="form-control" id="filterServiceName" placeholder="Enter service name...">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-list"></i> Filter by Category</label>
                        <select class="form-select" id="filterCategory">
                            <option value="">All Categories</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-toggle-on"></i> Filter by Status</label>
                        <select class="form-select" id="filterServiceStatus">
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-tag"></i> Filter by Price Range</label>
                        <input type="number" class="form-control" id="filterPrice" placeholder="Max price...">
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-12 text-center">
                        <button class="btn btn-sm btn-primary" onclick="applyServiceFilters()">
                            <i class="bi bi-funnel"></i> Apply Filters
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="clearServiceFilters()">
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
                            <i class="bi bi-grid-fill"></i> All Services
                        </h5>
                    </div>
                    <div class="col-auto">
                        <small class="text-muted" id="serviceCount">Loading...</small>
                    </div>
                </div>
            </div>
            <div class="card-body p-0">
                <div id="servicesList">
                    <div class="text-center py-5">
                        <div class="loading-spinner"></div>
                        <p class="text-muted mt-3">Loading services...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    try {
        window.servicesData = await API.getServices();
        renderServicesList();
        populateServiceCategories();
    } catch (error) {
        console.error('Error loading services:', error);
        showToast('Error loading services: ' + error.message, 'error');
        document.getElementById('servicesList').innerHTML = `
            <div class="text-center py-5 text-danger">
                <i class="bi bi-exclamation-circle fs-1 d-block mb-3"></i>
                <h5>Error Loading Services</h5>
                <p class="mb-3">${error.message}</p>
                <button class="btn btn-primary" onclick="loadServices()">
                    <i class="bi bi-arrow-clockwise"></i> Try Again
                </button>
            </div>
        `;
    }
}

function renderServicesList() {
    const servicesList = document.getElementById('servicesList');
    const serviceCount = document.getElementById('serviceCount');
    
    if (!window.servicesData || window.servicesData.length === 0) {
        servicesList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-brush" style="font-size: 4rem; opacity: 0.3;"></i>
                <h5 class="mt-3">No Services Found</h5>
                <p class="mb-3">Get started by adding your first service</p>
                <button class="btn btn-primary" onclick="showAddServiceModal()">
                    <i class="bi bi-plus-circle"></i> Add Service
                </button>
            </div>
        `;
        serviceCount.textContent = '0 services';
        return;
    }
    
    serviceCount.textContent = `${window.servicesData.length} service${window.servicesData.length !== 1 ? 's' : ''}`;
    
    // Group services by category
    const grouped = {};
    window.servicesData.forEach(service => {
        const category = service.category || 'Other';
        if (!grouped[category]) grouped[category] = [];
        grouped[category].push(service);
    });
    
    servicesList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover mb-0" id="servicesTable">
                <thead>
                    <tr>
                        <th><i class="bi bi-scissors"></i> Service Name</th>
                        <th><i class="bi bi-tag"></i> Category</th>
                        <th><i class="bi bi-clock"></i> Duration</th>
                        <th><i class="bi bi-currency-rupee"></i> Price</th>
                        <th><i class="bi bi-toggle-on"></i> Status</th>
                        <th><i class="bi bi-gear"></i> Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${window.servicesData.map(service => `
                        <tr class="fade-in">
                            <td>
                                <div class="d-flex align-items-center">
                                    <div class="avatar-circle bg-info text-white me-3">
                                        <i class="bi bi-scissors"></i>
                                    </div>
                                    <strong>${sanitizeHTML(service.name)}</strong>
                                </div>
                            </td>
                            <td>
                                <span class="badge bg-light text-dark">
                                    ${sanitizeHTML(service.category || 'Other')}
                                </span>
                            </td>
                            <td>
                                <i class="bi bi-clock"></i> ${service.duration_min} min
                            </td>
                            <td>
                                <strong>${formatCurrency(service.price)}</strong>
                            </td>
                            <td>
                                ${service.active ? 
                                    '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Active</span>' : 
                                    '<span class="badge bg-secondary"><i class="bi bi-pause-circle"></i> Inactive</span>'
                                }
                            </td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-primary" onclick="editService(${service.id})" 
                                            title="Edit Service" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn btn-outline-danger" onclick="confirmDeleteService(${service.id})" 
                                            title="Delete Service" data-bs-toggle="tooltip">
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

function showAddServiceModal() {
    const modalHtml = `
        <div class="modal fade" id="serviceModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-plus-circle"></i> Add New Service
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="serviceForm">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="text" class="form-control" id="serviceName" placeholder="Service Name" required>
                                        <label for="serviceName"><i class="bi bi-scissors"></i> Service Name *</label>
                                        <div class="invalid-feedback">Service name is required</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <select class="form-select" id="serviceCategory" required>
                                            <option value="">Select Category</option>
                                            <option value="Hair">Hair</option>
                                            <option value="Skin">Skin</option>
                                            <option value="Nails">Nails</option>
                                            <option value="Spa">Spa</option>
                                            <option value="Makeup">Makeup</option>
                                            <option value="Bridal">Bridal</option>
                                            <option value="Other">Other</option>
                                        </select>
                                        <label for="serviceCategory"><i class="bi bi-tag"></i> Category *</label>
                                        <div class="invalid-feedback">Category is required</div>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="number" class="form-control" id="serviceDuration" placeholder="Duration" min="5" step="5" required>
                                        <label for="serviceDuration"><i class="bi bi-clock"></i> Duration (minutes) *</label>
                                        <div class="invalid-feedback">Duration is required (minimum 5 minutes)</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="number" class="form-control" id="servicePrice" placeholder="Price" min="0" step="0.01" required>
                                        <label for="servicePrice"><i class="bi bi-currency-rupee"></i> Price (₹) *</label>
                                        <div class="invalid-feedback">Price is required</div>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-file-text"></i> Description (Optional)</label>
                                <textarea class="form-control" id="serviceDescription" rows="3" placeholder="Service description and benefits..."></textarea>
                            </div>
                            <div class="form-check form-switch mb-3">
                                <input class="form-check-input" type="checkbox" id="serviceActive" checked>
                                <label class="form-check-label" for="serviceActive">
                                    Active Service
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn btn-primary" onclick="saveService()">
                            <span class="spinner-border spinner-border-sm me-2 d-none" id="saveServiceSpinner"></span>
                            <i class="bi bi-check-circle"></i> Save Service
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Properly cleanup existing modal
    const existingModal = document.getElementById('serviceModal');
    if (existingModal) {
        const existingInstance = bootstrap.Modal.getInstance(existingModal);
        if (existingInstance) {
            existingInstance.dispose();
        }
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
    modal.show();
    
    setupFormValidation('serviceForm');
    
    // Add event listener for toggle to update label text
    const serviceActiveCheckbox = document.getElementById('serviceActive');
    const serviceActiveLabel = document.querySelector('label[for="serviceActive"]');
    
    function updateServiceLabel() {
        if (serviceActiveCheckbox.checked) {
            serviceActiveLabel.textContent = 'Active Service';
        } else {
            serviceActiveLabel.textContent = 'Inactive Service';
        }
    }
    
    serviceActiveCheckbox.addEventListener('change', updateServiceLabel);
    // Initial update
    updateServiceLabel();
}

async function saveService() {
    const form = document.getElementById('serviceForm');
    const saveBtn = document.querySelector('[onclick="saveService()"]');
    const spinner = document.getElementById('saveServiceSpinner');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    saveBtn.disabled = true;
    spinner.classList.remove('d-none');
    
    try {
        const serviceData = {
            name: document.getElementById('serviceName').value,
            category: document.getElementById('serviceCategory').value,
            duration_min: parseInt(document.getElementById('serviceDuration').value),
            price: parseFloat(document.getElementById('servicePrice').value),
            description: document.getElementById('serviceDescription').value || null,
            active: document.getElementById('serviceActive').checked
        };
        
        await API.createService(serviceData);
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('serviceModal'));
        modal.hide();
        
        showToast('Service added successfully!', 'success');
        loadServices();
        
    } catch (error) {
        console.error('Error saving service:', error);
        showToast('Error adding service: ' + error.message, 'error');
    } finally {
        saveBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}

function editService(id) {
    const service = window.servicesData.find(s => s.id === id);
    if (!service) return;
    
    const modalHtml = `
        <div class="modal fade" id="editServiceModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-pencil-square"></i> Edit Service
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="editServiceForm">
                            <input type="hidden" id="editServiceId" value="${service.id}">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="text" class="form-control" id="editServiceName" value="${service.name}" required>
                                        <label for="editServiceName"><i class="bi bi-scissors"></i> Service Name *</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <select class="form-select" id="editServiceCategory" required>
                                            <option value="">Select Category</option>
                                            <option value="Hair" ${service.category === 'Hair' ? 'selected' : ''}>Hair</option>
                                            <option value="Skin" ${service.category === 'Skin' ? 'selected' : ''}>Skin</option>
                                            <option value="Nails" ${service.category === 'Nails' ? 'selected' : ''}>Nails</option>
                                            <option value="Spa" ${service.category === 'Spa' ? 'selected' : ''}>Spa</option>
                                            <option value="Makeup" ${service.category === 'Makeup' ? 'selected' : ''}>Makeup</option>
                                            <option value="Bridal" ${service.category === 'Bridal' ? 'selected' : ''}>Bridal</option>
                                            <option value="Other" ${service.category === 'Other' ? 'selected' : ''}>Other</option>
                                        </select>
                                        <label for="editServiceCategory"><i class="bi bi-tag"></i> Category *</label>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="number" class="form-control" id="editServiceDuration" value="${service.duration_min}" min="5" step="5" required>
                                        <label for="editServiceDuration"><i class="bi bi-clock"></i> Duration (minutes) *</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="number" class="form-control" id="editServicePrice" value="${service.price}" min="0" step="0.01" required>
                                        <label for="editServicePrice"><i class="bi bi-currency-rupee"></i> Price (₹) *</label>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-file-text"></i> Description</label>
                                <textarea class="form-control" id="editServiceDescription" rows="3">${service.description || ''}</textarea>
                            </div>
                            <div class="form-check form-switch mb-3">
                                <input class="form-check-input" type="checkbox" id="editServiceActive" ${service.active ? 'checked' : ''}>
                                <label class="form-check-label" for="editServiceActive">
                                    Active Service
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn btn-primary" onclick="updateService()">
                            <span class="spinner-border spinner-border-sm me-2 d-none" id="updateServiceSpinner"></span>
                            <i class="bi bi-check-circle"></i> Update Service
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Properly cleanup existing modal
    const existingModal = document.getElementById('editServiceModal');
    if (existingModal) {
        const existingInstance = bootstrap.Modal.getInstance(existingModal);
        if (existingInstance) {
            existingInstance.dispose();
        }
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('editServiceModal'));
    modal.show();
    
    setupFormValidation('editServiceForm');
    
    // Add event listener for toggle to update label text
    const editServiceActiveCheckbox = document.getElementById('editServiceActive');
    const editServiceActiveLabel = document.querySelector('label[for="editServiceActive"]');
    
    function updateEditServiceLabel() {
        if (editServiceActiveCheckbox.checked) {
            editServiceActiveLabel.textContent = 'Active Service';
        } else {
            editServiceActiveLabel.textContent = 'Inactive Service';
        }
    }
    
    editServiceActiveCheckbox.addEventListener('change', updateEditServiceLabel);
    // Initial update
    updateEditServiceLabel();
}

async function updateService() {
    const form = document.getElementById('editServiceForm');
    const updateBtn = document.querySelector('[onclick="updateService()"]');
    const spinner = document.getElementById('updateServiceSpinner');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    updateBtn.disabled = true;
    spinner.classList.remove('d-none');
    
    try {
        const id = document.getElementById('editServiceId').value;
        const serviceData = {
            name: document.getElementById('editServiceName').value,
            category: document.getElementById('editServiceCategory').value,
            duration_min: parseInt(document.getElementById('editServiceDuration').value),
            price: parseFloat(document.getElementById('editServicePrice').value),
            description: document.getElementById('editServiceDescription').value || null,
            active: document.getElementById('editServiceActive').checked
        };
        
        await API.updateService(id, serviceData);
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('editServiceModal'));
        modal.hide();
        
        showToast('Service updated successfully!', 'success');
        loadServices();
        
    } catch (error) {
        console.error('Error updating service:', error);
        showToast('Error updating service: ' + error.message, 'error');
    } finally {
        updateBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}

function confirmDeleteService(id) {
    const service = window.servicesData.find(s => s.id === id);
    if (!service) return;
    
    showConfirmModal(
        'Delete Service',
        `Are you sure you want to delete "${service.name}"? This action cannot be undone.`,
        () => deleteService(id),
        'Delete',
        'btn-danger'
    );
}

async function deleteService(id) {
    try {
        showLoading('Deleting service...');
        await API.deleteService(id);
        showToast('Service deleted successfully!', 'success');
        loadServices();
    } catch (error) {
        console.error('Error deleting service:', error);
        showToast('Error deleting service: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function exportServicesData() {
    if (!window.servicesData || window.servicesData.length === 0) {
        showToast('No data to export', 'warning');
        return;
    }
    
    // Store export data for confirmation
    window.pendingExport = {
        data: window.servicesData.map(service => ({
            'Service Name': service.name,
            Category: service.category || 'Other',
            'Duration (min)': service.duration_min,
            'Price (₹)': service.price,
            Description: service.description || '',
            Status: service.active ? 'Active' : 'Inactive',
            'Created Date': service.created_at ? formatDate(service.created_at, 'DD/MM/YYYY') : ''
        })),
        filename: 'services'
    };
    
    document.getElementById('exportFileName').textContent = 'File: services.csv';
    const modal = new bootstrap.Modal(document.getElementById('exportConfirmModal'));
    modal.show();
}

// Populate service categories dropdown
function populateServiceCategories() {
    const categories = [...new Set(window.servicesData.map(s => s.category || 'Other'))];
    const select = document.getElementById('filterCategory');
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.toLowerCase();
        option.textContent = category;
        select.appendChild(option);
    });
}

// Apply service filters
function applyServiceFilters() {
    const nameFilter = document.getElementById('filterServiceName').value.toLowerCase();
    const categoryFilter = document.getElementById('filterCategory').value.toLowerCase();
    const statusFilter = document.getElementById('filterServiceStatus').value;
    const priceFilter = parseFloat(document.getElementById('filterPrice').value) || null;
    
    // Filter the data
    const filteredData = window.servicesData.filter(service => {
        const matchName = service.name.toLowerCase().includes(nameFilter);
        const matchCategory = !categoryFilter || (service.category || 'Other').toLowerCase() === categoryFilter;
        const matchStatus = !statusFilter || (statusFilter === 'active' ? service.active : !service.active);
        const matchPrice = !priceFilter || service.price <= priceFilter;
        
        return matchName && matchCategory && matchStatus && matchPrice;
    });
    
    // Store filtered data temporarily
    const originalData = window.servicesData;
    window.servicesData = filteredData;
    renderServicesList();
    window.servicesData = originalData;
    
    showToast(`Found ${filteredData.length} service(s)`, 'info');
}

// Clear service filters
function clearServiceFilters() {
    document.getElementById('filterServiceName').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterServiceStatus').value = '';
    document.getElementById('filterPrice').value = '';
    
    renderServicesList();
    showToast('Filters cleared', 'info');
}
