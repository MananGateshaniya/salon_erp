// Inventory Management Module

let productsData = [];
let vendorsData = [];
let purchaseOrdersData = [];

async function loadInventory() {
    const mainContent = document.getElementById('mainContent');
    
    mainContent.innerHTML = `
        <div class="row mb-4">
            <div class="col">
                <h2><i class="bi bi-box-seam"></i> Inventory Management</h2>
            </div>
            <div class="col-auto">
                <button class="btn btn-success" onclick="showProductModal()">
                    <i class="bi bi-plus-circle"></i> Add Product
                </button>
                <button class="btn btn-info" onclick="showPurchaseOrderModal()">
                    <i class="bi bi-cart-plus"></i> New Purchase Order
                </button>
                <button class="btn btn-warning" onclick="showVendorsModal()">
                    <i class="bi bi-shop"></i> Vendors
                </button>
            </div>
        </div>

        <!-- Tabs -->
        <ul class="nav nav-tabs mb-4" role="tablist">
            <li class="nav-item">
                <a class="nav-link active" data-bs-toggle="tab" href="#productsTab">
                    <i class="bi bi-box"></i> Products
                </a>
            </li>
            <li class="nav-link active" data-bs-toggle="tab" href="#lowStockTab">
                    <i class="bi bi-exclamation-triangle"></i> Low Stock
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" data-bs-toggle="tab" href="#purchaseOrdersTab">
                    <i class="bi bi-receipt"></i> Purchase Orders
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" data-bs-toggle="tab" href="#adjustmentsTab">
                    <i class="bi bi-arrow-left-right"></i> Stock Adjustments
                </a>
            </li>
        </ul>

        <!-- Tab Content -->
        <div class="tab-content">
            <!-- Products Tab -->
            <div class="tab-pane fade show active" id="productsTab">
                <div class="card">
                    <div class="card-header">
                        <div class="row align-items-center">
                            <div class="col">
                                <h5 class="mb-0">All Products</h5>
                            </div>
                            <div class="col-auto">
                                <input type="text" id="productSearch" class="form-control" 
                                       placeholder="Search products..." onkeyup="filterProducts()">
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <div id="productsList">
                            <div class="text-center py-5">
                                <div class="spinner-border text-primary" role="status"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Low Stock Tab -->
            <div class="tab-pane fade" id="lowStockTab">
                <div class="card">
                    <div class="card-header bg-warning">
                        <h5 class="mb-0"><i class="bi bi-exclamation-triangle"></i> Low Stock Alert</h5>
                    </div>
                    <div class="card-body">
                        <div id="lowStockList">
                            <div class="text-center py-5">
                                <div class="spinner-border text-warning" role="status"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Purchase Orders Tab -->
            <div class="tab-pane fade" id="purchaseOrdersTab">
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0">Purchase Orders</h5>
                    </div>
                    <div class="card-body">
                        <div id="purchaseOrdersList">
                            <div class="text-center py-5">
                                <div class="spinner-border text-primary" role="status"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Adjustments Tab -->
            <div class="tab-pane fade" id="adjustmentsTab">
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0">Stock Adjustment History</h5>
                    </div>
                    <div class="card-body">
                        <div id="adjustmentsList">
                            <div class="text-center py-5">
                                <div class="spinner-border text-primary" role="status"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Product Modal -->
        <div class="modal fade" id="productModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-box"></i> <span id="productModalTitle">Add Product</span>
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <!-- New Product Form -->
                        <div id="newProductForm">
                            <form id="productForm">
                                <input type="hidden" id="productId">
                                
                                <div class="mb-3">
                                    <label class="form-label">Product Name *</label>
                                    <input type="text" id="productName" class="form-control" required>
                                </div>
                                
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <label class="form-label">Unit *</label>
                                        <select id="productUnit" class="form-select" required>
                                            <option value="ml">Milliliters (ml)</option>
                                            <option value="gm">Grams (gm)</option>
                                            <option value="pcs">Pieces (pcs)</option>
                                            <option value="ltr">Liters (ltr)</option>
                                            <option value="kg">Kilograms (kg)</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Unit Cost *</label>
                                        <input type="number" id="productCost" class="form-control" step="0.01" required>
                                    </div>
                                </div>
                                
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <label class="form-label">Stock Size (per item) *</label>
                                        <div class="input-group">
                                            <input type="number" id="productStockSize" class="form-control" step="0.01" value="1" required>
                                            <span class="input-group-text" id="sizeUnitDisplay">ml</span>
                                        </div>
                                        <small class="text-muted">e.g., 20 (each item is 20ml/gm/etc)</small>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label" id="stockLabel">Stock Quantity (number of items) *</label>
                                        <input type="number" id="productStock" class="form-control" step="1" value="0" required>
                                        <small class="text-muted" id="stockHint">e.g., 30 (total 30 items)</small>
                                    </div>
                                </div>
                                
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <label class="form-label">Reorder Level *</label>
                                        <input type="number" id="productReorder" class="form-control" step="1" value="0" required>
                                        <small class="text-muted">Alert when quantity drops below this</small>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">Vendor</label>
                                    <select id="productVendor" class="form-select">
                                        <option value="">Select Vendor</option>
                                    </select>
                                </div>
                                
                                <div class="mb-3">
                                    <div class="form-check">
                                        <input type="checkbox" id="productResale" class="form-check-input">
                                        <label class="form-check-label" for="productResale">
                                            Available for direct sale to customers
                                        </label>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <!-- Existing Product Selection -->
                        <div id="existingProductForm" style="display: none;"></div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-danger" id="deleteProductBtn" style="display: none;" onclick="deleteProduct()">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                        <button type="button" class="btn btn-success" onclick="saveProduct()">
                            <i class="bi bi-save"></i> Save Product
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Stock Adjustment Modal -->
        <div class="modal fade" id="adjustmentModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-arrow-left-right"></i> Adjust Stock
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="adjustmentForm">
                            <input type="hidden" id="adjustProductId">
                            
                            <div class="mb-3">
                                <label class="form-label">Product</label>
                                <input type="text" id="adjustProductName" class="form-control" readonly>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">Current Stock</label>
                                <input type="text" id="adjustCurrentStock" class="form-control" readonly>
                            </div>
                            
                            <p class="text-muted"><small>Stock can only be increased through Purchase Orders. This form is for removals due to wastage, expiry, or damage.</small></p>
                            
                            <div class="mb-3">
                                <label class="form-label">Quantity to Remove *</label>
                                <input type="number" id="adjustQuantity" class="form-control" step="1" required min="1">
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">Reason *</label>
                                <select id="adjustReason" class="form-select" required>
                                    <option value="wastage">Wastage</option>
                                    <option value="expiry">Expiry</option>
                                    <option value="damage">Damage</option>
                                    <option value="correction">Stock Correction</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveAdjustment()">
                            <i class="bi bi-save"></i> Save Adjustment
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Purchase Order Modal -->
        <div class="modal fade" id="purchaseOrderModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-cart-plus"></i> Create Purchase Order
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="purchaseOrderForm">
                            <div class="mb-3">
                                <label class="form-label">Vendor *</label>
                                <select id="poVendor" class="form-select" required onchange="filterProductsByVendor()">
                                    <option value="">Select Vendor</option>
                                </select>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">Product *</label>
                                <select id="poProduct" class="form-select" required>
                                    <option value="">Select Product</option>
                                </select>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">Quantity (whole numbers only) *</label>
                                <input type="number" id="poQuantity" class="form-control" step="1" min="1" required>
                                <small class="text-muted">Enter quantity as whole numbers (e.g., 10, 25, 100)</small>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-info" onclick="savePurchaseOrder()">
                            <i class="bi bi-save"></i> Create PO
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Vendors Modal -->
        <div class="modal fade" id="vendorsModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-shop"></i> Vendors
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <button class="btn btn-sm btn-primary" onclick="showAddVendorForm()">
                                    <i class="bi bi-plus"></i> Add New Vendor
                                </button>
                            </div>
                            <div class="col-md-6">
                                <input type="text" id="vendorSearch" class="form-control form-control-sm" 
                                       placeholder="Search vendors..." onkeyup="filterVendors()">
                            </div>
                        </div>
                        
                        <div id="addVendorForm" style="display: none;" class="card mb-3">
                            <div class="card-body">
                                <h6>New Vendor</h6>
                                <div class="row">
                                    <div class="col-md-4">
                                        <input type="text" id="newVendorName" class="form-control" placeholder="Vendor Name *">
                                    </div>
                                    <div class="col-md-3">
                                        <input type="text" id="newVendorPhone" class="form-control" placeholder="Phone">
                                    </div>
                                    <div class="col-md-3">
                                        <input type="email" id="newVendorEmail" class="form-control" placeholder="Email">
                                    </div>
                                    <div class="col-md-2">
                                        <button class="btn btn-success w-100" onclick="saveVendor()">Save</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div id="vendorsList">
                            <div class="text-center py-3">
                                <div class="spinner-border text-primary" role="status"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    await loadAllInventoryData();
    
    // Add event listeners for tab changes
    document.querySelectorAll('a[data-bs-toggle="tab"]').forEach(tab => {
        tab.addEventListener('shown.bs.tab', async (e) => {
            const target = e.target.getAttribute('href');
            if (target === '#lowStockTab') {
                await loadLowStock();
            } else if (target === '#purchaseOrdersTab') {
                await loadPurchaseOrders();
            } else if (target === '#adjustmentsTab') {
                await loadAdjustments();
            }
        });
    });
}

async function loadAllInventoryData() {
    try {
        [productsData, vendorsData] = await Promise.all([
            API.getProducts(),
            API.getVendors()
        ]);
        
        await loadProducts();
        populateVendorDropdowns();
        
        // Refresh low stock tab if it's visible
        await loadLowStock();
    } catch (error) {
        console.error('Error loading inventory data:', error);
        showToast('Error loading inventory data: ' + error.message, 'error');
    }
}

function populateVendorDropdowns() {
    const vendorSelects = document.querySelectorAll('#productVendor, #poVendor');
    vendorSelects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '<option value="">Select Vendor</option>' +
            vendorsData.map(v => `<option value="${v.id}">${sanitizeHTML(v.name)}</option>`).join('');
        if (currentValue) select.value = currentValue;
    });
    
    // Populate product select for PO
    const productSelect = document.getElementById('poProduct');
    if (productSelect) {
        productSelect.innerHTML = '<option value="">Select Product</option>' +
            productsData.map(p => `<option value="${p.id}">${sanitizeHTML(p.name)} (${parseInt(p.stock_qty)}${p.stock_size}${p.unit})</option>`).join('');
    }
}

async function loadProducts() {
    const productsList = document.getElementById('productsList');
    
    if (productsData.length === 0) {
        productsList.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="bi bi-box" style="font-size: 3rem;"></i>
                <p class="mt-3">No products found</p>
                <button class="btn btn-success" onclick="showProductModal()">
                    <i class="bi bi-plus-circle"></i> Add First Product
                </button>
            </div>
        `;
        return;
    }
    
    productsList.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover" id="productsTable">
                <thead>
                    <tr>
                        <th>Product Name</th>
                        <th>Stock</th>
                        <th>Reorder Level</th>
                        <th>Unit Cost</th>
                        <th>Vendor</th>
                        <th>Type</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${productsData.map(product => `
                        <tr ${product.stock_qty <= product.reorder_level ? 'class="table-warning"' : ''}>
                            <td><strong>${sanitizeHTML(product.name)}</strong></td>
                            <td>
                                ${parseInt(product.stock_qty)}(${product.stock_size}${product.unit})
                                ${product.stock_qty <= product.reorder_level ? 
                                    '<i class="bi bi-exclamation-triangle text-warning ms-2" title="Low Stock"></i>' : ''}
                            </td>
                            <td>${parseInt(product.reorder_level)}</td>
                            <td>${formatCurrency(product.unit_cost || 0)}</td>
                            <td>${product.vendor_name ? sanitizeHTML(product.vendor_name) : '-'}</td>
                            <td>
                                ${product.is_resale ? 
                                    '<span class="badge bg-info">Resale</span>' : 
                                    '<span class="badge bg-secondary">Consumable</span>'}
                            </td>
                            <td>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-primary btn-icon" onclick="showAdjustmentModal(${product.id})" title="Adjust Stock">
                                        <i class="bi bi-arrow-left-right"></i>
                                    </button>
                                    <button class="btn btn-warning btn-icon" onclick="editProduct(${product.id})" title="Edit">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn btn-danger btn-icon" onclick="confirmDeleteProduct(${product.id})" title="Delete">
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
}

function filterProducts() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const table = document.getElementById('productsTable');
    const rows = table.getElementsByTagName('tr');
    
    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    }
}

async function loadLowStock() {
    try {
        const lowStockProducts = await API.getLowStockProducts();
        const lowStockList = document.getElementById('lowStockList');
        
        if (lowStockProducts.length === 0) {
            lowStockList.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-check-circle" style="font-size: 3rem; color: #28a745;"></i>
                    <p class="mt-3">All products are adequately stocked!</p>
                </div>
            `;
            return;
        }
        
        lowStockList.innerHTML = `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Product Name</th>
                            <th>Current Stock</th>
                            <th>Reorder Level</th>
                            <th>Vendor</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${lowStockProducts.map(product => `
                            <tr>
                                <td><strong>${sanitizeHTML(product.name)}</strong></td>
                                <td class="text-danger">
                                    <strong>${parseInt(product.stock_qty)}(${product.stock_size}${product.unit})</strong>
                                </td>
                                <td>${parseInt(product.reorder_level)}</td>
                                <td>${product.vendor_name ? sanitizeHTML(product.vendor_name) : '-'}</td>
                                <td>
                                    <button class="btn btn-sm btn-info" onclick="createPOForProduct(${product.id})">
                                        <i class="bi bi-cart-plus"></i> Create PO
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading low stock:', error);
    }
}

async function loadPurchaseOrders() {
    try {
        purchaseOrdersData = await API.getPurchaseOrders();
        const poList = document.getElementById('purchaseOrdersList');
        
        if (purchaseOrdersData.length === 0) {
            poList.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-receipt" style="font-size: 3rem;"></i>
                    <p class="mt-3">No purchase orders found</p>
                </div>
            `;
            return;
        }
        
        poList.innerHTML = `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>PO #</th>
                            <th>Date</th>
                            <th>Vendor</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${purchaseOrdersData.map(po => `
                            <tr>
                                <td><strong>#${po.id}</strong></td>
                                <td>${formatDate(po.ordered_on, 'DD MMM YYYY')}</td>
                                <td>${sanitizeHTML(po.vendor_name)}</td>
                                <td>${sanitizeHTML(po.product_name)}</td>
                                <td>${parseInt(po.qty_ordered)}(${po.stock_size}${po.unit})</td>
                                <td>${getStatusBadge(po.status)}</td>
                                <td>
                                    ${po.status === 'pending' ? `
                                        <button class="btn btn-sm btn-success" onclick="receivePO(${po.id})">
                                            <i class="bi bi-check-circle"></i> Receive
                                        </button>
                                    ` : `
                                        <small class="text-muted">Received on ${formatDate(po.received_on, 'DD MMM')}</small>
                                    `}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading purchase orders:', error);
    }
}

async function loadAdjustments() {
    try {
        const adjustments = await API.getStockAdjustments();
        const adjustmentsList = document.getElementById('adjustmentsList');
        
        if (adjustments.length === 0) {
            adjustmentsList.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-arrow-left-right" style="font-size: 3rem;"></i>
                    <p class="mt-3">No stock adjustments recorded</p>
                </div>
            `;
            return;
        }
        
        adjustmentsList.innerHTML = `
            <div class="table-responsive">
                <table class="table table-sm table-equal-cols">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Product</th>
                            <th>Change</th>
                            <th>Reason</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${adjustments.map(adj => `
                            <tr>
                                <td>${formatDateTime(adj.adjusted_on, 'DD MMM YYYY, HH:mm')}</td>
                                <td>${sanitizeHTML(adj.product_name)}</td>
                                <td>
                                    <span class="badge ${adj.qty_change > 0 ? 'bg-success' : 'bg-danger'}">
                                        ${adj.qty_change > 0 ? '+' : ''}${adj.qty_change} ${adj.unit}
                                    </span>
                                </td>
                                <td>${adj.reason}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading adjustments:', error);
    }
}

function showProductModal() {
    document.getElementById('productModalTitle').textContent = 'Add Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    
    // Show stock field and hide delete button when adding
    document.getElementById('productStock').parentElement.parentElement.style.display = 'flex';
    document.getElementById('deleteProductBtn').style.display = 'none';
    
    // Add unit change listener
    document.getElementById('productUnit').addEventListener('change', function() {
        document.getElementById('sizeUnitDisplay').textContent = this.value;
    });
    document.getElementById('sizeUnitDisplay').textContent = document.getElementById('productUnit').value;
    
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

function toggleProductMode() {
    const mode = document.getElementById('productMode').value;
    const newProductForm = document.getElementById('newProductForm');
    const existingProductForm = document.getElementById('existingProductForm');
    
    if (mode === 'new') {
        newProductForm.style.display = 'block';
        existingProductForm.style.display = 'none';
        document.getElementById('productModeSelector').style.display = 'block';
    } else {
        newProductForm.style.display = 'none';
        existingProductForm.style.display = 'block';
        loadProductSearchResults();
    }
}

function loadProductSearchResults() {
    const resultsDiv = document.getElementById('productSearchResults');
    resultsDiv.innerHTML = productsData.map(p => `
        <button type="button" class="list-group-item list-group-item-action" 
                onclick="selectExistingProduct(${p.id}, '${sanitizeHTML(p.name)}', ${p.stock_qty}, '${p.unit}', ${p.stock_size})">
            <strong>${sanitizeHTML(p.name)}</strong><br>
            <small class="text-muted">Stock: ${parseInt(p.stock_qty)}(${p.stock_size}${p.unit}) | Cost: ${formatCurrency(p.unit_cost)}</small>
        </button>
    `).join('');
}

function searchAvailableProducts() {
    const query = document.getElementById('productSearchInput').value.toLowerCase();
    const resultsDiv = document.getElementById('productSearchResults');
    
    if (query.length === 0) {
        loadProductSearchResults();
        return;
    }
    
    const filtered = productsData.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.unit.toLowerCase().includes(query)
    );
    
    resultsDiv.innerHTML = filtered.map(p => `
        <button type="button" class="list-group-item list-group-item-action" 
                onclick="selectExistingProduct(${p.id}, '${sanitizeHTML(p.name)}', ${p.stock_qty}, '${p.unit}')">
            <strong>${sanitizeHTML(p.name)}</strong><br>
            <small class="text-muted">Stock: ${parseInt(p.stock_qty)} ${p.unit} | Cost: ${formatCurrency(p.unit_cost)}</small>
        </button>
    `).join('');
}

function selectExistingProduct(id, name, stock, unit, stockSize) {
    document.getElementById('selectedExistingProductId').value = id;
    document.getElementById('selectedProductInfo').textContent = `Selected: ${name} (Stock: ${parseInt(stock)}(${stockSize}${unit}))`;
}

async function editProduct(id) {
    const product = productsData.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('productModalTitle').textContent = 'Edit Product';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productUnit').value = product.unit;
    document.getElementById('productStockSize').value = product.stock_size || 1;
    document.getElementById('productCost').value = product.unit_cost;
    document.getElementById('productStock').value = parseInt(product.stock_qty);
    document.getElementById('productReorder').value = parseInt(product.reorder_level);
    document.getElementById('productVendor').value = product.vendor_id || '';
    document.getElementById('productResale').checked = product.is_resale;
    
    // Hide stock field and show delete button when editing
    document.getElementById('productStock').parentElement.parentElement.style.display = 'none';
    document.getElementById('deleteProductBtn').style.display = 'inline-block';
    
    // Update size unit display
    document.getElementById('sizeUnitDisplay').textContent = product.unit;
    
    // Add unit change listener
    document.getElementById('productUnit').addEventListener('change', function() {
        document.getElementById('sizeUnitDisplay').textContent = this.value;
    });
    
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

async function saveProduct() {
    await saveNewProduct();
}

async function deleteProduct() {
    const productId = document.getElementById('productId').value;
    if (!productId || !confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        return;
    }
    
    try {
        showLoading();
        await API.deleteProduct(productId);
        showToast('Product deleted successfully', 'success');
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        await loadAllInventoryData();
    } catch (error) {
        showToast('Error deleting product: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function confirmDeleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        return;
    }
    
    try {
        showLoading();
        await API.deleteProduct(productId);
        showToast('Product deleted successfully', 'success');
        await loadAllInventoryData();
    } catch (error) {
        showToast('Error deleting product: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function saveNewProduct() {
    const form = document.getElementById('productForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const productId = document.getElementById('productId').value;
    const data = {
        name: document.getElementById('productName').value,
        unit: document.getElementById('productUnit').value,
        stock_size: parseFloat(document.getElementById('productStockSize').value) || 1,
        stock_qty: parseFloat(document.getElementById('productStock').value),
        reorder_level: parseFloat(document.getElementById('productReorder').value),
        unit_cost: parseFloat(document.getElementById('productCost').value),
        vendor_id: document.getElementById('productVendor').value || null,
        is_resale: document.getElementById('productResale').checked
    };
    
    try {
        showLoading();
        
        if (productId) {
            await API.updateProduct(productId, data);
            showToast('Product updated successfully', 'success');
        } else {
            await API.createProduct(data);
            showToast('Product added successfully', 'success');
        }
        
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        await loadAllInventoryData();
    } catch (error) {
        showToast('Error saving product: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function saveExistingProductSelection() {
    const selectedId = document.getElementById('selectedExistingProductId').value;
    
    if (!selectedId) {
        showToast('Please select a product from the list', 'warning');
        return;
    }
    
    // This just closes the modal - selection is now complete
    showToast('Product selected successfully', 'success');
    bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
}

async function saveProduct_old() {
    const form = document.getElementById('productForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const productId = document.getElementById('productId').value;
    const data = {
        name: document.getElementById('productName').value,
        unit: document.getElementById('productUnit').value,
        unit_cost: parseFloat(document.getElementById('productCost').value),
        stock_qty: parseFloat(document.getElementById('productStock').value),
        reorder_level: parseFloat(document.getElementById('productReorder').value),
        vendor_id: document.getElementById('productVendor').value || null,
        is_resale: document.getElementById('productResale').checked
    };
    
    try {
        showLoading();
        
        if (productId) {
            await API.updateProduct(productId, data);
            showToast('Product updated successfully', 'success');
        } else {
            await API.createProduct(data);
            showToast('Product added successfully', 'success');
        }
        
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        await loadAllInventoryData();
    } catch (error) {
        showToast('Error saving product: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function showAdjustmentModal(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('adjustProductId').value = product.id;
    document.getElementById('adjustProductName').value = product.name;
    document.getElementById('adjustCurrentStock').value = `${product.stock_qty}(${product.stock_size}${product.unit})`;
    document.getElementById('adjustQuantity').value = '';
    document.getElementById('adjustReason').value = 'correction';
    
    const modal = new bootstrap.Modal(document.getElementById('adjustmentModal'));
    modal.show();
}

async function saveAdjustment() {
    const form = document.getElementById('adjustmentForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const productId = document.getElementById('adjustProductId').value;
    let quantity = parseFloat(document.getElementById('adjustQuantity').value);
    const reason = document.getElementById('adjustReason').value;
    
    // ALWAYS make quantity negative for stock removal (stock can only increase via PO)
    quantity = -Math.abs(quantity);
    
    try {
        showLoading();
        await API.adjustStock(productId, { qty_change: quantity, reason });
        showToast('Stock adjusted successfully', 'success');
        
        bootstrap.Modal.getInstance(document.getElementById('adjustmentModal')).hide();
        await loadAllInventoryData();
    } catch (error) {
        showToast('Error adjusting stock: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function showPurchaseOrderModal() {
    document.getElementById('purchaseOrderForm').reset();
    document.getElementById('poProduct').innerHTML = '<option value="">Select Product</option>';
    
    // Add real-time validation to quantity input
    const qtyInput = document.getElementById('poQuantity');
    qtyInput.addEventListener('input', function() {
        const value = this.value;
        if (value && !Number.isInteger(parseFloat(value))) {
            this.classList.add('is-invalid');
        } else {
            this.classList.remove('is-invalid');
        }
    });
    
    const modal = new bootstrap.Modal(document.getElementById('purchaseOrderModal'));
    modal.show();
}

function filterProductsByVendor() {
    const vendorId = document.getElementById('poVendor').value;
    const productSelect = document.getElementById('poProduct');
    
    if (!vendorId) {
        productSelect.innerHTML = '<option value="">Select Product</option>';
        return;
    }
    
    // Filter products that belong to the selected vendor
    const vendorProducts = productsData.filter(p => p.vendor_id === parseInt(vendorId));
    
    productSelect.innerHTML = '<option value="">Select Product</option>' +
        vendorProducts.map(p => `<option value="${p.id}">${sanitizeHTML(p.name)} (${p.stock_qty}(${p.stock_size}${p.unit}))</option>`).join('');
}

function createPOForProduct(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('poVendor').value = product.vendor_id || '';
    filterProductsByVendor(); // Filter products by vendor
    document.getElementById('poProduct').value = productId;
    
    // Suggest quantity as 2x reorder level
    const suggestedQty = product.reorder_level * 2;
    document.getElementById('poQuantity').value = suggestedQty;
    
    const modal = new bootstrap.Modal(document.getElementById('purchaseOrderModal'));
    modal.show();
}

async function savePurchaseOrder() {
    const form = document.getElementById('purchaseOrderForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const vendorId = document.getElementById('poVendor').value;
    const productId = document.getElementById('poProduct').value;
    const qtyInput = document.getElementById('poQuantity').value;
    
    // Validate vendor and product selected
    if (!vendorId) {
        showToast('Please select a vendor', 'warning');
        return;
    }
    
    if (!productId) {
        showToast('Please select a product', 'warning');
        return;
    }
    
    // Validate quantity
    if (!qtyInput || qtyInput.trim() === '') {
        showToast('Please enter quantity', 'warning');
        return;
    }
    
    const qty = parseFloat(qtyInput);
    
    // Check if it's a whole number
    if (!Number.isInteger(qty)) {
        showToast('Quantity must be a whole number (e.g., 10, 25, 100). Decimal values are not allowed.', 'error');
        document.getElementById('poQuantity').focus();
        return;
    }
    
    // Check if quantity is positive
    if (qty <= 0) {
        showToast('Quantity must be greater than 0', 'warning');
        document.getElementById('poQuantity').focus();
        return;
    }
    
    const data = {
        vendor_id: parseInt(vendorId),
        product_id: parseInt(productId),
        qty_ordered: qty
    };
    
    try {
        showLoading();
        await API.createPurchaseOrder(data);
        showToast('Purchase order created successfully', 'success');
        
        bootstrap.Modal.getInstance(document.getElementById('purchaseOrderModal')).hide();
        form.reset();
        
        // Reload PO list and switch to PO tab
        await loadPurchaseOrders();
        document.querySelector('a[href="#purchaseOrdersTab"]').click();
    } catch (error) {
        showToast('Error creating purchase order: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function receivePO(id) {
    if (!confirm('Mark this purchase order as received?')) return;
    
    try {
        showLoading();
        await API.receivePurchaseOrder(id);
        showToast('Purchase order received successfully', 'success');
        await loadPurchaseOrders();
        await loadAllInventoryData();
    } catch (error) {
        showToast('Error receiving purchase order: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function showVendorsModal() {
    const modal = new bootstrap.Modal(document.getElementById('vendorsModal'));
    modal.show();
    await loadVendorsList();
}

async function loadVendorsList() {
    const vendorsList = document.getElementById('vendorsList');
    
    try {
        vendorsData = await API.getVendors();
        
        if (vendorsData.length === 0) {
            vendorsList.innerHTML = `
                <div class="text-center py-3 text-muted">
                    <p>No vendors found</p>
                </div>
            `;
            return;
        }
        
        vendorsList.innerHTML = `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Email</th>
                            <th width="150">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${vendorsData.map(v => `
                            <tr>
                                <td><strong>${sanitizeHTML(v.name)}</strong></td>
                                <td>${v.phone || '-'}</td>
                                <td>${v.email || '-'}</td>
                                <td>
                                    <div class="btn-group btn-group-sm" role="group">
                                        <button class="btn btn-outline-primary" onclick="editVendor(${v.id})" title="Edit">
                                            <i class="bi bi-pencil"></i> Edit
                                        </button>
                                        <button class="btn btn-outline-danger" onclick="confirmDeleteVendor(${v.id})" title="Delete">
                                            <i class="bi bi-trash"></i> Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading vendors:', error);
        showToast('Error loading vendors', 'error');
    }
}

function showAddVendorForm() {
    const form = document.getElementById('addVendorForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

async function saveVendor() {
    const name = document.getElementById('newVendorName').value.trim();
    if (!name) {
        showToast('Please enter vendor name', 'warning');
        return;
    }
    
    const data = {
        name: name,
        phone: document.getElementById('newVendorPhone').value.trim(),
        email: document.getElementById('newVendorEmail').value.trim()
    };
    
    try {
        showLoading();
        await API.createVendor(data);
        showToast('Vendor added successfully', 'success');
        
        document.getElementById('newVendorName').value = '';
        document.getElementById('newVendorPhone').value = '';
        document.getElementById('newVendorEmail').value = '';
        document.getElementById('addVendorForm').style.display = 'none';
        
        await loadVendorsList();
        vendorsData = await API.getVendors();
        populateVendorDropdowns();
    } catch (error) {
        showToast('Error adding vendor: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Edit Vendor
async function editVendor(id) {
    try {
        const vendor = vendorsData.find(v => v.id === id);
        if (!vendor) {
            showToast('Vendor not found', 'error');
            return;
        }
        
        // Create edit modal
        const editModalHTML = `
            <div class="modal fade" id="editVendorModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-pencil"></i> Edit Vendor
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="editVendorForm">
                                <input type="hidden" id="editVendorId" value="${vendor.id}">
                                
                                <div class="mb-3">
                                    <label class="form-label">Vendor Name *</label>
                                    <input type="text" class="form-control" id="editVendorName" 
                                           value="${sanitizeHTML(vendor.name)}" required>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">Phone</label>
                                    <input type="tel" class="form-control" id="editVendorPhone" 
                                           value="${vendor.phone || ''}">
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">Email</label>
                                    <input type="email" class="form-control" id="editVendorEmail" 
                                           value="${vendor.email || ''}">
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" onclick="updateVendor()">
                                <i class="bi bi-save"></i> Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing edit modal if any
        const existingModal = document.getElementById('editVendorModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', editModalHTML);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('editVendorModal'));
        modal.show();
        
        // Cleanup on hide
        document.getElementById('editVendorModal').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        console.error('Error editing vendor:', error);
        showToast('Error loading vendor data', 'error');
    }
}

// Update Vendor
async function updateVendor() {
    const id = document.getElementById('editVendorId').value;
    const name = document.getElementById('editVendorName').value.trim();
    
    if (!name) {
        showToast('Please enter vendor name', 'warning');
        return;
    }
    
    const data = {
        name: name,
        phone: document.getElementById('editVendorPhone').value.trim(),
        email: document.getElementById('editVendorEmail').value.trim()
    };
    
    try {
        showLoading();
        await API.updateVendor(id, data);
        showToast('Vendor updated successfully', 'success');
        
        // Close edit modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editVendorModal'));
        if (modal) modal.hide();
        
        // Reload vendors list
        await loadVendorsList();
        vendorsData = await API.getVendors();
        populateVendorDropdowns();
    } catch (error) {
        showToast('Error updating vendor: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Confirm Delete Vendor
function confirmDeleteVendor(id) {
    const vendor = vendorsData.find(v => v.id === id);
    if (!vendor) {
        showToast('Vendor not found', 'error');
        return;
    }
    
    // Create confirmation modal
    const confirmModalHTML = `
        <div class="modal fade" id="confirmDeleteVendorModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title">
                            <i class="bi bi-exclamation-triangle"></i> Confirm Delete
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>Are you sure you want to delete this vendor?</p>
                        <div class="alert alert-warning">
                            <strong>${sanitizeHTML(vendor.name)}</strong>
                        </div>
                        <p class="text-muted small">
                            <i class="bi bi-info-circle"></i> This action cannot be undone.
                        </p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-danger" onclick="deleteVendor(${id})">
                            <i class="bi bi-trash"></i> Delete Vendor
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing confirm modal if any
    const existingModal = document.getElementById('confirmDeleteVendorModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', confirmModalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('confirmDeleteVendorModal'));
    modal.show();
    
    // Cleanup on hide
    document.getElementById('confirmDeleteVendorModal').addEventListener('hidden.bs.modal', function () {
        this.remove();
    });
}

// Delete Vendor
async function deleteVendor(id) {
    try {
        showLoading();
        const response = await fetch(`/api/inventory/vendors/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            // Check if vendor has related records
            if (data.hasRelatedRecords) {
                showToast(
                    `Cannot delete vendor. It has ${data.productsCount || 0} products and ${data.purchaseOrdersCount || 0} purchase orders.`, 
                    'error'
                );
                
                // Close confirm modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('confirmDeleteVendorModal'));
                if (modal) modal.hide();
                hideLoading();
                return;
            }
            throw new Error(data.error || 'Failed to delete vendor');
        }
        
        showToast('Vendor deleted successfully', 'success');
        
        // Close confirm modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('confirmDeleteVendorModal'));
        if (modal) modal.hide();
        
        // Reload vendors list
        await loadVendorsList();
        vendorsData = await API.getVendors();
        populateVendorDropdowns();
    } catch (error) {
        showToast('Error deleting vendor: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Filter Vendors
function filterVendors() {
    const searchText = document.getElementById('vendorSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#vendorsList tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchText)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}
