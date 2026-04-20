// State management
let trucks = JSON.parse(localStorage.getItem('milkTrucks')) || [];
let activeTruckId = localStorage.getItem('activeTruckId') || null;

// Migration from single inventory to multi-truck
if (trucks.length === 0 || (trucks.length === 1 && trucks[0].id === 'shop_master')) {
    const oldInventory = JSON.parse(localStorage.getItem('truckInventory'));
    if (oldInventory && oldInventory.length > 0) {
        const defaultTruck = {
            id: 't1_' + Date.now(),
            name: 'Truck 1',
            number: '01',
            inventory: oldInventory
        };
        trucks.push(defaultTruck);
    } else if (trucks.length === 0) {
        const defaultTruck = {
            id: 't1_' + Date.now(),
            name: 'Main Truck',
            number: '01',
            inventory: []
        };
        trucks.push(defaultTruck);
    }
}

// Ensure Shop Master exists
if (!trucks.find(t => t.id === 'shop_master')) {
    trucks.unshift({
        id: 'shop_master',
        name: 'Shop Inventory',
        number: 'SHOP',
        inventory: []
    });
}

if (!activeTruckId) {
    activeTruckId = 'shop_master';
}

saveState();

function getActiveTruck() {
    return trucks.find(t => t.id === activeTruckId) || trucks[0];
}

let currentEditId = null;
let itemToDeleteId = null;
let showingRestockOnly = false;
let currentReportType = 'single';
let currentTruckEditId = null;

// DOM Elements
const inventoryGrid = document.getElementById('inventoryGrid');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterRestockBtn = document.getElementById('filterRestockBtn');

// Truck Elements
const truckSelector = document.getElementById('truckSelector');
const editTruckBtn = document.getElementById('editTruckBtn');
const addTruckBtn = document.getElementById('addTruckBtn');
const truckModal = document.getElementById('truckModal');
const truckModalTitle = document.getElementById('truckModalTitle');
const closeTruckModalBtn = document.getElementById('closeTruckModalBtn');
const cancelTruckBtn = document.getElementById('cancelTruckBtn');
const deleteTruckBtn = document.getElementById('deleteTruckBtn');
const truckForm = document.getElementById('truckForm');
const truckNameInput = document.getElementById('truckName');
const truckNumberInput = document.getElementById('truckNumber');
const shopTabBtn = document.getElementById('shopTabBtn');
const trucksTabBtn = document.getElementById('trucksTabBtn');
const truckControlsContainer = document.getElementById('truckControlsContainer');

// Transfer Elements
const transferModal = document.getElementById('transferModal');
const closeTransferModalBtn = document.getElementById('closeTransferModalBtn');
const cancelTransferBtn = document.getElementById('cancelTransferBtn');
const transferForm = document.getElementById('transferForm');
const transferPartIdInput = document.getElementById('transferPartId');
const transferPartName = document.getElementById('transferPartName');
const transferTargetTruck = document.getElementById('transferTargetTruck');
const transferQuantityInput = document.getElementById('transferQuantity');
const transferMaxQtyText = document.getElementById('transferMaxQtyText');

// Report Elements
const reportBtn = document.getElementById('reportBtn');
const masterReportBtn = document.getElementById('masterReportBtn');
const reportModal = document.getElementById('reportModal');
const closeReportBtn = document.getElementById('closeReportBtn');
const reportDate = document.getElementById('reportDate');
const reportTableBody = document.getElementById('reportTableBody');
const reportEmptyMessage = document.getElementById('reportEmptyMessage');
const printReportBtn = document.getElementById('printReportBtn');
const downloadCsvBtn = document.getElementById('downloadCsvBtn');

// Modals
const partModal = document.getElementById('partModal');
const deleteModal = document.getElementById('deleteModal');
const modalTitle = document.getElementById('modalTitle');
const partForm = document.getElementById('partForm');

// Form Inputs
const partIdInput = document.getElementById('partId');
const partNameInput = document.getElementById('partName');
const partNumberInput = document.getElementById('partNumber');
const partQuantityInput = document.getElementById('partQuantity');
const partLocationInput = document.getElementById('partLocation');
const partMinStockInput = document.getElementById('partMinStock');
const partMaxStockInput = document.getElementById('partMaxStock');

// Buttons
const addPartBtn = document.getElementById('addPartBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const updateCatalogBtn = document.getElementById('updateCatalogBtn');

// Initialize
function init() {
    loadMasterCatalog();
    renderTruckSelector();
    renderInventory();
    setupEventListeners();
}

let activeCatalog = [];

function loadMasterCatalog() {
    try {
        const storedCatalog = localStorage.getItem('masterPartsCatalog');
        if (storedCatalog) {
            activeCatalog = JSON.parse(storedCatalog);
            console.log("Loaded " + activeCatalog.length + " parts from localStorage.");
        } else if (typeof masterPartsCatalog !== 'undefined') {
            activeCatalog = masterPartsCatalog;
            console.log("Loaded " + activeCatalog.length + " parts from static parts-catalog.js.");
        } else {
            console.error("No parts catalog available.");
        }

        populateDatalist();
    } catch (e) {
        console.error("Failed to load master catalog:", e);
    }
}

function populateDatalist() {
    const datalist = document.getElementById('masterPartsList');
    if (!datalist) return;
    datalist.innerHTML = '';
    
    activeCatalog.forEach(part => {
        const itemId = part['Item ID'];
        const itemDesc = part['Item Description'];
        
        if (itemId && itemDesc) {
            const option = document.createElement('option');
            option.value = itemId;
            option.textContent = itemDesc;
            datalist.appendChild(option);
        }
    });
}

// Save to LocalStorage
function saveState() {
    localStorage.setItem('milkTrucks', JSON.stringify(trucks));
    localStorage.setItem('activeTruckId', activeTruckId);
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Setup Event Listeners
function setupEventListeners() {
    // Tab switching
    if (shopTabBtn && trucksTabBtn) {
        shopTabBtn.addEventListener('click', () => switchTab('shop'));
        trucksTabBtn.addEventListener('click', () => switchTab('trucks'));
        
        // Initial tab state
        if (activeTruckId === 'shop_master') {
            switchTab('shop');
        } else {
            switchTab('trucks');
        }
    }

    // Add new part
    addPartBtn.addEventListener('click', () => {
        openModal();
    });

    // Master Catalog Auto-fill
    partNumberInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        const found = activeCatalog.find(p => p['Item ID'] === val);
        if (found) {
            partNameInput.value = found['Item Description'];
        }
    });

    // Close modals
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    
    closeTruckModalBtn.addEventListener('click', closeTruckModal);
    cancelTruckBtn.addEventListener('click', closeTruckModal);
    
    closeTransferModalBtn.addEventListener('click', closeTransferModal);
    cancelTransferBtn.addEventListener('click', closeTransferModal);

    // Form submissions
    partForm.addEventListener('submit', (e) => {
        e.preventDefault();
        savePart();
    });
    
    truckForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveTruck();
    });
    
    transferForm.addEventListener('submit', (e) => {
        e.preventDefault();
        executeTransfer();
    });

    // Delete confirmation
    confirmDeleteBtn.addEventListener('click', () => {
        if (itemToDeleteId) {
            deletePart(itemToDeleteId);
            closeDeleteModal();
        }
    });
    
    if (updateCatalogBtn) {
        updateCatalogBtn.addEventListener('click', updateCatalogFromWeb);
    }

    // Search
    searchInput.addEventListener('input', (e) => {
        renderInventory(e.target.value);
    });

    // Filter by restock needed
    filterRestockBtn.addEventListener('click', () => {
        showingRestockOnly = !showingRestockOnly;
        filterRestockBtn.classList.toggle('active', showingRestockOnly);
        renderInventory(searchInput.value);
    });

    // Report listeners
    reportBtn.addEventListener('click', generateReport);
    masterReportBtn.addEventListener('click', generateMasterReport);
    closeReportBtn.addEventListener('click', () => reportModal.classList.add('hidden'));
    printReportBtn.addEventListener('click', () => window.print());
    downloadCsvBtn.addEventListener('click', downloadCsv);
    
    // Truck selector change
    truckSelector.addEventListener('change', (e) => {
        activeTruckId = e.target.value;
        saveState();
        renderInventory(searchInput.value);
    });
    
    // Add truck
    addTruckBtn.addEventListener('click', () => {
        currentTruckEditId = null;
        if(truckModalTitle) truckModalTitle.textContent = 'Add New Truck';
        if(deleteTruckBtn) deleteTruckBtn.style.display = 'none';
        truckModal.classList.remove('hidden');
        truckForm.reset();
    });

    // Edit truck
    if(editTruckBtn) {
        editTruckBtn.addEventListener('click', () => {
            const activeTruck = getActiveTruck();
            if (!activeTruck) return;
            currentTruckEditId = activeTruck.id;
            if(truckModalTitle) truckModalTitle.textContent = 'Edit Truck Info';
            truckNameInput.value = activeTruck.name;
            truckNumberInput.value = activeTruck.number;
            if(deleteTruckBtn) deleteTruckBtn.style.display = 'inline-flex';
            truckModal.classList.remove('hidden');
        });
    }

    if(deleteTruckBtn) {
        deleteTruckBtn.addEventListener('click', () => {
            if (!currentTruckEditId) return;
            if (confirm("Are you sure you want to delete this truck? All parts in its inventory will be permanently deleted.")) {
                trucks = trucks.filter(t => t.id !== currentTruckEditId);
                const firstTruck = trucks.find(t => t.id !== 'shop_master');
                activeTruckId = firstTruck ? firstTruck.id : 'shop_master';
                saveState();
                renderTruckSelector();
                switchTab(activeTruckId === 'shop_master' ? 'shop' : 'trucks');
                closeTruckModal();
            }
        });
    }
}

async function updateCatalogFromWeb() {
    if (!updateCatalogBtn) return;
    const originalText = updateCatalogBtn.innerHTML;
    updateCatalogBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Updating...';
    updateCatalogBtn.disabled = true;

    try {
        const url = "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://docs.google.com/spreadsheets/d/1NJOoeKiR5TiTNWBNaeu1Hn_6-Ib2XAXNV3WHDs2mVbU/export?format=csv&sheet=Parts");
        const response = await fetch(url);
        if (!response.ok) throw new Error("Network response was not ok");
        const text = await response.text();
        
        const lines = text.split('\n');
        const newCatalog = [];
        
        for (let i = 1; i < lines.length; i++) {
            let line = lines[i].trim();
            if (!line) continue;
            
            const cells = [];
            let inQuotes = false;
            let currentCell = '';
            for(let j=0; j<line.length; j++) {
                if (line[j] === '"') {
                    if (inQuotes && line[j+1] === '"') {
                        currentCell += '"';
                        j++;
                    } else {
                        inQuotes = !inQuotes;
                    }
                } else if (line[j] === ',' && !inQuotes) {
                    cells.push(currentCell);
                    currentCell = '';
                } else {
                    currentCell += line[j];
                }
            }
            cells.push(currentCell);
            
            if (cells.length >= 2) {
                const itemId = cells[0].trim();
                const itemDesc = cells[1].trim();
                if (itemId && itemDesc) {
                    newCatalog.push({ "Item ID": itemId, "Item Description": itemDesc });
                }
            }
        }
        
        if (newCatalog.length > 0) {
            localStorage.setItem('masterPartsCatalog', JSON.stringify(newCatalog));
            activeCatalog = newCatalog;
            populateDatalist();
            alert("Catalog successfully updated with " + newCatalog.length + " items!");
        } else {
            alert("Failed to parse catalog or it is empty.");
        }
        
    } catch (e) {
        console.error("Failed to update catalog:", e);
        alert("Failed to update catalog. Check your internet connection or try again later.");
    } finally {
        updateCatalogBtn.innerHTML = originalText;
        updateCatalogBtn.disabled = false;
    }
}

function openModal(part = null) {
    if (part) {
        modalTitle.textContent = 'Edit Part';
        partIdInput.value = part.id;
        partNameInput.value = part.name;
        partNumberInput.value = part.partNumber;
        partQuantityInput.value = part.quantity;
        partLocationInput.value = part.location;
        partMinStockInput.value = part.minStock || 0;
        partMaxStockInput.value = part.maxStock || 1;
        currentEditId = part.id;
    } else {
        modalTitle.textContent = 'Add New Part';
        partForm.reset();
        partIdInput.value = '';
        partMinStockInput.value = 5;
        partMaxStockInput.value = 20;
        currentEditId = null;
    }
    partModal.classList.remove('hidden');
}

function closeModal() {
    partModal.classList.add('hidden');
    partForm.reset();
    currentEditId = null;
}

function openDeleteModal(id) {
    itemToDeleteId = id;
    deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
    deleteModal.classList.add('hidden');
    itemToDeleteId = null;
}

function savePart() {
    const newPart = {
        id: currentEditId || generateId(),
        name: partNameInput.value.trim(),
        partNumber: partNumberInput.value.trim(),
        quantity: parseInt(partQuantityInput.value) || 0,
        location: partLocationInput.value.trim(),
        minStock: parseInt(partMinStockInput.value) || 0,
        maxStock: parseInt(partMaxStockInput.value) || 1
    };

    const activeTruck = getActiveTruck();
    if (currentEditId) {
        const index = activeTruck.inventory.findIndex(p => p.id === currentEditId);
        if (index !== -1) {
            activeTruck.inventory[index] = newPart;
        }
    } else {
        activeTruck.inventory.push(newPart);
    }

    saveState();
    renderInventory(searchInput.value);
    closeModal();
}

function deletePart(id) {
    const activeTruck = getActiveTruck();
    activeTruck.inventory = activeTruck.inventory.filter(p => p.id !== id);
    saveState();
    renderInventory(searchInput.value);
}

function updateQuantity(id, change) {
    const activeTruck = getActiveTruck();
    const part = activeTruck.inventory.find(p => p.id === id);
    if (part) {
        const newQty = part.quantity + change;
        if (newQty >= 0) {
            part.quantity = newQty;
            saveState();
            renderInventory(searchInput.value);
        }
    }
}

// Expose these functions to window so inline onclick handlers can use them
window.editPart = (id) => {
    const part = getActiveTruck().inventory.find(p => p.id === id);
    if (part) openModal(part);
};

window.triggerDelete = (id) => {
    openDeleteModal(id);
};

window.adjustQuantity = (id, change) => {
    updateQuantity(id, change);
};

function renderInventory(searchTerm = '') {
    inventoryGrid.innerHTML = '';
    const activeTruck = getActiveTruck();
    
    if (!activeTruck) return;
    
    let filteredInventory = activeTruck.inventory;
    
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filteredInventory = filteredInventory.filter(part => 
            part.name.toLowerCase().includes(term) || 
            part.partNumber.toLowerCase().includes(term) ||
            part.location.toLowerCase().includes(term)
        );
    }

    if (showingRestockOnly) {
        filteredInventory = filteredInventory.filter(part => part.quantity <= (part.minStock || 0));
    }

    if (filteredInventory.length === 0) {
        inventoryGrid.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
    }

    inventoryGrid.classList.remove('hidden');
    emptyState.classList.add('hidden');

    filteredInventory.forEach(part => {
        const card = document.createElement('div');
        card.className = 'part-card';
        
        let qtyClass = '';
        const minStock = part.minStock || 0;
        const maxStock = part.maxStock || 1;
        const needsRestock = part.quantity <= minStock;
        
        if (part.quantity === 0) qtyClass = 'out-of-stock';
        else if (needsRestock) qtyClass = 'low-stock';
        
        let restockHtml = '';
        if (needsRestock) {
            const orderAmount = maxStock > part.quantity ? maxStock - part.quantity : 1;
            restockHtml = `<div class="restock-needed"><i class="fa-solid fa-triangle-exclamation"></i> Needs Restock (Order ${orderAmount})</div>`;
        }

        card.innerHTML = `
            <div class="part-header">
                <div class="part-info">
                    <h3>${part.name}</h3>
                    <span class="part-number">${part.partNumber}</span>
                </div>
                <div class="part-actions">
                    <button class="icon-btn transfer" onclick="openTransferModal('${part.id}')" title="Transfer">
                        <i class="fa-solid fa-right-left"></i>
                    </button>
                    <button class="icon-btn" onclick="editPart('${part.id}')" title="Edit">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="icon-btn delete" onclick="triggerDelete('${part.id}')" title="Delete">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
            
            ${part.location ? `
            <div class="part-location">
                <i class="fa-solid fa-location-dot"></i> ${part.location}
            </div>
            ` : ''}
            
            ${restockHtml}
            
            <div class="part-quantity">
                <span class="qty-label">Quantity</span>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="adjustQuantity('${part.id}', -1)" ${part.quantity === 0 ? 'disabled' : ''}>
                        <i class="fa-solid fa-minus"></i>
                    </button>
                    <span class="qty-value ${qtyClass}">${part.quantity}</span>
                    <button class="qty-btn" onclick="adjustQuantity('${part.id}', 1)">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
            </div>
        `;
        inventoryGrid.appendChild(card);
    });
}

function generateReport() {
    currentReportType = 'single';
    const activeTruck = getActiveTruck();
    reportDate.textContent = `Report for ${activeTruck.name} (${activeTruck.number}) - ` + new Date().toLocaleDateString();
    reportTableBody.innerHTML = '';
    
    const itemsToRestock = activeTruck.inventory.filter(part => part.quantity <= (part.minStock || 0));
    
    if (itemsToRestock.length === 0) {
        document.querySelector('.report-table').classList.add('hidden');
        reportEmptyMessage.classList.remove('hidden');
    } else {
        document.querySelector('.report-table').classList.remove('hidden');
        reportEmptyMessage.classList.add('hidden');
        
        itemsToRestock.forEach(part => {
            const tr = document.createElement('tr');
            const orderAmount = (part.maxStock || 1) > part.quantity ? (part.maxStock || 1) - part.quantity : 1;
            
            tr.innerHTML = `
                <td>${part.name}</td>
                <td style="font-family: monospace;">${part.partNumber}</td>
                <td>${part.location || 'N/A'}</td>
                <td style="color: #ef4444; font-weight: bold;">${part.quantity}</td>
                <td style="color: #10b981; font-weight: bold;">${orderAmount}</td>
            `;
            reportTableBody.appendChild(tr);
        });
    }
    
    reportModal.classList.remove('hidden');
}

function generateMasterReport() {
    currentReportType = 'master';
    reportDate.textContent = 'Master Restock Report (All Trucks) - ' + new Date().toLocaleDateString();
    reportTableBody.innerHTML = '';
    
    let allItemsToRestock = [];
    
    trucks.forEach(truck => {
        const truckItems = truck.inventory.filter(part => part.quantity <= (part.minStock || 0));
        truckItems.forEach(item => {
            allItemsToRestock.push({
                ...item,
                truckName: truck.name,
                truckNumber: truck.number
            });
        });
    });
    
    if (allItemsToRestock.length === 0) {
        document.querySelector('.report-table').classList.add('hidden');
        reportEmptyMessage.classList.remove('hidden');
    } else {
        document.querySelector('.report-table').classList.remove('hidden');
        reportEmptyMessage.classList.add('hidden');
        
        allItemsToRestock.forEach(part => {
            const tr = document.createElement('tr');
            const orderAmount = (part.maxStock || 1) > part.quantity ? (part.maxStock || 1) - part.quantity : 1;
            
            tr.innerHTML = `
                <td>${part.name}</td>
                <td style="font-family: monospace;">${part.partNumber}</td>
                <td><span style="background: rgba(59,130,246,0.15); color: var(--primary-color); padding: 2px 6px; border-radius: 4px; font-size: 0.85em; font-weight: 600; margin-right: 5px;">${part.truckName} (#${part.truckNumber})</span> ${part.location || ''}</td>
                <td style="color: var(--danger-color); font-weight: bold;">${part.quantity}</td>
                <td style="color: var(--success-color); font-weight: bold;">${orderAmount}</td>
            `;
            reportTableBody.appendChild(tr);
        });
    }
    
    reportModal.classList.remove('hidden');
}

function downloadCsv() {
    if (currentReportType === 'master') {
        downloadMasterCsv();
        return;
    }
    const activeTruck = getActiveTruck();
    const itemsToRestock = activeTruck.inventory.filter(part => part.quantity <= (part.minStock || 0));
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Part Name,Part Number,Location,Current Qty,Order Qty\r\n";
    
    itemsToRestock.forEach(part => {
        const orderAmount = (part.maxStock || 1) > part.quantity ? (part.maxStock || 1) - part.quantity : 1;
        const row = `"${part.name}","${part.partNumber}","${part.location || ''}",${part.quantity},${orderAmount}`;
        csvContent += row + "\r\n";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeTruck.name.replace(/\s+/g, '_')}_Restock_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadMasterCsv() {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Truck Name,Truck Number,Part Name,Part Number,Location,Current Qty,Order Qty\r\n";
    
    trucks.forEach(truck => {
        const itemsToRestock = truck.inventory.filter(part => part.quantity <= (part.minStock || 0));
        itemsToRestock.forEach(part => {
            const orderAmount = (part.maxStock || 1) > part.quantity ? (part.maxStock || 1) - part.quantity : 1;
            const row = `"${truck.name}","${truck.number}","${part.name}","${part.partNumber}","${part.location || ''}",${part.quantity},${orderAmount}`;
            csvContent += row + "\r\n";
        });
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Master_Restock_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function renderTruckSelector() {
    truckSelector.innerHTML = '';
    const regularTrucks = trucks.filter(t => t.id !== 'shop_master');
    
    if (regularTrucks.length === 0) {
        const option = document.createElement('option');
        option.textContent = "No trucks available";
        option.disabled = true;
        truckSelector.appendChild(option);
        return;
    }

    regularTrucks.forEach(t => {
        const option = document.createElement('option');
        option.value = t.id;
        option.textContent = `${t.name} (${t.number})`;
        if (t.id === activeTruckId) option.selected = true;
        truckSelector.appendChild(option);
    });
}

function switchTab(tabId) {
    if (tabId === 'shop') {
        shopTabBtn.classList.add('active');
        trucksTabBtn.classList.remove('active');
        if(truckControlsContainer) truckControlsContainer.style.display = 'none';
        activeTruckId = 'shop_master';
    } else {
        shopTabBtn.classList.remove('active');
        trucksTabBtn.classList.add('active');
        if(truckControlsContainer) truckControlsContainer.style.display = 'flex';
        
        if (activeTruckId === 'shop_master') {
            const firstTruck = trucks.find(t => t.id !== 'shop_master');
            activeTruckId = firstTruck ? firstTruck.id : null;
            if (activeTruckId) truckSelector.value = activeTruckId;
        }
    }
    saveState();
    renderInventory(searchInput.value);
}

function closeTruckModal() {
    truckModal.classList.add('hidden');
    truckForm.reset();
    currentTruckEditId = null;
}

function saveTruck() {
    if (currentTruckEditId) {
        const truck = trucks.find(t => t.id === currentTruckEditId);
        if (truck) {
            truck.name = truckNameInput.value.trim();
            truck.number = truckNumberInput.value.trim();
        }
    } else {
        const newTruck = {
            id: 't_' + generateId(),
            name: truckNameInput.value.trim(),
            number: truckNumberInput.value.trim(),
            inventory: []
        };
        trucks.push(newTruck);
        activeTruckId = newTruck.id;
    }
    saveState();
    renderTruckSelector();
    renderInventory(searchInput.value);
    closeTruckModal();
}

window.openTransferModal = (partId) => {
    const activeTruck = getActiveTruck();
    const part = activeTruck.inventory.find(p => p.id === partId);
    if (!part || trucks.length <= 1) {
        alert(trucks.length <= 1 ? "You need at least two trucks to transfer parts." : "Part not found.");
        return;
    }
    
    transferPartIdInput.value = partId;
    transferPartName.textContent = part.name;
    transferQuantityInput.max = part.quantity;
    transferQuantityInput.value = 1;
    transferMaxQtyText.textContent = `Max available: ${part.quantity}`;
    
    transferTargetTruck.innerHTML = '';
    trucks.forEach(t => {
        if (t.id !== activeTruckId) {
            const option = document.createElement('option');
            option.value = t.id;
            option.textContent = `${t.name} (${t.number})`;
            transferTargetTruck.appendChild(option);
        }
    });
    
    transferModal.classList.remove('hidden');
};

function closeTransferModal() {
    transferModal.classList.add('hidden');
    transferForm.reset();
}

function executeTransfer() {
    const partId = transferPartIdInput.value;
    const targetTruckId = transferTargetTruck.value;
    const qtyToTransfer = parseInt(transferQuantityInput.value);
    
    const sourceTruck = getActiveTruck();
    const targetTruck = trucks.find(t => t.id === targetTruckId);
    
    const sourcePartIndex = sourceTruck.inventory.findIndex(p => p.id === partId);
    if (sourcePartIndex === -1 || !targetTruck || qtyToTransfer <= 0) return;
    
    const sourcePart = sourceTruck.inventory[sourcePartIndex];
    if (sourcePart.quantity < qtyToTransfer) {
        alert("Not enough quantity to transfer.");
        return;
    }
    
    // Deduct from source
    sourcePart.quantity -= qtyToTransfer;
    
    // Add to target
    let targetPart = targetTruck.inventory.find(p => p.partNumber === sourcePart.partNumber);
    if (targetPart) {
        targetPart.quantity += qtyToTransfer;
    } else {
        targetTruck.inventory.push({
            ...sourcePart,
            id: generateId(),
            quantity: qtyToTransfer
        });
    }
    
    saveState();
    renderInventory(searchInput.value);
    closeTransferModal();
}

// Start the app
init();
