// Staff & Commission Management Module

window.staffData = window.staffData || [];
let selectedStaffId = null;

async function loadStaff() {
    // Check permissions
    if (!isAdmin()) {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="alert alert-warning fade-in text-center">
                <i class="bi bi-shield-exclamation fs-1 d-block mb-3"></i>
                <h4>Access Restricted</h4>
                <p class="mb-0">You don't have permission to view staff management.</p>
            </div>
        `;
        return;
    }

    const mainContent = document.getElementById('mainContent');
    
    mainContent.innerHTML = `
        <div class="row mb-4 fade-in">
            <div class="col">
                <h2 class="text-gradient">
                    <i class="bi bi-people interactive-icon"></i> Staff Management
                </h2>
                <p class="text-muted">Manage your salon staff and their skills</p>
            </div>
            <div class="col-auto">
                <button class="btn btn-primary hover-scale" onclick="showStaffModal()">
                    <i class="bi bi-person-plus"></i> Add Staff Member
                </button>
            </div>
        </div>

        <div class="row mb-3">
            <div class="col-md-12 text-end">
                <div class="btn-group">
                    <button class="btn btn-outline-primary" onclick="exportStaffData()">
                        <i class="bi bi-download"></i> Export
                    </button>
                    <button class="btn btn-outline-success" onclick="loadStaff()">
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
                        <label class="form-label"><i class="bi bi-telephone"></i> Filter by Phone</label>
                        <input type="text" class="form-control" id="filterPhone" placeholder="Enter phone...">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-toggle-on"></i> Filter by Status</label>
                        <select class="form-select" id="filterStatus">
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label"><i class="bi bi-tools"></i> Filter by Skills</label>
                        <select class="form-select" id="filterSkills">
                            <option value="">All Skills</option>
                        </select>
                    </div>
                </div>
                <div class="row g-3 mt-2">
                    <div class="col-12 text-center">
                        <button class="btn btn-sm btn-primary" onclick="applyStaffFilters()">
                            <i class="bi bi-funnel"></i> Apply Filters
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="clearStaffFilters()">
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
                            <i class="bi bi-people-fill"></i> All Staff Members
                        </h5>
                    </div>
                    <div class="col-auto">
                        <small class="text-muted" id="staffCount">Loading...</small>
                    </div>
                </div>
            </div>
            <div class="card-body p-0">
                <div id="staffList">
                    <div class="text-center py-5">
                        <div class="loading-spinner"></div>
                        <p class="text-muted mt-3">Loading staff members...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    try {
        window.staffData = await API.getStaff();
        renderStaffList();
    } catch (error) {
        console.error('Error loading staff:', error);
        showToast('Error loading staff: ' + error.message, 'error');
        document.getElementById('staffList').innerHTML = `
            <div class="text-center py-5 text-danger">
                <i class="bi bi-exclamation-circle fs-1 d-block mb-3"></i>
                <h5>Error Loading Staff</h5>
                <p class="mb-3">${error.message}</p>
                <button class="btn btn-primary" onclick="loadStaff()">
                    <i class="bi bi-arrow-clockwise"></i> Try Again
                </button>
            </div>
        `;
    }
}

function renderStaffList() {
    const staffList = document.getElementById('staffList');
    const staffCount = document.getElementById('staffCount');
    
    if (!window.staffData || window.staffData.length === 0) {
        staffList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-people" style="font-size: 4rem; opacity: 0.3;"></i>
                <h5 class="mt-3">No Staff Members Found</h5>
                <p class="mb-3">Get started by adding your first staff member</p>
                <button class="btn btn-primary" onclick="showStaffModal()">
                    <i class="bi bi-person-plus"></i> Add Staff Member
                </button>
            </div>
        `;
        staffCount.textContent = '0 staff members';
        return;
    }
    
    staffCount.textContent = `${window.staffData.length} staff member${window.staffData.length !== 1 ? 's' : ''}`;
    
    staffList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover mb-0" id="staffTable">
                <thead>
                    <tr>
                        <th><i class="bi bi-person"></i> Name</th>
                        <th><i class="bi bi-telephone"></i> Contact</th>
                        <th><i class="bi bi-tools"></i> Skills</th>
                        <th><i class="bi bi-toggle-on"></i> Status</th>
                        <th><i class="bi bi-gear"></i> Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${window.staffData.map(staff => `
                        <tr class="fade-in">
                            <td>
                                <div class="d-flex align-items-center">
                                    <div class="avatar-circle bg-primary text-white me-3">
                                        ${staff.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>${sanitizeHTML(staff.name)}</strong>
                                        ${staff.email ? `<br><small class="text-muted">${sanitizeHTML(staff.email)}</small>` : ''}
                                    </div>
                                </div>
                            </td>
                            <td>
                                ${staff.phone ? `
                                    <a href="tel:${staff.phone}" class="text-decoration-none">
                                        <i class="bi bi-telephone"></i> ${staff.phone}
                                    </a>
                                ` : '<span class="text-muted">-</span>'}
                            </td>
                            <td>
                                ${staff.skill_tags && staff.skill_tags.length > 0 ? 
                                    staff.skill_tags.map(skill => 
                                        `<span class="badge bg-light text-dark me-1 mb-1">${skill}</span>`
                                    ).join('') 
                                    : '<span class="text-muted">No skills added</span>'
                                }
                            </td>
                            <td>
                                ${staff.active ? 
                                    '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Active</span>' : 
                                    '<span class="badge bg-secondary"><i class="bi bi-pause-circle"></i> Inactive</span>'
                                }
                            </td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-primary" onclick="editStaff(${staff.id})" 
                                            title="Edit Staff" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn btn-outline-info" onclick="viewStaffDetails(${staff.id})" 
                                            title="View Details" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    <button class="btn btn-outline-danger" onclick="confirmDeleteStaff(${staff.id})" 
                                            title="Delete Staff" data-bs-toggle="tooltip">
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
    
    // Initialize tooltips for action buttons
    initTooltips();
    
    // Populate skills filter
    populateSkillsFilter();
}

// Populate skills dropdown in filter
function populateSkillsFilter() {
    const skillsSet = new Set();
    window.staffData.forEach(staff => {
        if (staff.skill_tags && staff.skill_tags.length > 0) {
            staff.skill_tags.forEach(skill => skillsSet.add(skill));
        }
    });
    
    const filterSkills = document.getElementById('filterSkills');
    if (filterSkills) {
        const currentValue = filterSkills.value;
        const skillsArray = Array.from(skillsSet).sort();
        
        // Keep the "All Skills" option and add individual skills
        filterSkills.innerHTML = '<option value="">All Skills</option>';
        skillsArray.forEach(skill => {
            const option = document.createElement('option');
            option.value = skill;
            option.textContent = skill;
            filterSkills.appendChild(option);
        });
        
        // Restore previous selection if it exists
        if (currentValue) {
            filterSkills.value = currentValue;
        }
    }
}

// Apply staff filters
function applyStaffFilters() {
    const nameFilter = document.getElementById('filterName')?.value.toLowerCase().trim() || '';
    const phoneFilter = document.getElementById('filterPhone')?.value.toLowerCase().trim() || '';
    const statusFilter = document.getElementById('filterStatus')?.value || '';
    const skillFilter = document.getElementById('filterSkills')?.value || '';
    
    // Filter the staff data
    const filteredData = window.staffData.filter(staff => {
        // Name filter
        if (nameFilter && !staff.name.toLowerCase().includes(nameFilter)) {
            return false;
        }
        
        // Phone filter
        if (phoneFilter && !staff.phone?.toLowerCase().includes(phoneFilter)) {
            return false;
        }
        
        // Status filter
        if (statusFilter === 'active' && !staff.active) {
            return false;
        }
        if (statusFilter === 'inactive' && staff.active) {
            return false;
        }
        
        // Skills filter
        if (skillFilter && (!staff.skill_tags || !staff.skill_tags.includes(skillFilter))) {
            return false;
        }
        
        return true;
    });
    
    // Display filtered results
    displayFilteredStaff(filteredData);
}

// Display filtered staff results
function displayFilteredStaff(filteredData) {
    const staffList = document.getElementById('staffList');
    const staffCount = document.getElementById('staffCount');
    
    if (!filteredData || filteredData.length === 0) {
        staffList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-search" style="font-size: 3rem; opacity: 0.3;"></i>
                <h5 class="mt-3">No Staff Members Match Your Filters</h5>
                <p class="mb-3">Try adjusting your filter criteria</p>
                <button class="btn btn-primary" onclick="clearStaffFilters()">
                    <i class="bi bi-x-circle"></i> Clear Filters
                </button>
            </div>
        `;
        staffCount.textContent = '0 staff members';
        return;
    }
    
    staffCount.textContent = `${filteredData.length} staff member${filteredData.length !== 1 ? 's' : ''}`;
    
    staffList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover mb-0" id="staffTable">
                <thead>
                    <tr>
                        <th><i class="bi bi-person"></i> Name</th>
                        <th><i class="bi bi-telephone"></i> Contact</th>
                        <th><i class="bi bi-tools"></i> Skills</th>
                        <th><i class="bi bi-toggle-on"></i> Status</th>
                        <th><i class="bi bi-gear"></i> Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredData.map(staff => `
                        <tr class="fade-in">
                            <td>
                                <div class="d-flex align-items-center">
                                    <div class="avatar-circle bg-primary text-white me-3">
                                        ${staff.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>${sanitizeHTML(staff.name)}</strong>
                                        ${staff.email ? `<br><small class="text-muted">${sanitizeHTML(staff.email)}</small>` : ''}
                                    </div>
                                </div>
                            </td>
                            <td>
                                ${staff.phone ? `
                                    <a href="tel:${staff.phone}" class="text-decoration-none">
                                        <i class="bi bi-telephone"></i> ${staff.phone}
                                    </a>
                                ` : '<span class="text-muted">-</span>'}
                            </td>
                            <td>
                                ${staff.skill_tags && staff.skill_tags.length > 0 ? 
                                    staff.skill_tags.map(skill => 
                                        `<span class="badge bg-light text-dark me-1 mb-1">${skill}</span>`
                                    ).join('') 
                                    : '<span class="text-muted">No skills added</span>'
                                }
                            </td>
                            <td>
                                ${staff.active ? 
                                    '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Active</span>' : 
                                    '<span class="badge bg-secondary"><i class="bi bi-pause-circle"></i> Inactive</span>'
                                }
                            </td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-primary" onclick="editStaff(${staff.id})" 
                                            title="Edit Staff" data-bs-toggle="tooltip">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn btn-outline-info" onclick="viewStaffDetails(${staff.id})" 
                                            title="View Details" data-bs-toggle="tooltip">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    <button class="btn btn-outline-danger" onclick="confirmDeleteStaff(${staff.id})" 
                                            title="Delete Staff" data-bs-toggle="tooltip">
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
    
    // Initialize tooltips for action buttons
    initTooltips();
}

// Clear all staff filters
function clearStaffFilters() {
    document.getElementById('filterName').value = '';
    document.getElementById('filterPhone').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterSkills').value = '';
    
    // Restore full staff list
    renderStaffList();
}

// Additional staff functions
function viewStaffDetails(id) {
    const staff = window.staffData.find(s => s.id === id);
    if (!staff) return;
    
    const modalHtml = `
        <div class="modal fade" id="staffDetailsModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-circle"></i> Staff Details
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-4 text-center mb-4">
                                <div class="avatar-circle bg-primary text-white mx-auto mb-3" 
                                     style="width: 80px; height: 80px; line-height: 80px; font-size: 2rem;">
                                    ${staff.name.charAt(0).toUpperCase()}
                                </div>
                                <h4>${sanitizeHTML(staff.name)}</h4>
                                ${staff.active ? 
                                    '<span class="badge bg-success">Active</span>' : 
                                    '<span class="badge bg-secondary">Inactive</span>'
                                }
                            </div>
                            <div class="col-md-8">
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Phone:</strong></div>
                                    <div class="col-sm-8">${staff.phone || 'Not provided'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Email:</strong></div>
                                    <div class="col-sm-8">${staff.email || 'Not provided'}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4"><strong>Skills:</strong></div>
                                    <div class="col-sm-8">
                                        ${staff.skill_tags && staff.skill_tags.length > 0 ? 
                                            staff.skill_tags.map(skill => 
                                                `<span class="badge bg-light text-dark me-1 mb-1">${skill}</span>`
                                            ).join('') 
                                            : 'No skills added'
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Close
                        </button>
                        <button type="button" class="btn btn-primary" onclick="editStaff(${staff.id}); bootstrap.Modal.getInstance(document.getElementById('staffDetailsModal')).hide();">
                            <i class="bi bi-pencil"></i> Edit Staff
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    const existingModal = document.getElementById('staffDetailsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('staffDetailsModal'));
    modal.show();
}

function confirmDeleteStaff(id) {
    const staff = window.staffData.find(s => s.id === id);
    if (!staff) return;
    
    showConfirmModal(
        'Delete Staff Member',
        `Are you sure you want to delete "${staff.name}"? This action cannot be undone.`,
        () => deleteStaff(id),
        'Delete',
        'btn-danger'
    );
}

async function deleteStaff(id) {
    try {
        showLoading('Deleting staff member...');
        await API.deleteStaff(id);
        showToast('Staff member deleted successfully!', 'success');
        loadStaff(); // Refresh the list
    } catch (error) {
        console.error('Error deleting staff:', error);
        showToast('Error deleting staff: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function exportStaffData() {
    if (!window.staffData || window.staffData.length === 0) {
        showToast('No data to export', 'warning');
        return;
    }
    
    // Store export data for confirmation
    window.pendingExport = {
        data: window.staffData.map(staff => ({
            Name: staff.name,
            Phone: staff.phone || '',
            Email: staff.email || '',
            Skills: staff.skill_tags ? staff.skill_tags.join(', ') : '',
            Status: staff.active ? 'Active' : 'Inactive',
            'Date Added': staff.created_at ? formatDate(staff.created_at, 'DD/MM/YYYY') : ''
        })),
        filename: 'staff_members'
    };
    
    document.getElementById('exportFileName').textContent = 'File: staff_members.csv';
    const modal = new bootstrap.Modal(document.getElementById('exportConfirmModal'));
    modal.show();
}

function showStaffModal() {
    const modalHtml = `
        <div class="modal fade" id="staffModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-plus"></i> Add Staff Member
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="staffForm">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="text" class="form-control" id="staffName" placeholder="Full Name" required>
                                        <label for="staffName"><i class="bi bi-person"></i> Full Name</label>
                                        <div class="invalid-feedback">Name is required</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="tel" class="form-control" id="staffPhone" placeholder="Phone Number" required>
                                        <label for="staffPhone"><i class="bi bi-telephone"></i> Phone Number</label>
                                        <div class="invalid-feedback">Valid phone number is required</div>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="email" class="form-control" id="staffEmail" placeholder="Email">
                                        <label for="staffEmail"><i class="bi bi-envelope"></i> Email (Optional)</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <select class="form-select" id="staffStatus">
                                            <option value="1">Active</option>
                                            <option value="0">Inactive</option>
                                        </select>
                                        <label for="staffStatus"><i class="bi bi-toggle-on"></i> Status</label>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-tools"></i> Skills</label>
                                <div class="skill-tags">
                                    <div class="row">
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Haircut" id="skill1">
                                                <label class="form-check-label" for="skill1">Haircut</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Styling" id="skill2">
                                                <label class="form-check-label" for="skill2">Hair Styling</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Coloring" id="skill3">
                                                <label class="form-check-label" for="skill3">Hair Coloring</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Facial" id="skill4">
                                                <label class="form-check-label" for="skill4">Facial</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Massage" id="skill5">
                                                <label class="form-check-label" for="skill5">Massage</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Manicure" id="skill6">
                                                <label class="form-check-label" for="skill6">Manicure</label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn btn-primary" onclick="saveStaff()">
                            <span class="spinner-border spinner-border-sm me-2 d-none" id="saveSpinner"></span>
                            <i class="bi bi-check-circle"></i> Save Staff
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    const existingModal = document.getElementById('staffModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('staffModal'));
    modal.show();
    
    // Add form validation
    setupFormValidation('staffForm');
}

async function saveStaff() {
    const form = document.getElementById('staffForm');
    const saveBtn = document.querySelector('[onclick="saveStaff()"]');
    const spinner = document.getElementById('saveSpinner');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    // Show loading
    saveBtn.disabled = true;
    spinner.classList.remove('d-none');
    
    try {
        const formData = new FormData(form);
        const skills = [];
        
        // Collect selected skills
        document.querySelectorAll('.skill-tags input[type="checkbox"]:checked').forEach(cb => {
            skills.push(cb.value);
        });
        
        const staffData = {
            name: document.getElementById('staffName').value,
            phone: document.getElementById('staffPhone').value,
            email: document.getElementById('staffEmail').value || null,
            skill_tags: skills,
            active: document.getElementById('staffStatus').value === '1'
        };
        
        await API.createStaff(staffData);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('staffModal'));
        modal.hide();
        
        showToast('Staff member added successfully!', 'success');
        loadStaff(); // Refresh the list
        
    } catch (error) {
        console.error('Error saving staff:', error);
        showToast('Error adding staff: ' + error.message, 'error');
    } finally {
        saveBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}

function editStaff(id) {
    const staff = window.staffData.find(s => s.id === id);
    if (!staff) return;
    
    const modalHtml = `
        <div class="modal fade" id="editStaffModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-person-gear"></i> Edit Staff Member
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="editStaffForm">
                            <input type="hidden" id="editStaffId" value="${staff.id}">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="text" class="form-control" id="editStaffName" value="${staff.name}" required>
                                        <label for="editStaffName"><i class="bi bi-person"></i> Full Name</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="tel" class="form-control" id="editStaffPhone" value="${staff.phone || ''}" required>
                                        <label for="editStaffPhone"><i class="bi bi-telephone"></i> Phone Number</label>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <input type="email" class="form-control" id="editStaffEmail" value="${staff.email || ''}">
                                        <label for="editStaffEmail"><i class="bi bi-envelope"></i> Email</label>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-floating mb-3">
                                        <select class="form-select" id="editStaffStatus">
                                            <option value="1" ${staff.active ? 'selected' : ''}>Active</option>
                                            <option value="0" ${!staff.active ? 'selected' : ''}>Inactive</option>
                                        </select>
                                        <label for="editStaffStatus"><i class="bi bi-toggle-on"></i> Status</label>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><i class="bi bi-tools"></i> Skills</label>
                                <div class="skill-tags">
                                    <div class="row">
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Haircut" id="editSkill1" ${staff.skill_tags && staff.skill_tags.includes('Haircut') ? 'checked' : ''}>
                                                <label class="form-check-label" for="editSkill1">Haircut</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Styling" id="editSkill2" ${staff.skill_tags && staff.skill_tags.includes('Styling') ? 'checked' : ''}>
                                                <label class="form-check-label" for="editSkill2">Hair Styling</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Coloring" id="editSkill3" ${staff.skill_tags && staff.skill_tags.includes('Coloring') ? 'checked' : ''}>
                                                <label class="form-check-label" for="editSkill3">Hair Coloring</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Facial" id="editSkill4" ${staff.skill_tags && staff.skill_tags.includes('Facial') ? 'checked' : ''}>
                                                <label class="form-check-label" for="editSkill4">Facial</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Massage" id="editSkill5" ${staff.skill_tags && staff.skill_tags.includes('Massage') ? 'checked' : ''}>
                                                <label class="form-check-label" for="editSkill5">Massage</label>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" value="Manicure" id="editSkill6" ${staff.skill_tags && staff.skill_tags.includes('Manicure') ? 'checked' : ''}>
                                                <label class="form-check-label" for="editSkill6">Manicure</label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn btn-primary" onclick="updateStaff()">
                            <span class="spinner-border spinner-border-sm me-2 d-none" id="updateSpinner"></span>
                            <i class="bi bi-check-circle"></i> Update Staff
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    const existingModal = document.getElementById('editStaffModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('editStaffModal'));
    modal.show();
    
    setupFormValidation('editStaffForm');
}

async function updateStaff() {
    const form = document.getElementById('editStaffForm');
    const updateBtn = document.querySelector('[onclick="updateStaff()"]');
    const spinner = document.getElementById('updateSpinner');
    
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }
    
    // Show loading
    updateBtn.disabled = true;
    spinner.classList.remove('d-none');
    
    try {
        const id = document.getElementById('editStaffId').value;
        
        // Collect selected skills
        const skills = [];
        document.querySelectorAll('#editStaffForm .skill-tags input[type="checkbox"]:checked').forEach(cb => {
            skills.push(cb.value);
        });
        
        const staffData = {
            name: document.getElementById('editStaffName').value,
            phone: document.getElementById('editStaffPhone').value,
            email: document.getElementById('editStaffEmail').value || null,
            skill_tags: skills,
            active: document.getElementById('editStaffStatus').value === '1'
        };
        
        await API.updateStaff(id, staffData);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editStaffModal'));
        modal.hide();
        
        showToast('Staff member updated successfully!', 'success');
        
        // Refresh the staff list only - remain in staff section
        loadStaff();
        
    } catch (error) {
        console.error('Error updating staff:', error);
        showToast('Error updating staff: ' + error.message, 'error');
    } finally {
        updateBtn.disabled = false;
        spinner.classList.add('d-none');
    }
}
