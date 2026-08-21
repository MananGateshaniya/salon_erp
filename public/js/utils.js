// Utility Functions

// Enhanced Toast notification with better styling
function showToast(message, type = 'info', duration = 5000) {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }
    
    // Create unique toast ID
    const toastId = 'toast_' + Date.now();
    
    // Icon based on type
    const icons = {
        success: 'bi-check-circle',
        error: 'bi-exclamation-circle',
        warning: 'bi-exclamation-triangle',
        info: 'bi-info-circle'
    };
    
    // Background colors
    const bgColors = {
        success: 'bg-success',
        error: 'bg-danger',
        warning: 'bg-warning',
        info: 'bg-info'
    };
    
    const toastHtml = `
        <div id="${toastId}" class="toast ${bgColors[type]} text-white" role="alert">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center">
                    <i class="bi ${icons[type]} me-2 fs-5"></i>
                    <span>${sanitizeHTML(message)}</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, { delay: duration });
    toast.show();
    
    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// Enhanced loading overlay
function showLoading(message = 'Loading...') {
    // Remove any existing loading overlay first
    hideLoading();
    
    const loadingHtml = `
        <div id="loadingOverlay" class="loading-overlay">
            <div class="text-center">
                <div class="loading-spinner mb-3"></div>
                <h5 class="text-primary">${message}</h5>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', loadingHtml);
}

// Hide loading spinner
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.remove();
    }
    
    // Also remove any orphaned modal backdrops
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => backdrop.remove());
    
    // Remove modal-open class from body
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
}

// Setup form validation with Bootstrap styling
function setupFormValidation(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    // Add real-time validation
    form.addEventListener('input', function(event) {
        const field = event.target;
        if (field.checkValidity()) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
        }
    });
    
    // Phone number validation
    const phoneFields = form.querySelectorAll('input[type="tel"]');
    phoneFields.forEach(field => {
        field.addEventListener('input', function() {
            const value = this.value.replace(/\D/g, '');
            if (value.length === 10) {
                this.setCustomValidity('');
            } else {
                this.setCustomValidity('Phone number must be 10 digits');
            }
        });
    });
    
    // Email validation
    const emailFields = form.querySelectorAll('input[type="email"]');
    emailFields.forEach(field => {
        field.addEventListener('input', function() {
            if (this.value === '' || this.checkValidity()) {
                this.setCustomValidity('');
            } else {
                this.setCustomValidity('Please enter a valid email address');
            }
        });
    });
}

// Enhanced confirmation modal
function showConfirmModal(title, message, onConfirm, confirmText = 'Confirm', confirmClass = 'btn-primary') {
    const modalId = 'confirmModal_' + Date.now();
    const modalHtml = `
        <div class="modal fade" id="${modalId}" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-question-circle"></i> ${sanitizeHTML(title)}
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p class="mb-0">${sanitizeHTML(message)}</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle"></i> Cancel
                        </button>
                        <button type="button" class="btn ${confirmClass}" id="confirmBtn_${modalId}">
                            <i class="bi bi-check-circle"></i> ${confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById(modalId));
    modal.show();
    
    // Handle confirm action
    document.getElementById(`confirmBtn_${modalId}`).addEventListener('click', () => {
        modal.hide();
        onConfirm();
    });
    
    // Clean up modal after hiding
    document.getElementById(modalId).addEventListener('hidden.bs.modal', () => {
        document.getElementById(modalId).remove();
    });
}

// Advanced search functionality
function setupAdvancedSearch(tableId, searchInputId) {
    const searchInput = document.getElementById(searchInputId);
    const table = document.getElementById(tableId);
    
    if (!searchInput || !table) return;
    
    const searchFunction = debounce(function(event) {
        const searchTerm = event.target.value.toLowerCase();
        const rows = table.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                row.style.display = '';
                row.classList.add('fade-in');
            } else {
                row.style.display = 'none';
                row.classList.remove('fade-in');
            }
        });
        
        // Show no results message if needed
        const visibleRows = Array.from(rows).filter(row => row.style.display !== 'none');
        if (visibleRows.length === 0 && searchTerm !== '') {
            showNoResultsMessage(table);
        } else {
            hideNoResultsMessage(table);
        }
    }, 300);
    
    searchInput.addEventListener('input', searchFunction);
}

function showNoResultsMessage(table) {
    hideNoResultsMessage(table);
    
    const noResultsRow = document.createElement('tr');
    noResultsRow.id = 'noResultsRow';
    noResultsRow.innerHTML = `
        <td colspan="100%" class="text-center py-4 text-muted">
            <i class="bi bi-search fs-2 d-block mb-2"></i>
            <p>No results found</p>
        </td>
    `;
    
    table.querySelector('tbody').appendChild(noResultsRow);
}

function hideNoResultsMessage(table) {
    const noResultsRow = table.querySelector('#noResultsRow');
    if (noResultsRow) {
        noResultsRow.remove();
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

// Format date
function formatDate(date, format = 'YYYY-MM-DD') {
    return moment(date).format(format);
}

// Format date and time
function formatDateTime(datetime, format = 'DD MMM YYYY, hh:mm A') {
    return moment(datetime).format(format);
}

// Sanitize HTML to prevent XSS
function sanitizeHTML(str) {
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
}

// Clean up any orphaned modal backdrops
function getStatusBadge(status) {
    const statusClass = `status-${status.toLowerCase().replace(' ', '_')}`;
    return `<span class="badge ${statusClass}">${status.replace('_', ' ').toUpperCase()}</span>`;
}

// Validate form data
function validateForm(formData, requiredFields) {
    const errors = [];
    
    requiredFields.forEach(field => {
        if (!formData[field] || formData[field].trim() === '') {
            errors.push(`${field.replace('_', ' ')} is required`);
        }
    });
    
    return errors;
}

// Confirm action with modal
function confirmAction(message, onConfirm) {
    showConfirmModal('Confirm Action', message, onConfirm, 'Confirm', 'btn-danger');
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export to CSV
function exportToCSV(data, filename) {
    if (data.length === 0) {
        showToast('No data to export', 'warning');
        return;
    }
    
    const headers = Object.keys(data[0]);
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const value = row[header] || '';
            return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        }).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showToast('Data exported successfully', 'success');
}

// Export confirmation handler
function confirmExport() {
    if (!window.pendingExport) {
        showToast('No export data available', 'error');
        return;
    }
    
    const { data, filename } = window.pendingExport;
    
    // Close the modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('exportConfirmModal'));
    if (modal) {
        modal.hide();
    }
    
    // Perform the actual export
    exportToCSV(data, filename);
    
    // Clear pending export
    window.pendingExport = null;
}

// Print element
function printElement(elementId) {
    const element = document.getElementById(elementId);
    if (!element) {
        showToast('Element not found', 'error');
        return;
    }
    
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Print</title>');
    printWindow.document.write('<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">');
    printWindow.document.write('<link rel="stylesheet" href="css/style.css">');
    printWindow.document.write('</head><body>');
    printWindow.document.write(element.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}

// Update date/time display
function updateDateTime() {
    const dateTimeElement = document.getElementById('currentDateTime');
    if (dateTimeElement) {
        dateTimeElement.textContent = moment().format('DD MMM YYYY, hh:mm A');
    }
}

// Initialize tooltips
function initTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Generate time slots for a day
function generateTimeSlots(startTime = '09:00', endTime = '20:00', interval = 30) {
    const slots = [];
    const start = moment(startTime, 'HH:mm');
    const end = moment(endTime, 'HH:mm');
    
    while (start <= end) {
        slots.push(start.format('HH:mm'));
        start.add(interval, 'minutes');
    }
    
    return slots;
}

// Get today's date in YYYY-MM-DD format
function getToday() {
    return moment().format('YYYY-MM-DD');
}

// Sanitize HTML to prevent XSS
function sanitizeHTML(str) {
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
}

// Clean up any orphaned modal backdrops
function cleanupModalBackdrops() {
    // Remove all modal backdrops
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => {
        backdrop.remove();
        console.log('Removed orphaned backdrop');
    });
    
    // Remove modal-open class and inline styles from body
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-right');
}

// Make cleanup function globally available
window.cleanupModalBackdrops = cleanupModalBackdrops;

// Add event listeners for all modal events
document.addEventListener('DOMContentLoaded', function() {
    // Cleanup when any modal is shown
    document.addEventListener('show.bs.modal', function (event) {
        console.log('Modal showing, cleaning up old backdrops');
        // Clean up any old backdrops before showing new modal
        setTimeout(() => {
            const backdrops = document.querySelectorAll('.modal-backdrop');
            if (backdrops.length > 1) {
                // Keep only the last backdrop
                for (let i = 0; i < backdrops.length - 1; i++) {
                    backdrops[i].remove();
                }
            }
        }, 100);
    });
    
    // Cleanup when any modal is hidden
    document.addEventListener('hidden.bs.modal', function (event) {
        console.log('Modal hidden, cleaning up');
        // Small delay to ensure Bootstrap has finished its cleanup
        setTimeout(() => {
            const openModals = document.querySelectorAll('.modal.show');
            if (openModals.length === 0) {
                cleanupModalBackdrops();
            }
        }, 150);
    });
    
    // Force cleanup on ESC key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            setTimeout(() => {
                const openModals = document.querySelectorAll('.modal.show');
                if (openModals.length === 0) {
                    cleanupModalBackdrops();
                }
            }, 200);
        }
    });
    
    // Force cleanup on clicking modal backdrop
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            setTimeout(() => {
                const openModals = document.querySelectorAll('.modal.show');
                if (openModals.length === 0) {
                    cleanupModalBackdrops();
                }
            }, 200);
        }
    });
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute
    initTooltips();
    
    // Add global click handler to detect stuck backdrops
    let clickCount = 0;
    document.addEventListener('click', function(event) {
        // Check if clicked on backdrop or if screen seems readonly
        const backdrops = document.querySelectorAll('.modal-backdrop');
        const openModals = document.querySelectorAll('.modal.show');
        
        // If there are backdrops but no open modals, clean up
        if (backdrops.length > 0 && openModals.length === 0) {
            console.warn('Found orphaned backdrops, cleaning up');
            cleanupModalBackdrops();
        }
        
        // If clicking on backdrop multiple times, force cleanup
        if (event.target.classList.contains('modal-backdrop')) {
            clickCount++;
            if (clickCount > 2) {
                console.warn('Multiple backdrop clicks detected, forcing cleanup');
                cleanupModalBackdrops();
                clickCount = 0;
            }
        } else {
            clickCount = 0;
        }
    });
    
    // Periodic check for orphaned backdrops every 2 seconds
    setInterval(() => {
        const backdrops = document.querySelectorAll('.modal-backdrop');
        const openModals = document.querySelectorAll('.modal.show');
        
        if (backdrops.length > 0 && openModals.length === 0) {
            console.warn('Periodic check: Found orphaned backdrops, cleaning up');
            cleanupModalBackdrops();
            
            // Show emergency cleanup button briefly
            const emergencyBtn = document.getElementById('emergencyCleanup');
            if (emergencyBtn) {
                emergencyBtn.style.display = 'block';
                setTimeout(() => {
                    emergencyBtn.style.display = 'none';
                }, 3000);
            }
        }
    }, 2000);
});
