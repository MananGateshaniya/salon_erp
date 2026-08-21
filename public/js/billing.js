// Billing & POS Module

let invoicesData = [];
let currentInvoice = null;
let invoiceItems = [];

async function loadBilling() {
    const mainContent = document.getElementById('mainContent');
    
    // Check if coming from appointment check-in
    const appointmentId = sessionStorage.getItem('billingAppointmentId');
    
    mainContent.innerHTML = `
        <div class="row mb-4">
            <div class="col">
                <h2><i class="bi bi-receipt"></i> Billing & POS</h2>
            </div>
            <div class="col-auto">
                <button class="btn btn-primary" onclick="showNewInvoiceModal()">
                    <i class="bi bi-plus-circle"></i> New Invoice
                </button>
            </div>
        </div>

        <!-- Invoice Filters -->
        <div class="card mb-4">
            <div class="card-header">
                <h6 class="mb-0">Invoice Filters</h6>
            </div>
            <div class="card-body">
                <div class="row">
                    <!-- Date Range Filter -->
                    <div class="col-md-2">
                        <label class="form-label">From Date</label>
                        <input type="date" id="filterInvoiceFromDate" class="form-control">
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">To Date</label>
                        <input type="date" id="filterInvoiceToDate" class="form-control">
                    </div>
                    
                    <!-- Customer Filter -->
                    <div class="col-md-2">
                        <label class="form-label">Customer</label>
                        <input type="text" id="filterInvoiceCustomer" class="form-control" placeholder="Search customer">
                    </div>
                    
                    <!-- Staff Filter -->
                    <div class="col-md-2">
                        <label class="form-label">Staff</label>
                        <select id="filterInvoiceStaff" class="form-select">
                            <option value="">All Staff</option>
                        </select>
                    </div>
                    
                    <!-- Payment Mode Filter -->
                    <div class="col-md-2">
                        <label class="form-label">Payment Mode</label>
                        <select id="filterInvoicePayment" class="form-select">
                            <option value="">All Payment Modes</option>
                            <option value="cash">Cash</option>
                            <option value="card">Card</option>
                            <option value="upi">UPI</option>
                            <option value="wallet">Wallet</option>
                            <option value="split">Split Payment</option>
                        </select>
                    </div>
                    
                    <!-- Action Buttons -->
                    <div class="col-md-2">
                        <label class="form-label">&nbsp;</label>
                        <div class="d-flex gap-2">
                            <button class="btn btn-info w-50" onclick="applyInvoiceFilters()">
                                <i class="bi bi-funnel"></i> Apply
                            </button>
                            <button class="btn btn-secondary w-50" onclick="clearInvoiceFilters()">
                                <i class="bi bi-x-circle"></i> Clear
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Quick Stats -->
        <div class="row mb-4">
            <div class="col-md-3">
                <div class="card stat-card bg-primary text-white">
                    <div class="stat-icon"><i class="bi bi-cash-stack"></i></div>
                    <div class="stat-value" id="todayRevenue">0</div>
                    <div class="stat-label">Total Revenue</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card bg-success text-white">
                    <div class="stat-icon"><i class="bi bi-receipt"></i></div>
                    <div class="stat-value" id="todayInvoices">0</div>
                    <div class="stat-label">Total Invoices</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card bg-info text-white">
                    <div class="stat-icon"><i class="bi bi-credit-card"></i></div>
                    <div class="stat-value" id="cashPayments">0</div>
                    <div class="stat-label">Cash Payments</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card bg-warning text-white">
                    <div class="stat-icon"><i class="bi bi-upc-scan"></i></div>
                    <div class="stat-value" id="digitalPayments">0</div>
                    <div class="stat-label">Digital Payments</div>
                </div>
            </div>
        </div>

        <!-- Main Content Area -->
        <div id="billingContent">
            <!-- Invoice history will be shown here -->
        </div>

        <!-- New Invoice Modal -->
        <div class="modal fade" id="invoiceModal" tabindex="-1">
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-receipt-cutoff"></i> Create Invoice
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row mb-4">
                            <div class="col-md-3">
                                <label class="form-label">Invoice Date *</label>
                                <input type="date" id="invoiceDate" class="form-control" required>
                            </div>

                            <div class="col-md-3">
                                <label class="form-label">Customer *</label>
                                <div class="input-group">
                                    <input type="text" id="invoiceCustomerSearch" class="form-control" 
                                           placeholder="Search customer" autocomplete="off">
                                </div>
                                <input type="hidden" id="invoiceCustomerId" required>
                                <div id="invoiceCustomerResults" class="list-group mt-1" 
                                     style="position: absolute; z-index: 1000; max-height: 200px; overflow-y: auto; display: none;"></div>
                                <small class="text-muted" id="selectedCustomerInfo"></small>
                            </div>
                            
                            <div class="col-md-3">
                                <label class="form-label">Staff *</label>
                                <select id="invoiceStaff" class="form-select" required>
                                    <option value="">Select Staff</option>
                                </select>
                                <input type="hidden" id="invoiceStaffId">
                                <small class="text-muted" id="selectedStaffInfo"></small>
                            </div>
                            
                            <div class="col-md-3">
                                <label class="form-label">Appointment (Optional)</label>
                                <div class="input-group">
                                    <input type="text" id="invoiceAppointmentSearch" class="form-control" 
                                           placeholder="Search appointment" autocomplete="off">
                                </div>
                                <input type="hidden" id="invoiceAppointmentId">
                                <div id="invoiceAppointmentResults" class="list-group mt-1" 
                                     style="position: absolute; z-index: 1000; max-height: 200px; overflow-y: auto; display: none;"></div>
                                <small class="text-muted" id="selectedAppointmentInfo"></small>
                            </div>
                        </div>

                        <hr>

                        <!-- Add Items Section -->
                        <div class="card mb-3">
                            <div class="card-header">
                                <h6 class="mb-0">Add Items</h6>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <label class="form-label">Item Type</label>
                                        <select id="itemType" class="form-select" onchange="loadItemOptions()">
                                            <option value="service">Service</option>
                                            <option value="product">Product</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4">
                                        <label class="form-label">Select Item</label>
                                        <select id="itemSelect" class="form-select">
                                            <option value="">Select Item</option>
                                        </select>
                                    </div>
                                    <div class="col-md-2">
                                        <label class="form-label">Quantity</label>
                                        <input type="number" id="itemQuantity" class="form-control" value="1" min="1">
                                    </div>
                                    <div class="col-md-2">
                                        <label class="form-label">Price</label>
                                        <input type="number" id="itemPrice" class="form-control" step="0.01" readonly>
                                    </div>
                                    <div class="col-md-1">
                                        <label class="form-label">&nbsp;</label>
                                        <button class="btn btn-success w-100" onclick="addItemToInvoice()">
                                            <i class="bi bi-plus"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Invoice Items Table -->
                        <div class="table-responsive mb-3">
                            <table class="table table-bordered">
                                <thead class="table-light">
                                    <tr>
                                        <th>Item</th>
                                        <th>Type</th>
                                        <th style="width: 100px;">Qty</th>
                                        <th style="width: 120px;">Unit Price</th>
                                        <th style="width: 120px;">Total</th>
                                        <th style="width: 60px;"></th>
                                    </tr>
                                </thead>
                                <tbody id="invoiceItemsTable">
                                    <tr>
                                        <td colspan="6" class="text-center text-muted">No items added yet</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Totals Section -->
                        <div class="row">
                            <div class="col-md-8"></div>
                            <div class="col-md-4">
                                <table class="table table-sm">
                                    <tr>
                                        <td><strong>Subtotal:</strong></td>
                                        <td class="text-end" id="invoiceSubtotal">0.00</td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <strong>Discount:</strong>
                                            <input type="number" id="invoiceDiscount" class="form-control form-control-sm" 
                                                   value="0" step="0.01" min="0" 
                                                   onchange="validateAndCalculateDiscount()" 
                                                   oninput="validateAndCalculateDiscount()">
                                        </td>
                                        <td class="text-end" id="discountDisplay">0.00</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Tax (18% GST):</strong></td>
                                        <td class="text-end" id="invoiceTax">0.00</td>
                                    </tr>
                                    <tr class="table-primary">
                                        <td><strong>Total:</strong></td>
                                        <td class="text-end"><strong id="invoiceTotal">0.00</strong></td>
                                    </tr>
                                </table>
                            </div>
                        </div>

                        <!-- Payment Section -->
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">Payment Details</h6>
                            </div>
                            <div class="card-body">
                                <div class="mb-3">
                                    <label class="form-label">Payment Mode *</label>
                                    <select id="paymentMode" class="form-select" required onchange="togglePaymentFields()">
                                        <option value="cash">Cash Only</option>
                                        <option value="card">Card Only</option>
                                        <option value="upi">UPI Only</option>
                                        <option value="wallet">Wallet Only</option>
                                        <option value="split">Split Payment (Cash + Online)</option>
                                    </select>
                                </div>

                                <!-- Single Payment Method Fields (Hidden for split) -->
                                <div id="singlePaymentFields">
                                    <div class="alert alert-info">
                                        <small><i class="bi bi-info-circle"></i> Full amount of <strong id="totalAmountLabel">0.00</strong> will be collected via the selected method.</small>
                                    </div>
                                </div>

                                <!-- Split Payment Fields (Hidden by default) -->
                                <div id="splitPaymentFields" style="display: none;">
                                    <div class="alert alert-warning">
                                        <small><i class="bi bi-exclamation-triangle"></i> Total must equal invoice amount: <strong id="splitTotalRequired">0.00</strong></small>
                                    </div>

                                    <div class="row">
                                        <div class="col-md-6">
                                            <label class="form-label">Cash Amount *</label>
                                            <div class="input-group">
                                                <span class="input-group-text">₹</span>
                                                <input type="number" id="cashAmount" class="form-control" step="0.01" 
                                                       min="0" value="0" onchange="calculateSplitPayment()" 
                                                       oninput="calculateSplitPayment()" required>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">Online Amount *</label>
                                            <div class="input-group">
                                                <span class="input-group-text">₹</span>
                                                <input type="number" id="onlineAmount" class="form-control" step="0.01" 
                                                       min="0" value="0" onchange="calculateSplitPayment()" 
                                                       oninput="calculateSplitPayment()" required>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="mt-3">
                                        <div class="row text-sm">
                                            <div class="col-md-6">
                                                <small class="text-muted">Cash:</small>
                                                <div id="cashDisplay">₹0.00</div>
                                            </div>
                                            <div class="col-md-6">
                                                <small class="text-muted">Online:</small>
                                                <div id="onlineDisplay">₹0.00</div>
                                            </div>
                                        </div>
                                        <div class="row mt-2 border-top pt-2">
                                            <div class="col-md-6">
                                                <small class="text-muted">Total:</small>
                                                <strong id="splitTotalDisplay" class="d-block">₹0.00</strong>
                                            </div>
                                            <div class="col-md-6">
                                                <small class="text-muted">Required:</small>
                                                <strong id="splitRequiredDisplay" class="d-block">0.00</strong>
                                            </div>
                                        </div>
                                        <div id="paymentValidationMessage" class="mt-2"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveInvoice()">
                            <i class="bi bi-save"></i> Generate Invoice
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Invoice View Modal -->
        <div class="modal fade" id="invoiceViewModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Invoice Details</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" id="invoiceViewContent">
                        <!-- Invoice content will be loaded here -->
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" onclick="printInvoice()">
                            <i class="bi bi-printer"></i> Print
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    await loadDailySalesStats();
    await initializeInvoiceFilters();
    
    // If coming from appointment, open modal immediately while page is loading
    if (appointmentId) {
        sessionStorage.removeItem('billingAppointmentId');
        // Open modal immediately (don't await - this happens while page is still loading)
        createInvoiceFromAppointment(appointmentId).catch(err => console.error('Error loading appointment details:', err));
        // Load form data in background without blocking
        loadBillingFormData().catch(err => console.error('Error loading form data:', err));
    } else {
        // Load form data normally if not from appointment
        await loadBillingFormData();
    }
}

async function loadDailySalesStats() {
    try {
        const today = getToday();
        const report = await API.getDailySalesReport(today);
        
        if (report && report.total_revenue) {
            document.getElementById('todayRevenue').textContent = formatCurrency(report.total_revenue || 0);
            document.getElementById('todayInvoices').textContent = report.total_invoices || 0;
            
            // Calculate actual payment amounts by mode
            const cashTotal = parseFloat(report.cash_total || 0);
            const cardTotal = parseFloat(report.card_total || 0);
            const upiTotal = parseFloat(report.upi_total || 0);
            const walletTotal = parseFloat(report.wallet_total || 0);
            const splitTotal = parseFloat(report.split_total || 0);
            
            // Display totals
            // Cash = cash_total + (split payments contain cash component but we track total)
            // Digital = card + upi + wallet + (split contains digital component)
            const totalCash = cashTotal + splitTotal; // Split payments include cash
            const totalDigital = cardTotal + upiTotal + walletTotal;
            
            document.getElementById('cashPayments').textContent = formatCurrency(totalCash);
            document.getElementById('digitalPayments').textContent = formatCurrency(totalDigital);
        }
    } catch (error) {
        console.error('Error loading sales stats:', error);
    }
}

async function loadBillingFormData() {
    try {
        const [services, products, staff, appointments] = await Promise.all([
            API.getServices(),
            API.getProducts(),
            API.getStaff(),
            API.getAppointments()
        ]);
        
        window.billingServices = services.filter(s => s.active);
        window.billingProducts = products;
        window.billingStaff = staff.filter(s => s.active);
        window.billingAppointments = appointments;
        
        // Load initial items (services)
        loadItemOptions();
        
        // Setup customer search
        setupInvoiceCustomerSearch();
    } catch (error) {
        console.error('Error loading form data:', error);
    }
}

function setupInvoiceCustomerSearch() {
    const searchInput = document.getElementById('invoiceCustomerSearch');
    if (!searchInput) return;
    
    const debouncedSearch = debounce(async (query) => {
        if (query.length < 2) {
            document.getElementById('invoiceCustomerResults').style.display = 'none';
            return;
        }
        
        try {
            const results = await API.searchCustomers(query);
            displayInvoiceCustomerResults(results);
        } catch (error) {
            console.error('Search error:', error);
        }
    }, 300);
    
    searchInput.addEventListener('input', (e) => {
        debouncedSearch(e.target.value);
    });
}

function displayInvoiceCustomerResults(customers) {
    const resultsDiv = document.getElementById('invoiceCustomerResults');
    
    if (customers.length === 0) {
        resultsDiv.style.display = 'none';
        return;
    }
    
    resultsDiv.innerHTML = customers.map(c => `
        <button type="button" class="list-group-item list-group-item-action" 
                onclick="selectInvoiceCustomer(${c.id}, '${sanitizeHTML(c.name)}', '${c.phone}')">
            <strong>${sanitizeHTML(c.name)}</strong><br>
            <small class="text-muted">${c.phone}</small>
        </button>
    `).join('');
    
    resultsDiv.style.display = 'block';
}

function selectInvoiceCustomer(id, name, phone) {
    document.getElementById('invoiceCustomerId').value = id;
    document.getElementById('invoiceCustomerSearch').value = `${name} - ${phone}`;
    document.getElementById('selectedCustomerInfo').textContent = `Selected: ${name} (${phone})`;
    document.getElementById('invoiceCustomerResults').style.display = 'none';
}

function setupInvoiceSearches() {
    // Setup staff dropdown
    const staffSelect = document.getElementById('invoiceStaff');
    if (staffSelect) {
        const staff = (window.billingStaff || []);
        staffSelect.innerHTML = '<option value="">Select Staff</option>' +
            staff.map(s => `<option value="${s.id}">${sanitizeHTML(s.name)}</option>`).join('');
        
        staffSelect.addEventListener('change', (e) => {
            document.getElementById('invoiceStaffId').value = e.target.value;
            const selectedStaff = staff.find(s => s.id === parseInt(e.target.value));
            if (selectedStaff) {
                document.getElementById('selectedStaffInfo').textContent = `Selected: ${selectedStaff.name}`;
            } else {
                document.getElementById('selectedStaffInfo').textContent = '';
            }
        });
    }
    
    // Setup appointment search
    const appointmentSearchInput = document.getElementById('invoiceAppointmentSearch');
    if (appointmentSearchInput) {
        appointmentSearchInput.addEventListener('input', debounce((e) => {
            const query = e.target.value.toLowerCase();
            if (query.length < 1) {
                document.getElementById('invoiceAppointmentResults').style.display = 'none';
                return;
            }
            
            const today = getToday();
            const filteredAppointments = (window.billingAppointments || []).filter(a =>
                a.customer_name.toLowerCase().includes(query) ||
                a.service_name.toLowerCase().includes(query) ||
                a.status.includes(query)
            );
            
            displayAppointmentSearchResults(filteredAppointments);
        }, 300));
    }
}

function displayStaffSearchResults(staff) {
    const resultsDiv = document.getElementById('invoiceStaffResults');
    
    if (staff.length === 0) {
        resultsDiv.style.display = 'none';
        return;
    }
    
    resultsDiv.innerHTML = staff.map(s => `
        <button type="button" class="list-group-item list-group-item-action" 
                onclick="selectInvoiceStaff(${s.id}, '${sanitizeHTML(s.name)}')">
            <strong>${sanitizeHTML(s.name)}</strong><br>
            <small class="text-muted">ID: ${s.id}</small>
        </button>
    `).join('');
    
    resultsDiv.style.display = 'block';
}

function selectInvoiceStaff(id, name) {
    document.getElementById('invoiceStaff').value = id;
    document.getElementById('invoiceStaffId').value = id;
    document.getElementById('selectedStaffInfo').textContent = `Selected: ${name}`;
}

function displayAppointmentSearchResults(appointments) {
    const resultsDiv = document.getElementById('invoiceAppointmentResults');
    
    if (appointments.length === 0) {
        resultsDiv.style.display = 'none';
        return;
    }
    
    resultsDiv.innerHTML = appointments.map(a => `
        <button type="button" class="list-group-item list-group-item-action" 
                onclick="selectInvoiceAppointment(${a.id}, '${a.customer_name}', '${a.service_name}', '${a.status}')">
            <strong>${sanitizeHTML(a.customer_name)} - ${sanitizeHTML(a.service_name)}</strong><br>
            <small class="text-muted">Status: ${a.status}</small>
        </button>
    `).join('');
    
    resultsDiv.style.display = 'block';
}

function selectInvoiceAppointment(id, customerName, serviceName, status) {
    document.getElementById('invoiceAppointmentId').value = id;
    document.getElementById('invoiceAppointmentSearch').value = `${customerName} - ${serviceName}`;
    document.getElementById('selectedAppointmentInfo').textContent = `Selected: ${customerName} (${serviceName}) - ${status}`;
    document.getElementById('invoiceAppointmentResults').style.display = 'none';
}

function togglePaymentFields() {
    const paymentMode = document.getElementById('paymentMode').value;
    const singlePaymentFields = document.getElementById('singlePaymentFields');
    const splitPaymentFields = document.getElementById('splitPaymentFields');
    
    if (paymentMode === 'split') {
        singlePaymentFields.style.display = 'none';
        splitPaymentFields.style.display = 'block';
        
        // Calculate split payment totals
        const total = calculateInvoiceTotalAmount();
        document.getElementById('splitTotalRequired').textContent = formatCurrency(total);
        document.getElementById('splitRequiredDisplay').textContent = formatCurrency(total);
        
        // Reset split amounts
        document.getElementById('cashAmount').value = 0;
        document.getElementById('onlineAmount').value = 0;
        calculateSplitPayment();
    } else {
        singlePaymentFields.style.display = 'block';
        splitPaymentFields.style.display = 'none';
        
        // Update label with total amount
        const total = calculateInvoiceTotalAmount();
        document.getElementById('totalAmountLabel').textContent = formatCurrency(total);
    }
}

function calculateInvoiceTotalAmount() {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.line_total, 0);
    const discount = parseFloat(document.getElementById('invoiceDiscount')?.value || 0);
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.18; // 18% GST
    return taxableAmount + tax;
}

function calculateSplitPayment() {
    const cashAmount = parseFloat(document.getElementById('cashAmount').value || 0);
    const onlineAmount = parseFloat(document.getElementById('onlineAmount').value || 0);
    const requiredTotal = calculateInvoiceTotalAmount();
    const actualTotal = cashAmount + onlineAmount;
    
    // Display amounts
    document.getElementById('cashDisplay').textContent = formatCurrency(cashAmount);
    document.getElementById('onlineDisplay').textContent = formatCurrency(onlineAmount);
    document.getElementById('splitTotalDisplay').textContent = formatCurrency(actualTotal);
    
    // Validate
    const validationMsg = document.getElementById('paymentValidationMessage');
    
    if (actualTotal < requiredTotal) {
        validationMsg.innerHTML = `<div class="alert alert-warning alert-sm mb-0">
            <small><i class="bi bi-exclamation-triangle"></i> Insufficient payment: ₹${formatCurrency(requiredTotal - actualTotal)} short</small>
        </div>`;
    } else if (actualTotal > requiredTotal) {
        validationMsg.innerHTML = `<div class="alert alert-warning alert-sm mb-0">
            <small><i class="bi bi-exclamation-triangle"></i> Overpayment: ₹${formatCurrency(actualTotal - requiredTotal)} extra</small>
        </div>`;
    } else {
        validationMsg.innerHTML = `<div class="alert alert-success alert-sm mb-0">
            <small><i class="bi bi-check-circle"></i> Payment amount is correct!</small>
        </div>`;
    }
}

function loadItemOptions() {
    const itemType = document.getElementById('itemType').value;
    const itemSelect = document.getElementById('itemSelect');
    
    if (itemType === 'service') {
        itemSelect.innerHTML = '<option value="">Select Service</option>' +
            (window.billingServices || []).filter(s => s.active).map(s => 
                `<option value="${s.id}" data-price="${s.price}" data-name="${sanitizeHTML(s.name)}">
                    ${sanitizeHTML(s.name)} - ${formatCurrency(s.price)}
                </option>`
            ).join('');
    } else {
        itemSelect.innerHTML = '<option value="">Select Product</option>' +
            (window.billingProducts || []).filter(p => p.is_resale).map(p => 
                `<option value="${p.id}" data-price="${p.unit_cost}" data-name="${sanitizeHTML(p.name)}">
                    ${sanitizeHTML(p.name)} - ${formatCurrency(p.unit_cost || 0)}
                </option>`
            ).join('');
    }
    
    itemSelect.addEventListener('change', function() {
        const option = this.options[this.selectedIndex];
        if (option.value) {
            document.getElementById('itemPrice').value = option.getAttribute('data-price');
        } else {
            document.getElementById('itemPrice').value = '';
        }
    });
}

function addItemToInvoice() {
    const itemType = document.getElementById('itemType').value;
    const itemSelect = document.getElementById('itemSelect');
    const quantity = parseFloat(document.getElementById('itemQuantity').value);
    const price = parseFloat(document.getElementById('itemPrice').value);
    
    if (!itemSelect.value || !quantity || !price) {
        showToast('Please select an item and enter valid quantity', 'warning');
        return;
    }
    
    // Validate quantity is positive
    if (quantity <= 0) {
        showToast('Quantity must be greater than 0', 'warning');
        return;
    }
    
    // For products, check available stock
    if (itemType === 'product') {
        const product = window.billingProducts?.find(p => p.id === parseInt(itemSelect.value));
        if (!product) {
            showToast('Product not found', 'error');
            return;
        }
        
        // Check if quantity exceeds available stock
        if (quantity > product.stock_qty) {
            showToast(`Only ${product.stock_qty}(${product.stock_size}${product.unit}) available. Cannot add ${quantity} items.`, 'warning');
            return;
        }
        
        // Check if total quantity (already added + new) exceeds stock
        const alreadyAdded = invoiceItems
            .filter(item => item.item_type === 'product' && item.item_id === parseInt(itemSelect.value))
            .reduce((sum, item) => sum + item.quantity, 0);
        
        if (alreadyAdded + quantity > product.stock_qty) {
            const remaining = product.stock_qty - alreadyAdded;
            showToast(`Already added ${alreadyAdded}(${product.stock_size}${product.unit}). Only ${remaining} more available.`, 'warning');
            return;
        }
    }
    
    const option = itemSelect.options[itemSelect.selectedIndex];
    const item = {
        item_type: itemType,
        item_id: parseInt(itemSelect.value),
        item_name: option.getAttribute('data-name'),
        quantity: quantity,
        unit_price: price,
        line_total: quantity * price
    };
    
    invoiceItems.push(item);
    renderInvoiceItems();
    calculateInvoiceTotal();
    
    // Reset form
    itemSelect.value = '';
    document.getElementById('itemQuantity').value = 1;
    document.getElementById('itemPrice').value = '';
}

function removeInvoiceItem(index) {
    invoiceItems.splice(index, 1);
    renderInvoiceItems();
    calculateInvoiceTotal();
}

function renderInvoiceItems() {
    const tbody = document.getElementById('invoiceItemsTable');
    
    if (invoiceItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No items added yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = invoiceItems.map((item, index) => `
        <tr>
            <td>${sanitizeHTML(item.item_name)}</td>
            <td><span class="badge bg-secondary">${item.item_type}</span></td>
            <td>${item.quantity}</td>
            <td class="text-end">${formatCurrency(item.unit_price)}</td>
            <td class="text-end">${formatCurrency(item.line_total)}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="removeInvoiceItem(${index})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function validateAndCalculateDiscount() {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.line_total, 0);
    const discountInput = parseFloat(document.getElementById('invoiceDiscount').value || 0);
    
    // Prevent negative discount
    if (discountInput < 0) {
        document.getElementById('invoiceDiscount').value = 0;
        showToast('Discount cannot be negative', 'warning');
        calculateInvoiceTotal();
        return;
    }
    
    // Prevent discount > subtotal
    if (discountInput > subtotal) {
        document.getElementById('invoiceDiscount').value = subtotal;
        showToast('Discount cannot exceed subtotal. Maximum: ₹' + formatCurrency(subtotal), 'warning');
        calculateInvoiceTotal();
        return;
    }
    
    calculateInvoiceTotal();
}

function calculateInvoiceTotal() {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.line_total, 0);
    const discount = parseFloat(document.getElementById('invoiceDiscount')?.value || 0);
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.18; // 18% GST
    const total = taxableAmount + tax;
    
    document.getElementById('invoiceSubtotal').textContent = formatCurrency(subtotal);
    document.getElementById('discountDisplay').textContent = formatCurrency(discount);
    document.getElementById('invoiceTax').textContent = formatCurrency(tax);
    document.getElementById('invoiceTotal').textContent = formatCurrency(total);
    
    // Update payment fields if visible
    const paymentMode = document.getElementById('paymentMode')?.value;
    if (paymentMode === 'split') {
        document.getElementById('splitTotalRequired').textContent = formatCurrency(total);
        document.getElementById('splitRequiredDisplay').textContent = formatCurrency(total);
    } else if (paymentMode) {
        document.getElementById('totalAmountLabel').textContent = formatCurrency(total);
    }
}

function showNewInvoiceModal() {
    // Hide loading overlay if showing
    hideLoading();
    
    invoiceItems = [];
    
    // Set invoice date to today
    const today = getToday();
    document.getElementById('invoiceDate').value = today;
    
    // Reset customer, staff, appointment
    document.getElementById('invoiceCustomerId').value = '';
    document.getElementById('invoiceCustomerSearch').value = '';
    document.getElementById('selectedCustomerInfo').textContent = '';
    
    document.getElementById('invoiceStaffId').value = '';
    document.getElementById('invoiceStaff').value = '';
    document.getElementById('selectedStaffInfo').textContent = '';
    
    document.getElementById('invoiceAppointmentId').value = '';
    document.getElementById('invoiceAppointmentSearch').value = '';
    document.getElementById('selectedAppointmentInfo').textContent = '';
    
    // Reset items and totals
    document.getElementById('invoiceDiscount').value = 0;
    document.getElementById('paymentMode').value = 'cash';
    
    renderInvoiceItems();
    calculateInvoiceTotal();
    
    // Setup search functionality
    setupInvoiceSearches();
    
    const modal = new bootstrap.Modal(document.getElementById('invoiceModal'));
    modal.show();
}

async function createInvoiceFromAppointment(appointmentId) {
    try {
        // Hide loading overlay if showing
        hideLoading();
        
        const appt = await API.getAppointment(appointmentId);
        
        // Pre-populate form with appointment details
        selectInvoiceCustomer(appt.customer_id, appt.customer_name, appt.customer_phone);
        
        // Set invoice date to appointment date
        const apptDate = new Date(appt.appt_datetime);
        const invoiceDateField = document.getElementById('invoiceDate');
        if (invoiceDateField) {
            invoiceDateField.value = apptDate.toISOString().split('T')[0];
        }
        
        // Set staff dropdown
        document.getElementById('invoiceStaff').value = appt.staff_id;
        document.getElementById('invoiceStaffId').value = appt.staff_id;
        const staff = window.billingStaff?.find(s => s.id === appt.staff_id);
        if (staff) {
            document.getElementById('selectedStaffInfo').textContent = `Selected: ${staff.name}`;
        }
        
        // Set appointment
        document.getElementById('invoiceAppointmentId').value = appointmentId;
        document.getElementById('selectedAppointmentInfo').textContent = `Selected: ${appt.customer_name} (${appt.service_name})`;
        
        // Add service automatically
        invoiceItems = [{
            item_type: 'service',
            item_id: appt.service_id,
            item_name: appt.service_name,
            quantity: 1,
            unit_price: parseFloat(appt.service_price),
            line_total: parseFloat(appt.service_price)
        }];
        
        renderInvoiceItems();
        calculateInvoiceTotal();
        
        showToast(`Auto-filled from appointment: ${appt.customer_name} - ${appt.service_name}`, 'info');
        
        const modal = new bootstrap.Modal(document.getElementById('invoiceModal'));
        modal.show();
    } catch (error) {
        showToast('Error loading appointment details: ' + error.message, 'error');
    }
}

async function saveInvoice() {
    const customerId = document.getElementById('invoiceCustomerId').value;
    const staffId = document.getElementById('invoiceStaffId').value;
    const invoiceDate = document.getElementById('invoiceDate').value;
    let paymentMode = document.getElementById('paymentMode').value;
    
    // Validate required fields
    if (!customerId) {
        showToast('Please select a customer', 'warning');
        return;
    }
    
    if (!staffId) {
        showToast('Please select staff', 'warning');
        return;
    }
    
    if (invoiceItems.length === 0) {
        showToast('Please add at least one item', 'warning');
        return;
    }
    
    // Validate invoice date is today
    const today = getToday();
    if (invoiceDate !== today) {
        showToast('Invoice date must be today. Cannot create invoices for past or future dates.', 'warning');
        return;
    }
    
    // Validate discount and calculate final total
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.line_total, 0);
    const discountInput = parseFloat(document.getElementById('invoiceDiscount').value || 0);
    
    // Validate discount is not negative
    if (discountInput < 0) {
        showToast('Discount cannot be negative', 'warning');
        return;
    }
    
    // Validate discount does not exceed subtotal
    if (discountInput > subtotal) {
        showToast('Discount cannot exceed subtotal amount. Subtotal: ₹' + formatCurrency(subtotal), 'warning');
        return;
    }
    
    // Calculate final total to ensure it's positive
    const discount = discountInput;
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.18;
    const totalAmount = taxableAmount + tax;
    
    // Validate total is positive
    if (totalAmount <= 0) {
        showToast('Invoice total cannot be zero or negative', 'warning');
        return;
    }
    
    // Validate and process split payment
    let cashAmount = 0;
    let onlineAmount = 0;
    
    if (paymentMode === 'split') {
        cashAmount = parseFloat(document.getElementById('cashAmount').value || 0);
        onlineAmount = parseFloat(document.getElementById('onlineAmount').value || 0);
        const actualTotal = cashAmount + onlineAmount;
        
        if (actualTotal !== totalAmount) {
            showToast(`Payment total (₹${formatCurrency(actualTotal)}) must equal invoice amount (₹${formatCurrency(totalAmount)})`, 'warning');
            return;
        }
        
        if (cashAmount < 0 || onlineAmount < 0) {
            showToast('Payment amounts cannot be negative', 'warning');
            return;
        }
        
        // Store split breakdown in payment_mode for tracking
        paymentMode = `split_cash${cashAmount}_online${onlineAmount}`;
    }
    
    const appointmentId = document.getElementById('invoiceAppointmentId').value || null;
    
    const data = {
        appointment_id: appointmentId ? parseInt(appointmentId) : null,
        customer_id: parseInt(customerId),
        staff_id: parseInt(staffId),
        items: invoiceItems,
        discount: discount,
        payment_mode: paymentMode
    };
    
    try {
        showLoading();
        const invoice = await API.createInvoice(data);
        
        // Show success message with appointment status update info
        let successMessage = 'Invoice created successfully!';
        if (appointmentId) {
            successMessage += ' Appointment marked as Completed.';
        }
        
        // Show payment breakdown for different modes
        if (document.getElementById('paymentMode').value === 'split') {
            successMessage += ` Payment: ₹${formatCurrency(cashAmount)} Cash + ₹${formatCurrency(onlineAmount)} Online.`;
        } else if (document.getElementById('paymentMode').value === 'card') {
            successMessage += ` Payment: Full amount via Card.`;
        } else if (document.getElementById('paymentMode').value === 'upi') {
            successMessage += ` Payment: Full amount via UPI.`;
        } else if (document.getElementById('paymentMode').value === 'wallet') {
            successMessage += ` Payment: Full amount via Wallet.`;
        } else if (document.getElementById('paymentMode').value === 'cash') {
            successMessage += ` Payment: Full amount in Cash.`;
        }
        
        showToast(successMessage, 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('invoiceModal'));
        if (modal) modal.hide();
        
        // Reset form fields - use actual element IDs from HTML
        const invoiceCustomerSearch = document.getElementById('invoiceCustomerSearch');
        const invoiceAppointmentSearch = document.getElementById('invoiceAppointmentSearch');
        const invoiceDate = document.getElementById('invoiceDate');
        const invoiceStaff = document.getElementById('invoiceStaff');
        const invoiceDiscount = document.getElementById('invoiceDiscount');
        const paymentMode = document.getElementById('paymentMode');
        const cashAmount = document.getElementById('cashAmount');
        const onlineAmount = document.getElementById('onlineAmount');
        const selectedAppointmentInfo = document.getElementById('selectedAppointmentInfo');
        const selectedCustomerInfo = document.getElementById('selectedCustomerInfo');
        const selectedStaffInfo = document.getElementById('selectedStaffInfo');
        const invoiceCustomerId = document.getElementById('invoiceCustomerId');
        const invoiceAppointmentId = document.getElementById('invoiceAppointmentId');
        const invoiceStaffId = document.getElementById('invoiceStaffId');
        
        // Only set if elements exist
        if (invoiceCustomerSearch) invoiceCustomerSearch.value = '';
        if (invoiceAppointmentSearch) invoiceAppointmentSearch.value = '';
        if (invoiceDate) invoiceDate.value = getToday();
        if (invoiceStaff) invoiceStaff.value = '';
        if (invoiceDiscount) invoiceDiscount.value = '0';
        if (paymentMode) paymentMode.value = 'cash';
        if (cashAmount) cashAmount.value = '';
        if (onlineAmount) onlineAmount.value = '';
        if (selectedAppointmentInfo) selectedAppointmentInfo.textContent = '';
        if (selectedCustomerInfo) selectedCustomerInfo.textContent = '';
        if (selectedStaffInfo) selectedStaffInfo.textContent = '';
        if (invoiceCustomerId) invoiceCustomerId.value = '';
        if (invoiceAppointmentId) invoiceAppointmentId.value = '';
        if (invoiceStaffId) invoiceStaffId.value = '';
        
        invoiceItems = [];
        renderInvoiceItems();
        calculateInvoiceTotal();
        
        // Refresh data without showing loading overlay to avoid blur
        loadBillingFormData().catch(err => console.error('Error loading form data:', err));
        await loadDailySalesStats();
        await applyInvoiceFilters();
        
        // Refresh inventory products if inventory page is currently visible
        if (typeof loadProducts === 'function' && document.querySelector('#productsTab')) {
            // Check if we can see the products list element
            const productsList = document.getElementById('productsList');
            if (productsList && productsList.offsetParent !== null) {
                // Inventory page is visible, reload products
                productsData = await API.getProducts();
                await loadProducts();
            }
        }
    } catch (error) {
        showToast('Error creating invoice: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Initialize invoice filters
async function initializeInvoiceFilters() {
    // Set today's date as default
    setInvoiceTodayFilter();
    
    // Load staff list for filter
    try {
        const staff = await API.getStaff();
        const activeStaff = staff.filter(s => s.active);
        const staffSelect = document.getElementById('filterInvoiceStaff');
        
        // Clear existing options except the first one (All Staff)
        while (staffSelect.options.length > 1) {
            staffSelect.removeChild(staffSelect.lastChild);
        }
        
        activeStaff.forEach(s => {
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = s.name;
            staffSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading staff:', error);
    }
    
    // Initial filter apply
    await applyInvoiceFilters();
}

function setInvoiceTodayFilter() {
    const today = getToday();
    document.getElementById('filterInvoiceFromDate').value = today;
    document.getElementById('filterInvoiceToDate').value = today;
    applyInvoiceFilters();
}

function clearInvoiceFilters() {
    // Reset to today's data
    const today = getToday();
    document.getElementById('filterInvoiceFromDate').value = today;
    document.getElementById('filterInvoiceToDate').value = today;
    document.getElementById('filterInvoiceCustomer').value = '';
    document.getElementById('filterInvoiceStaff').value = '';
    document.getElementById('filterInvoicePayment').value = '';
    applyInvoiceFilters();
}

async function applyInvoiceFilters() {
    try {
        const fromDate = document.getElementById('filterInvoiceFromDate').value;
        const toDate = document.getElementById('filterInvoiceToDate').value;
        const customerFilter = document.getElementById('filterInvoiceCustomer').value.toLowerCase();
        const staffId = document.getElementById('filterInvoiceStaff').value;
        const paymentMode = document.getElementById('filterInvoicePayment').value;
        
        // Validate dates
        if (fromDate && toDate && fromDate > toDate) {
            showToast('From date cannot be after To date', 'warning');
            return;
        }
        
        // Build API params
        let params = {};
        if (fromDate) params.start_date = fromDate;
        if (toDate) params.end_date = toDate;
        if (staffId) params.staff_id = staffId;
        
        // Fetch invoices
        let invoices = await API.getInvoices(params);
        
        // Apply client-side filters
        let filtered = invoices.filter(inv => {
            // Customer filter
            if (customerFilter && !inv.customer_name.toLowerCase().includes(customerFilter)) {
                return false;
            }
            
            // Payment mode filter
            if (paymentMode) {
                const invPaymentMode = inv.payment_mode.toLowerCase();
                if (invPaymentMode.includes(paymentMode)) {
                    return true;
                }
                // Handle split payment variations
                if (paymentMode === 'split' && invPaymentMode.includes('split')) {
                    return true;
                }
                return false;
            }
            
            return true;
        });
        
        // Render filtered invoices
        renderInvoicesTable(filtered);
        
        // Update stats
        updateInvoiceStats(filtered);
    } catch (error) {
        console.error('Error applying invoice filters:', error);
        showToast('Error applying filters: ' + error.message, 'error');
    }
}

function renderInvoicesTable(invoices) {
    const billingContent = document.getElementById('billingContent');
    
    if (!invoices || invoices.length === 0) {
        billingContent.innerHTML = `
            <div class="card">
                <div class="card-body text-center py-5 text-muted">
                    <i class="bi bi-inbox" style="font-size: 3rem;"></i>
                    <p class="mt-3">No invoices found matching your filters</p>
                </div>
            </div>
        `;
        return;
    }
    
    billingContent.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h5 class="mb-0">Invoices (${invoices.length})</h5>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Invoice #</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Staff</th>
                                <th>Amount</th>
                                <th>Payment Mode</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoices.map(inv => `
                                <tr>
                                    <td><strong>#${inv.id}</strong></td>
                                    <td>${moment(inv.invoice_date).format('DD MMM YYYY HH:mm')}</td>
                                    <td>
                                        <strong>${sanitizeHTML(inv.customer_name)}</strong><br>
                                        <small class="text-muted">${inv.customer_phone || '-'}</small>
                                    </td>
                                    <td>${sanitizeHTML(inv.staff_name)}</td>
                                    <td><strong>${formatCurrency(inv.total)}</strong></td>
                                    <td><span class="badge ${getPaymentModeBadgeClass(inv.payment_mode)}">${inv.payment_mode.toUpperCase()}</span></td>
                                    <td>
                                        <button class="btn btn-sm btn-primary" onclick="viewInvoice(${inv.id})">
                                            <i class="bi bi-eye"></i> View
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function getPaymentModeBadgeClass(mode) {
    switch(mode.toLowerCase()) {
        case 'cash': return 'bg-success';
        case 'card': return 'bg-primary';
        case 'upi': return 'bg-info';
        case 'wallet': return 'bg-warning';
        default: return mode.includes('split') ? 'bg-secondary' : 'bg-dark';
    }
}

function updateInvoiceStats(invoices) {
    if (!invoices || invoices.length === 0) {
        document.getElementById('todayRevenue').textContent = '₹0';
        document.getElementById('todayInvoices').textContent = '0';
        document.getElementById('cashPayments').textContent = '₹0';
        document.getElementById('digitalPayments').textContent = '₹0';
        return;
    }
    
    let totalRevenue = 0;
    let cashTotal = 0;
    let digitalTotal = 0;
    
    invoices.forEach(inv => {
        totalRevenue += parseFloat(inv.total || 0);
        const mode = inv.payment_mode.toLowerCase();
        
        if (mode === 'cash') {
            cashTotal += parseFloat(inv.total || 0);
        } else if (mode.includes('split')) {
            // For split, add proportionally (or track separately in backend)
            digitalTotal += parseFloat(inv.total || 0) * 0.5; // Estimate 50% digital
            cashTotal += parseFloat(inv.total || 0) * 0.5;
        } else {
            digitalTotal += parseFloat(inv.total || 0);
        }
    });
    
    document.getElementById('todayRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('todayInvoices').textContent = invoices.length;
    document.getElementById('cashPayments').textContent = formatCurrency(cashTotal);
    document.getElementById('digitalPayments').textContent = formatCurrency(digitalTotal);
}

async function viewInvoice(id) {
    try {
        showLoading();
        const invoice = await API.getInvoice(id);
        
        // Handle missing data
        if (!invoice) {
            showToast('Invoice not found', 'error');
            return;
        }
        
        // Ensure items array exists
        const items = invoice.items || [];
        
        const content = `
            <div id="printableInvoice">
                <div class="text-center mb-4">
                    <h3>SALON & SPA ERP</h3>
                    <p class="mb-0">Invoice #${invoice.id}</p>
                    <small>${formatDateTime(invoice.invoice_date)}</small>
                </div>
                
                <div class="row mb-4">
                    <div class="col-6">
                        <strong>Customer:</strong><br>
                        ${sanitizeHTML(invoice.customer_name || 'N/A')}<br>
                        ${invoice.customer_phone || 'N/A'}
                    </div>
                    <div class="col-6 text-end">
                        <strong>Staff:</strong><br>
                        ${sanitizeHTML(invoice.staff_name || 'N/A')}<br>
                        <span class="badge bg-info">${(invoice.payment_mode || 'CASH').toUpperCase()}</span>
                    </div>
                </div>
                
                <table class="table table-bordered">
                    <thead class="table-light">
                        <tr>
                            <th>Item</th>
                            <th>Type</th>
                            <th class="text-center">Qty</th>
                            <th class="text-end">Price</th>
                            <th class="text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.length > 0 ? items.map(item => `
                            <tr>
                                <td>${sanitizeHTML(item.item_name || 'N/A')}</td>
                                <td><span class="badge bg-secondary">${item.item_type || 'N/A'}</span></td>
                                <td class="text-center">${item.quantity || 0}</td>
                                <td class="text-end">${formatCurrency(item.unit_price || 0)}</td>
                                <td class="text-end">${formatCurrency(item.line_total || 0)}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="5" class="text-center text-muted">No items</td></tr>'}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="4" class="text-end"><strong>Subtotal:</strong></td>
                            <td class="text-end">${formatCurrency(invoice.subtotal || 0)}</td>
                        </tr>
                        <tr>
                            <td colspan="4" class="text-end"><strong>Discount:</strong></td>
                            <td class="text-end">-${formatCurrency(invoice.discount || 0)}</td>
                        </tr>
                        <tr>
                            <td colspan="4" class="text-end"><strong>Tax (18% GST):</strong></td>
                            <td class="text-end">${formatCurrency(invoice.tax || 0)}</td>
                        </tr>
                        <tr class="table-primary">
                            <td colspan="4" class="text-end"><strong>Total Amount:</strong></td>
                            <td class="text-end"><strong>${formatCurrency(invoice.total || 0)}</strong></td>
                        </tr>
                    </tfoot>
                </table>
                
                <div class="text-center mt-4">
                    <p class="mb-0">Thank you for your business!</p>
                    <small class="text-muted">This is a computer generated invoice</small>
                </div>
            </div>
        `;
        
        document.getElementById('invoiceViewContent').innerHTML = content;
        currentInvoice = invoice;
        
        const modal = new bootstrap.Modal(document.getElementById('invoiceViewModal'));
        modal.show();
    } catch (error) {
        showToast('Error loading invoice: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function printInvoice() {
    const printContent = document.getElementById('printableInvoice').innerHTML;
    const printWindow = window.open('', '', 'height=600,width=800');
    
    printWindow.document.write(`
        <html>
        <head>
            <title>Invoice #${currentInvoice.id}</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
            <style>
                body { padding: 20px; }
                @media print {
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            ${printContent}
            <script>
                window.onload = function() {
                    window.print();
                    setTimeout(function() { window.close(); }, 100);
                };
            </script>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}
