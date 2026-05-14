
let state = {
    'purchase-orders': [],
    'receipt-reports': [],
    'inventory': [],
    'material-requests': [],
    'reconciliation': [],
    'transfers': [],
    'partner-requests': []
};

let currentTab = 'dashboard';
let debounceTimer;

// --- LOAD DEFAULT DATA ---
function loadDataFromStorage() {
    const savedData = localStorage.getItem("steelflow_state");
    if (savedData) {
        state = JSON.parse(savedData);
    } else {
        state = {
            'purchase-orders': [
                { id: 'PO-1001', supplier: 'Tata Steel', material: 'Steel Rods', quantity: 500, unit: 'kgs', date: '2024-05-10', status: 'Approved' },
                { id: 'PO-1002', supplier: 'JSW Steel', material: 'Wire Coils', quantity: 200, unit: 'kgs', date: '2024-05-11', status: 'Draft' },
                { id: 'PO-1003', supplier: 'Arjas Steel', material: 'Pipes', quantity: 100, unit: 'pcs', date: '2024-05-12', status: 'Approved' }
            ],
            'receipt-reports': [
                { id: 'REC-501', po: 'PO-1002', supplier: 'JSW Steel', material: 'Wire Coils', received: 200, date: '2024-05-12', status: 'Accepted' }
            ],
            'inventory': [
                { id: 'SKU-001', name: 'Steel Rods', category: 'Raw Material', quantity: 1200, unit: 'kgs', location: 'Rack A-12', minStock: 100, status: 'In Stock' },
                { id: 'SKU-002', name: 'Wire Coils', category: 'Raw Material', quantity: 45, unit: 'units', location: 'Rack B-05', minStock: 100, status: 'Low Stock' },
                { id: 'SKU-003', name: 'Industrial Pipes', category: 'Finished Goods', quantity: 300, unit: 'meters', location: 'Zone C', minStock: 50, status: 'In Stock' },
                { id: 'SKU-004', name: 'Lubricant', category: 'Raw Material', quantity: 50, unit: 'liters', location: 'Zone A', minStock: 30, status: 'In Stock' },
                { id: 'SKU-005', name: 'Boxes', category: 'Finished Goods', quantity: 500, unit: 'pcs', location: 'Warehouse A', minStock: 100, status: 'In Stock' }
            ],
            'material-requests': [
                { id: 'REQ-201', dept: 'Production', material: 'Steel Rods', quantity: 100, unit: 'kgs', date: '2024-05-12', status: 'Pending' },
                { id: 'REQ-202', dept: 'Maintenance', material: 'Lubricant', quantity: 20, unit: 'liters', date: '2024-05-13', status: 'Approved' },
                { id: 'REQ-203', dept: 'Packaging', material: 'Boxes', quantity: 100, unit: 'pcs', date: '2024-05-14', status: 'Pending' }
            ],
            'reconciliation': [
                { id: 'REC-001', item: 'Steel Rods', systemQty: 1200, physicalQty: 1195, diff: -5, unit: 'kgs', date: '2024-05-10', status: 'Adjusted' },
                { id: 'REC-002', item: 'Wire Coils', systemQty: 45, physicalQty: 44, diff: -1, unit: 'units', date: '2024-05-11', status: 'Adjusted' },
                { id: 'REC-003', item: 'Industrial Pipes', systemQty: 300, physicalQty: 300, diff: 0, unit: 'meters', date: '2024-05-12', status: 'Verified' },
                { id: 'REC-004', item: 'Lubricant', systemQty: 50, physicalQty: 48, diff: -2, unit: 'liters', date: '2024-05-13', status: 'Pending' },
                { id: 'REC-005', item: 'Boxes', systemQty: 500, physicalQty: 510, diff: 10, unit: 'pcs', date: '2024-05-14', status: 'Pending' }
            ],
            'transfers': [
                { id: 'TRF-001', item: 'Steel Rods', from: 'Rack A-12', to: 'Rack A-15', quantity: 200, unit: 'kgs', date: '2024-05-10', status: 'Completed' },
                { id: 'TRF-002', item: 'Wire Coils', from: 'Rack B-05', to: 'Rack B-08', quantity: 20, unit: 'units', date: '2024-05-11', status: 'In Transit' },
                { id: 'TRF-003', item: 'Industrial Pipes', from: 'Zone C', to: 'Zone D', quantity: 50, unit: 'meters', date: '2024-05-12', status: 'Pending' },
                { id: 'TRF-004', item: 'Lubricant', from: 'Zone A', to: 'Maintenance Shed', quantity: 20, unit: 'liters', date: '2024-05-13', status: 'Completed' },
                { id: 'TRF-005', item: 'Boxes', from: 'Warehouse A', to: 'Packaging Section', quantity: 200, unit: 'pcs', date: '2024-05-14', status: 'In Transit' },
                { id: 'TRF-006', item: 'Steel Rods', from: 'Rack A-15', to: 'Production Floor', quantity: 300, unit: 'kgs', date: '2024-05-15', status: 'Pending' }
            ],
            'partner-requests': [
                { id: 'PR-301', partner: 'Tata Steel', type: 'Delivery Update', subject: 'Logistics delay PO-1001', date: '2024-05-10', status: 'In Progress' },
                { id: 'PR-302', partner: 'JSW Steel', type: 'Return Request', subject: 'Damaged coils reporting', date: '2024-05-11', status: 'Open' },
                { id: 'PR-303', partner: 'Arjas Steel', type: 'Payment Query', subject: 'Invoice #8829 clarification', date: '2024-05-12', status: 'Resolved' }
            ]
        };
    }
}

function saveDataToStorage() {
    localStorage.setItem("steelflow_state", JSON.stringify(state));
}

// --- CONFIGURATION ---
const tabConfig = {
    'dashboard': { title: 'Dashboard', btn: null, fields: [] },
    'purchase-orders': { title: 'Purchase Orders', btn: 'New PO', fields: ['Supplier', 'Material', 'Quantity', 'Date'] },
    'receipt-reports': { title: 'Receipt Reports', btn: 'Receive Goods', fields: [] },
    'inventory': { title: 'Inventory', btn: 'Add Item', fields: ['Name', 'Category', 'Quantity', 'Unit', 'Location', 'MinStock'] },
    'material-requests': { title: 'Material Requests', btn: 'New Request', fields: ['Department', 'Material', 'Quantity'] },
    'reconciliation': { title: 'Reconciliation', btn: 'Start New', fields: [] },
    'transfers': { title: 'Stock Transfers', btn: 'New Transfer', fields: ['Item Name', 'From Location', 'To Location', 'Quantity'] },
    'partner-requests': { title: 'Partner Requests', btn: 'New Request', fields: ['Partner', 'Type', 'Subject', 'Message'] }
};

// --- HELPERS ---
function debounceSearch() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => renderView(), 300);
}

function getStatusClass(s) {
    const v = String(s).toLowerCase();
    if (['approved', 'accepted', 'in stock', 'completed', 'resolved', 'verified', 'adjusted'].includes(v)) return 'bg-green-custom';
    if (['pending', 'low stock', 'draft', 'in progress', 'open', 'shipped', 'in transit', 'partially received'].includes(v)) return 'bg-orange-custom';
    if (['out of stock', 'rejected', 'cancelled', 'closed'].includes(v)) return 'bg-red-custom';
    return 'bg-purple-custom';
}

function showToast(msg, isError = false) {
    const t = document.createElement('div');
    t.className = `fixed bottom-6 right-6 ${isError ? 'bg-red-600' : 'bg-[#1e1b4b]'} text-white px-6 py-3 rounded-xl shadow-2xl z-[100] animate-fade-in flex items-center gap-2 text-sm`;
    t.innerHTML = `<i class="fa-solid ${isError ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i> ${msg}`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
}

function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
}

// --- INVENTORY HELPER ---
function updateInventoryQuantity(materialName, changeQuantity, operation) {
    const item = state.inventory.find(i => i.name.toLowerCase() === materialName.toLowerCase());
    if (item) {
        if (operation === 'add') item.quantity += changeQuantity;
        else if (operation === 'subtract') item.quantity = Math.max(0, item.quantity - changeQuantity);
        
        if (item.quantity <= 0) item.status = 'Out of Stock';
        else if (item.quantity < item.minStock) item.status = 'Low Stock';
        else item.status = 'In Stock';
        
        saveDataToStorage();
        updateAlertBell();
        renderView();
    }
}

// --- RECEIVE GOODS ---
function openReceiveGoods(idx) {
    const po = state['purchase-orders'][idx];
    const modal = document.getElementById('modal-backdrop');
    document.getElementById('modal-title').innerText = `Receive: ${po.id}`;
    document.getElementById('modal-content').innerHTML = `
        <div class="space-y-4">
            <div class="detail-card"><p class="detail-label">PO</p><p class="detail-value">${po.id}</p></div>
            <div class="detail-card"><p class="detail-label">Supplier</p><p class="detail-value">${po.supplier}</p></div>
            <div class="detail-card"><p class="detail-label">Material</p><p class="detail-value">${po.material}</p></div>
            <div class="detail-card"><p class="detail-label">Ordered</p><p class="detail-value">${po.quantity} ${po.unit || ''}</p></div>
            <div><label class="detail-label">Received Qty</label><input type="number" id="received-qty" class="form-input" max="${po.quantity}"></div>
            <div><label class="detail-label">Status</label><select id="receive-status" class="form-input"><option value="Accepted">Accept</option><option value="Rejected">Reject</option></select></div>
        </div>`;
    document.getElementById('modal-actions').innerHTML = `<button onclick="confirmReceive(${idx})" class="btn-primary">Confirm</button>`;
    modal.classList.remove('hidden');
}

function confirmReceive(poIdx) {
    const po = state['purchase-orders'][poIdx];
    const qty = parseInt(document.getElementById('received-qty').value);
    const status = document.getElementById('receive-status').value;
    if (!qty || qty <= 0) return showToast("Enter valid quantity", true);
    if (qty > po.quantity) return showToast("Exceeds ordered quantity", true);
    
    state['receipt-reports'].unshift({
        id: `REC-${Date.now()}`,
        po: po.id, supplier: po.supplier, material: po.material,
        received: qty, date: new Date().toISOString().split('T')[0], status: status
    });
    
    if (status === 'Accepted') updateInventoryQuantity(po.material, qty, 'add');
    po.status = qty === po.quantity ? 'Received' : 'Partially Received';
    
    saveDataToStorage();
    closeModal();
    renderView();
    showToast(`Received ${qty} ${po.material}`);
}

// --- MATERIAL REQUESTS ---
function updateRequestStatus(idx, newStatus) {
    if (!newStatus) return;
    const req = state['material-requests'][idx];
    if (newStatus === 'Shipped' && req.status !== 'Shipped') {
        updateInventoryQuantity(req.material, req.quantity, 'subtract');
    }
    req.status = newStatus;
    saveDataToStorage();
    renderView();
    showToast(`Status: ${newStatus}`);
}

// --- PURCHASE ORDERS ---
function editPO(idx) {
    const po = state['purchase-orders'][idx];
    document.getElementById('modal-title').innerText = `Edit ${po.id}`;
    document.getElementById('modal-content').innerHTML = `
        <div class="space-y-4">
            <div><label class="detail-label">Supplier</label><input id="edit-supplier" class="form-input" value="${po.supplier}"></div>
            <div><label class="detail-label">Material</label><input id="edit-material" class="form-input" value="${po.material}"></div>
            <div><label class="detail-label">Quantity</label><input id="edit-quantity" type="number" class="form-input" value="${po.quantity}"></div>
            <div><label class="detail-label">Date</label><input id="edit-date" type="date" class="form-input" value="${po.date}"></div>
        </div>`;
    document.getElementById('modal-actions').innerHTML = `<button onclick="saveEditPO(${idx})" class="btn-primary">Save</button>`;
    document.getElementById('modal-backdrop').classList.remove('hidden');
}

function saveEditPO(idx) {
    const po = state['purchase-orders'][idx];
    po.supplier = document.getElementById('edit-supplier').value;
    po.material = document.getElementById('edit-material').value;
    po.quantity = parseInt(document.getElementById('edit-quantity').value);
    po.date = document.getElementById('edit-date').value;
    saveDataToStorage();
    closeModal();
    renderView();
    showToast("PO Updated");
}

function cancelPO(idx) {
    if (confirm("Cancel this PO?")) {
        state['purchase-orders'][idx].status = 'Cancelled';
        saveDataToStorage();
        renderView();
        showToast("PO Cancelled");
    }
}

// --- RECEIPT REPORTS ---
function printReceipt(idx) {
    const r = state['receipt-reports'][idx];
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Receipt</title></head><body style="padding:20px;font-family:Arial"><h1>Receipt ${r.id}</h1><p><strong>PO:</strong> ${r.po}<br><strong>Supplier:</strong> ${r.supplier}<br><strong>Material:</strong> ${r.material}<br><strong>Qty:</strong> ${r.received}<br><strong>Date:</strong> ${r.date}<br><strong>Status:</strong> ${r.status}</p></body></html>`);
    w.print();
    w.close();
}

function acceptReceipt(idx) {
    const r = state['receipt-reports'][idx];
    r.status = 'Accepted';
    updateInventoryQuantity(r.material, r.received, 'add');
    saveDataToStorage();
    renderView();
    showToast("Receipt accepted");
}

function rejectReceipt(idx) {
    state['receipt-reports'][idx].status = 'Rejected';
    saveDataToStorage();
    renderView();
    showToast("Receipt rejected");
}

// --- INVENTORY ---
function updateInventoryQty(idx) {
    const item = state['inventory'][idx];
    document.getElementById('modal-title').innerText = `Update ${item.name}`;
    document.getElementById('modal-content').innerHTML = `
        <div class="space-y-4">
            <div class="detail-card"><p class="detail-label">Current</p><p class="detail-value">${item.quantity} ${item.unit}</p></div>
            <div><label class="detail-label">New Quantity</label><input type="number" id="new-qty" class="form-input" value="${item.quantity}"></div>
            <div><label class="detail-label">Unit</label><select id="new-unit" class="form-input">
                <option value="kgs" ${item.unit === 'kgs' ? 'selected' : ''}>kgs</option>
                <option value="tons" ${item.unit === 'tons' ? 'selected' : ''}>tons</option>
                <option value="meters" ${item.unit === 'meters' ? 'selected' : ''}>meters</option>
                <option value="pcs" ${item.unit === 'pcs' ? 'selected' : ''}>pcs</option>
                <option value="liters" ${item.unit === 'liters' ? 'selected' : ''}>liters</option>
                <option value="units" ${item.unit === 'units' ? 'selected' : ''}>units</option>
            </select></div>
        </div>`;
    document.getElementById('modal-actions').innerHTML = `<button onclick="saveInventoryQty(${idx})" class="btn-primary">Update</button>`;
    document.getElementById('modal-backdrop').classList.remove('hidden');
}

function saveInventoryQty(idx) {
    const item = state['inventory'][idx];
    const qty = parseFloat(document.getElementById('new-qty').value);
    if (isNaN(qty)) return showToast("Enter valid quantity", true);
    item.quantity = qty;
    item.unit = document.getElementById('new-unit').value;
    if (qty <= 0) item.status = 'Out of Stock';
    else if (qty < item.minStock) item.status = 'Low Stock';
    else item.status = 'In Stock';
    saveDataToStorage();
    closeModal();
    renderView();
    showToast(`Updated to ${qty} ${item.unit}`);
}

// --- TRANSFERS ---
function completeTransfer(idx) {
    const t = state['transfers'][idx];
    if (t.status === 'Completed') return showToast("Already completed", true);
    t.status = 'Completed';
    saveDataToStorage();
    renderView();
    showToast("Transfer completed");
}

function cancelTransfer(idx) {
    if (confirm("Cancel transfer?")) {
        state['transfers'][idx].status = 'Cancelled';
        saveDataToStorage();
        renderView();
        showToast("Transfer cancelled");
    }
}

// --- RECONCILIATION - FIXED ---
function startReconciliation() {
    console.log("Opening reconciliation modal");
    const modal = document.getElementById('modal-backdrop');
    const content = document.getElementById('modal-content');

    document.getElementById('modal-title').innerText = "Stock Reconciliation";
    modal.classList.remove('hidden');

    // Get inventory items for dropdown
    const inventoryItems = state.inventory.map(i => 
        `<option value="${i.name}" data-current-qty="${i.quantity}" data-unit="${i.unit}">${i.name} (Current: ${i.quantity} ${i.unit})</option>`
    ).join('');

    content.innerHTML = `
        <div class="space-y-4">
            <div>
                <label class="detail-label">ITEM NAME</label>
                <select id="rec-item" class="form-input" onchange="updateSystemQtyDisplay()">
                    <option value="">-- Select an item --</option>
                    ${inventoryItems}
                </select>
            </div>
            <div id="system-qty-display" class="detail-card">
                <p class="detail-label">Current System Quantity</p>
                <p class="detail-value" id="system-qty-value">-</p>
            </div>
            <div>
                <label class="detail-label">PHYSICAL QUANTITY</label>
                <input type="number" id="physical-qty" class="form-input" placeholder="Enter actual counted quantity...">
            </div>
        </div>
    `;

    document.getElementById('modal-actions').innerHTML = `
        <button onclick="saveNewReconciliation()" class="px-6 py-2 bg-[#5b34da] text-white rounded-xl font-bold">Create</button>
    `;
}

function updateSystemQtyDisplay() {
    const select = document.getElementById('rec-item');
    const selectedOption = select.options[select.selectedIndex];
    if (selectedOption && selectedOption.value) {
        const currentQty = selectedOption.getAttribute('data-current-qty');
        const unit = selectedOption.getAttribute('data-unit');
        document.getElementById('system-qty-value').innerText = `${currentQty} ${unit || ''}`;
    } else {
        document.getElementById('system-qty-value').innerText = '-';
    }
}

function saveNewReconciliation() {
    const select = document.getElementById('rec-item');
    const itemName = select ? select.value : '';
    const physicalQty = parseFloat(document.getElementById('physical-qty')?.value);
    
    if (!itemName) {
        showToast("Please select an item", true);
        return;
    }
    
    if (isNaN(physicalQty) || physicalQty < 0) {
        showToast("Please enter a valid physical quantity", true);
        return;
    }
    
    const inventoryItem = state.inventory.find(i => i.name === itemName);
    if (!inventoryItem) {
        showToast("Item not found in inventory", true);
        return;
    }
    
    const systemQty = inventoryItem.quantity;
    const diff = physicalQty - systemQty;
    
    // Create reconciliation record
    const newRecord = {
        id: `REC-${Math.floor(Math.random() * 9000) + 1000}`,
        item: itemName,
        systemQty: systemQty,
        physicalQty: physicalQty,
        diff: diff,
        unit: inventoryItem.unit,
        date: new Date().toISOString().split('T')[0],
        status: 'Adjusted'
    };
    
    state.reconciliation.unshift(newRecord);
    
    // Update inventory quantity
    inventoryItem.quantity = physicalQty;
    
    // Update inventory status
    if (physicalQty <= 0) {
        inventoryItem.status = 'Out of Stock';
    } else if (physicalQty < inventoryItem.minStock) {
        inventoryItem.status = 'Low Stock';
    } else {
        inventoryItem.status = 'In Stock';
    }
    
    saveDataToStorage();
    closeModal();
    renderView();
    showToast(`Reconciliation completed! ${itemName}: ${systemQty} → ${physicalQty} (${diff > 0 ? '+' : ''}${diff} ${inventoryItem.unit})`);
}

function reconcileStock(idx) {
    const rec = state['reconciliation'][idx];
    document.getElementById('modal-title').innerText = `Reconcile: ${rec.item}`;
    document.getElementById('modal-content').innerHTML = `
        <div class="detail-card mb-4"><p class="detail-label">System Qty</p><p class="detail-value">${rec.systemQty} ${rec.unit || ''}</p></div>
        <div><label class="detail-label">Physical Count</label><input type="number" id="physical-qty" class="form-input"></div>`;
    document.getElementById('modal-actions').innerHTML = `<button onclick="confirmReconcile(${idx})" class="btn-primary">Adjust</button>`;
    document.getElementById('modal-backdrop').classList.remove('hidden');
}

function confirmReconcile(idx) {
    const rec = state['reconciliation'][idx];
    const physical = parseFloat(document.getElementById('physical-qty').value);
    if (isNaN(physical)) {
        showToast("Please enter a valid quantity", true);
        return;
    }
    const item = state.inventory.find(i => i.name === rec.item);
    if (item) item.quantity = physical;
    rec.physicalQty = physical;
    rec.diff = physical - rec.systemQty;
    rec.status = 'Adjusted';
    saveDataToStorage();
    closeModal();
    renderView();
    showToast("Stock adjusted");
}

function updateStatus(idx, newStatus) {
    state[currentTab][idx].status = newStatus;
    saveDataToStorage();
    renderView();
    showToast(`Status: ${newStatus}`);
}

// --- VIEW DETAILS ---
function viewDetails(idx) {
    const data = state[currentTab][idx];
    document.getElementById('modal-content').innerHTML = `<div class="grid grid-cols-2 gap-3">${Object.entries(data).map(([k, v]) => `<div class="detail-card"><p class="detail-label">${k}</p><p class="detail-value">${v}</p></div>`).join('')}</div>`;
    document.getElementById('modal-actions').innerHTML = `<button onclick="closeModal()" class="btn-primary">Close</button>`;
    document.getElementById('modal-backdrop').classList.remove('hidden');
}

// --- MATERIAL RECOMMENDATION ---
function showMaterialRecommendation(name) {
    const item = state.inventory.find(i => i.name === name);
    if (!item) return;
    const isLow = item.quantity < item.minStock;
    document.getElementById('modal-content').innerHTML = `
        <div class="space-y-4">
            <div class="flex justify-between p-4 bg-[#f3f0ff] rounded-2xl">
                <div><p class="detail-label">Stock</p><p class="detail-value">${item.quantity} ${item.unit}</p></div>
                <span class="status-pill ${getStatusClass(item.status)}">${item.status}</span>
            </div>
            <div class="detail-card"><p class="detail-label">Min Stock</p><p class="detail-value">${item.minStock}</p></div>
            ${isLow ? `<div class="p-3 bg-orange-50 rounded-xl text-orange-700 text-sm">⚠️ Below threshold. Create PO.</div>` : ''}
        </div>`;
    document.getElementById('modal-actions').innerHTML = isLow ? `<button onclick="closeModal(); switchTab('purchase-orders'); openCreateModal();" class="btn-primary">Create PO</button>` : `<button onclick="closeModal()" class="btn-primary">Close</button>`;
    document.getElementById('modal-backdrop').classList.remove('hidden');
}

// --- CREATE MODAL ---
function openCreateModal() {
    const cfg = tabConfig[currentTab];
    if (!cfg.fields.length) {
        if (currentTab === 'receipt-reports') showToast("Click RECEIVE on a PO", true);
        else if (currentTab === 'transfers') createNewTransfer();
        else if (currentTab === 'reconciliation') startReconciliation();
        else showToast("Use action buttons", true);
        return;
    }
    
    let html = `<div class="space-y-4">`;
    cfg.fields.forEach(f => {
        const type = f === 'Date' ? 'date' : (['Quantity', 'MinStock', 'Physical Quantity'].includes(f) ? 'number' : 'text');
        html += `<div><label class="detail-label">${f}</label><input id="f-${f.toLowerCase().replace(/ /g, '-')}" type="${type}" class="form-input"></div>`;
        if (f === 'Quantity') html += `<div><label class="detail-label">Unit</label><select id="f-unit" class="form-input"><option value="kgs">kgs</option><option value="tons">tons</option><option value="pcs">pcs</option><option value="liters">liters</option><option value="units">units</option></select></div>`;
    });
    html += `</div>`;
    document.getElementById('modal-content').innerHTML = html;
    document.getElementById('modal-actions').innerHTML = `<button onclick="saveNewEntry()" class="btn-primary">Create</button>`;
    document.getElementById('modal-backdrop').classList.remove('hidden');
}

function saveNewEntry() {
    const cfg = tabConfig[currentTab];
    const entry = { id: `${currentTab.slice(0,2).toUpperCase()}-${Date.now()}` };
    cfg.fields.forEach(f => {
        const key = f.toLowerCase().replace(/ /g, '');
        const val = document.getElementById(`f-${f.toLowerCase().replace(/ /g, '-')}`)?.value || '';
        if (f === 'Quantity') {
            entry[key] = parseFloat(val) || 0;
            entry.unit = document.getElementById('f-unit')?.value || 'kgs';
        } else if (f === 'Department') entry['dept'] = val;
        else entry[key] = val;
    });
    entry.status = currentTab === 'purchase-orders' ? 'Draft' : (currentTab === 'partner-requests' ? 'Open' : 'Pending');
    entry.date = entry.date || new Date().toISOString().split('T')[0];
    state[currentTab].unshift(entry);
    saveDataToStorage();
    closeModal();
    renderView();
    showToast("Created!");
}

function createNewTransfer() { 
    showToast("Select an item to transfer", true); 
}

// --- CONTEXT BUTTONS ---
function renderContextButtons(row, idx) {
    let btns = '';
    const s = row.status;
    
    if (currentTab === 'purchase-orders' && s === 'Approved')
        btns += `<button onclick="openReceiveGoods(${idx})" class="action-btn action-receive">RECEIVE</button>`;
    
    if (currentTab === 'material-requests') {
        btns += `<select onchange="updateRequestStatus(${idx}, this.value)" class="status-dropdown">
                    <option value="">Change</option>
                    <option value="Pending" ${s === 'Pending' ? 'disabled' : ''}>Pending</option>
                    <option value="Approved" ${s === 'Approved' ? 'disabled' : ''}>Approved</option>
                    <option value="Shipped" ${s === 'Shipped' ? 'disabled' : ''}>Shipped</option>
                    <option value="Rejected" ${s === 'Rejected' ? 'disabled' : ''}>Rejected</option>
                </select>`;
    }
    
    if (currentTab === 'transfers' && (s === 'Pending' || s === 'In Transit'))
        btns += `<button onclick="completeTransfer(${idx})" class="action-btn action-complete">COMPLETE</button>`;
    
    if (currentTab === 'reconciliation' && s === 'Pending')
        btns += `<button onclick="reconcileStock(${idx})" class="action-btn action-adjust">ADJUST</button>`;
    
    if (currentTab === 'partner-requests' && (s === 'Open' || s === 'In Progress'))
        btns += `<button onclick="updateStatus(${idx}, 'Resolved')" class="action-btn action-resolve">RESOLVE</button>`;
    
    if (currentTab === 'inventory')
        btns += `<button onclick="updateInventoryQty(${idx})" class="action-btn action-update-qty">UPDATE QTY</button>`;
    
    if (currentTab === 'purchase-orders' && s === 'Draft')
        btns += `<button onclick="editPO(${idx})" class="action-btn action-edit">EDIT</button>`;
    
    if (currentTab === 'purchase-orders' && (s === 'Draft' || s === 'Approved'))
        btns += `<button onclick="cancelPO(${idx})" class="action-btn action-cancel">CANCEL</button>`;
    
    if (currentTab === 'receipt-reports') {
        btns += `<button onclick="printReceipt(${idx})" class="action-btn action-print">PRINT</button>`;
        if (s === 'Pending') {
            btns += `<button onclick="acceptReceipt(${idx})" class="action-btn action-accept">ACCEPT</button>`;
            btns += `<button onclick="rejectReceipt(${idx})" class="action-btn action-reject">REJECT</button>`;
        }
    }
    
    if (currentTab === 'transfers' && s === 'Pending')
        btns += `<button onclick="cancelTransfer(${idx})" class="action-btn action-cancel">CANCEL</button>`;
    
    return btns;
}

// --- FILTERS ---
function filterData(data) {
    const search = document.getElementById('search-input')?.value.toLowerCase() || '';
    const status = document.getElementById('status-filter')?.value || 'all';
    const date = document.getElementById('date-filter')?.value || '';
    const dept = document.getElementById('dept-filter')?.value || 'all';
    
    return data.filter(item => {
        const itemDept = item.dept || item.department || '';
        return (Object.values(item).some(v => String(v).toLowerCase().includes(search)) &&
                (status === 'all' || item.status === status) &&
                (!date || (item.date && item.date >= date)) &&
                (dept === 'all' || itemDept === dept));
    });
}

function resetFilters() {
    const inp = document.getElementById('search-input');
    if (inp) inp.value = '';
    const statusFilter = document.getElementById('status-filter');
    if (statusFilter && state[currentTab]) {
        const statuses = ['all', ...new Set(state[currentTab].map(i => i.status))];
        statusFilter.innerHTML = statuses.map(s => `<option value="${s}">${s === 'all' ? 'All Status' : s}</option>`).join('');
    }
    const dateFilter = document.getElementById('date-filter');
    if (dateFilter) dateFilter.value = '';
}

// --- RENDER VIEW ---
function renderView() {
    const container = document.getElementById('main-view');
    if (currentTab === 'dashboard') return renderDashboard();
    
    const data = filterData(state[currentTab]);
    if (!data.length) {
        container.innerHTML = `<div class="bg-white p-10 text-center text-slate-400 rounded-2xl">No records found</div>`;
        return;
    }
    
    let headers = Object.keys(data[0]).filter(h => h !== 'unit');
    
    const headerNames = {
        id: 'ID', dept: 'Dept', supplier: 'Supplier', partner: 'Partner',
        material: 'Material', name: 'Item', quantity: 'Qty', date: 'Date',
        status: 'Status', location: 'Location', minStock: 'Min', category: 'Category',
        received: 'Received', po: 'PO', type: 'Type', subject: 'Subject',
        item: 'Item', systemQty: 'System Qty', physicalQty: 'Physical Qty', diff: 'Difference',
        from: 'From', to: 'To'
    };
    
    container.innerHTML = `<div class="bg-white rounded-2xl shadow-sm overflow-auto"><table style="min-width:900px; width:100%">
        <thead><tr class="bg-[#f3f0ff]">${headers.map(h => `<th class="p-3 text-left text-xs font-bold text-[#5b34da]">${headerNames[h] || h.toUpperCase()}</th>`).join('')}<th class="p-3 text-right min-w-[200px]">Actions</th></tr></thead>
        <tbody>${data.map((row, idx) => {
            const origIdx = state[currentTab].findIndex(i => i.id === row.id);
            return `<tr class="border-b hover:bg-slate-50">
                ${headers.map(k => {
                    let val = row[k];
                    if (k === 'quantity' && row.unit) val = `${row[k]} ${row.unit}`;
                    if ((k === 'systemQty' || k === 'physicalQty') && row.unit) val = `${row[k]} ${row.unit}`;
                    if (k === 'diff' && val !== undefined) {
                        const diffNum = parseFloat(val);
                        const sign = diffNum > 0 ? '+' : '';
                        val = `${sign}${diffNum}`;
                        if (row.unit && diffNum !== 0) val += ` ${row.unit}`;
                    }
                    if (k === 'subject' && val && val.length > 35) val = `<span title="${row[k]}">${val.substring(0,35)}...</span>`;
                    return `<td class="p-3 text-sm ${k === 'subject' ? 'max-w-[200px] break-words' : 'whitespace-nowrap'}">${k === 'status' ? `<span class="status-pill ${getStatusClass(val)}">${val}</span>` : (val !== undefined && val !== null ? val : '-')}`;
                }).join('')}
                <td class="p-3 text-right whitespace-nowrap"><button onclick="viewDetails(${origIdx})" class="text-[#5b34da] font-semibold text-xs px-2 py-1">VIEW</button>${renderContextButtons(row, origIdx)}</td>
            </tr>`;
        }).join('')}</tbody>
    </table></div>`;
}

// --- DASHBOARD ---
function renderDashboard() {
    const low = state.inventory.filter(i => i.quantity < i.minStock);
    document.getElementById('main-view').innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
            <div class="stat-card" onclick="switchTab('purchase-orders')"><p class="text-xs text-slate-400">TOTAL POS</p><h2 class="text-3xl font-bold text-[#5b34da]">${state['purchase-orders'].length}</h2></div>
            <div class="stat-card" onclick="switchTab('inventory')"><p class="text-xs text-slate-400">INVENTORY</p><h2 class="text-3xl font-bold text-[#5b34da]">${state.inventory.length}</h2></div>
            <div class="stat-card" onclick="switchTab('material-requests')"><p class="text-xs text-slate-400">PENDING</p><h2 class="text-3xl font-bold text-orange-500">${state['material-requests'].filter(r => r.status === 'Pending').length}</h2></div>
            <div class="stat-card bg-red-50" onclick="document.getElementById('bell-button').click()"><p class="text-xs text-red-400">LOW STOCK</p><h2 class="text-3xl font-bold text-red-600">${low.length}</h2></div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div class="bg-white p-5 rounded-2xl"><h3 class="font-bold mb-3"><i class="fa-solid fa-triangle-exclamation text-red-500"></i> Low Stock</h3>${low.length ? low.map(i => `<div class="flex justify-between p-3 bg-red-50 rounded-xl mb-2"><span><b>${i.name}</b> (${i.quantity} ${i.unit})</span><button onclick="showMaterialRecommendation('${i.name}')" class="text-[#5b34da] text-sm">VIEW</button></div>`).join('') : '<div class="text-center text-slate-400 py-8">All good ✅</div>'}</div>
            <div class="bg-white p-5 rounded-2xl"><h3 class="font-bold mb-3"><i class="fa-solid fa-clock"></i> Recent POs</h3>${state['purchase-orders'].slice(0,3).map(po => `<div class="flex justify-between p-3 bg-slate-50 rounded-xl mb-2 cursor-pointer" onclick="switchTab('purchase-orders')"><span><b>${po.id}</b><br>${po.supplier}</span><span class="status-pill ${getStatusClass(po.status)}">${po.status}</span></div>`).join('')}</div>
        </div>`;
    updateAlertBell();
}

// --- ALERT BELL ---
function updateAlertBell() {
    const low = state.inventory.filter(i => i.quantity < i.minStock);
    const badge = document.getElementById('notif-badge');
    const list = document.getElementById('alert-list');
    if (low.length) {
        if (badge) badge.classList.remove('hidden');
        if (list) list.innerHTML = low.map(i => `<div class="flex justify-between items-center p-2 bg-red-50 rounded-lg"><span><b>${i.name}</b><br>${i.quantity} left</span><button onclick="showMaterialRecommendation('${i.name}')" class="text-[#5b34da] text-xs">VIEW</button></div>`).join('');
    } else {
        if (badge) badge.classList.add('hidden');
        if (list) list.innerHTML = '<div class="text-center text-slate-400 py-4">No alerts</div>';
    }
}

function setupBellClick() {
    const btn = document.getElementById('bell-button');
    const drop = document.getElementById('alert-dropdown');
    if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); if (drop) drop.classList.toggle('hidden'); updateAlertBell(); });
    document.addEventListener('click', (e) => { if (!btn?.contains(e.target) && !drop?.contains(e.target) && drop) drop.classList.add('hidden'); });
}

// --- SWITCH TAB ---
function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.sidebar-link').forEach(el => el.classList.toggle('active', el.dataset.tab === tabId));
    document.getElementById('page-title').innerText = tabConfig[tabId]?.title || 'Dashboard';
    document.getElementById('filter-container').style.display = tabId === 'dashboard' ? 'none' : 'flex';
    
    const dept = document.getElementById('dept-filter');
    if (dept) {
        if (tabId === 'material-requests') {
            dept.style.display = 'inline-block';
            const depts = ['all', ...new Set(state['material-requests'].map(i => i.dept).filter(Boolean))];
            dept.innerHTML = depts.map(d => `<option value="${d}">${d === 'all' ? 'All Depts' : d}</option>`).join('');
        } else dept.style.display = 'none';
    }
    
    const btn = document.getElementById('global-action-btn');
    if (btn) {
        if (tabConfig[tabId]?.btn) {
            btn.classList.remove('hidden');
            btn.innerHTML = `<i class="fa-solid fa-plus"></i> ${tabConfig[tabId].btn}`;
            btn.onclick = () => openCreateModal();
        } else btn.classList.add('hidden');
    }
    resetFilters();
    renderView();
}

// --- INIT ---
window.onload = () => {
    loadDataFromStorage();
    switchTab('dashboard');
    setupBellClick();
};