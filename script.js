// ============================================
// STATE MANAGEMENT
// ============================================
let appState = {
    rows: [],
    note: '',
    lastSaved: null
};

let saveTimer = null;
let isSaving = false;

// ============================================
// DOM ELEMENTS
// ============================================
const tableBody = document.getElementById('tableBody');
const calendarGrid = document.getElementById('calendarGrid');
const importantNote = document.getElementById('importantNote');
const saveStatus = document.getElementById('saveStatus');
const saveDot = document.querySelector('.save-dot');
const toast = document.getElementById('toast');

// ============================================
// CALENDAR DATA - 6 months in 2 rows
// ============================================
const months = [
    { name: 'July', year: 2026, month: 6, color: '#FF6B6B' },
    { name: 'August', year: 2026, month: 7, color: '#4ECDC4' },
    { name: 'September', year: 2026, month: 8, color: '#FFE66D' },
    { name: 'October', year: 2026, month: 9, color: '#A8E6CF' },
    { name: 'November', year: 2026, month: 10, color: '#FF9FF3' },
    { name: 'December', year: 2026, month: 11, color: '#54A0FF' }
];

// ============================================
// INITIALIZE APP
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderCalendar();
    renderTable();
    setupEventListeners();
    startAutoSave();
    // Force calendar update after everything loads
    setTimeout(() => updateCalendar(), 500);
    // Log app info
    console.log('🚀 PROGRESS OF WORK - App Loaded Successfully!');
    console.log(`📱 Screen Width: ${window.innerWidth}px`);
    console.log(`📅 Tracking ${months.length} months`);
});

// ============================================
// DATA MANAGEMENT
// ============================================
function loadData() {
    const saved = localStorage.getItem('workProgressData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            appState = data;
            importantNote.value = data.note || '';
            updateSaveIndicator(true);
            console.log('📂 Data loaded from LocalStorage');
        } catch (e) {
            console.error('❌ Error loading data:', e);
            initializeEmptyState();
        }
    } else {
        console.log('📂 No saved data found, initializing new state');
        initializeEmptyState();
    }
}

function initializeEmptyState() {
    appState = {
        rows: [],
        note: '',
        lastSaved: null
    };
    // Create initial 10 rows
    for (let i = 1; i <= 10; i++) {
        appState.rows.push(createEmptyRow(i));
    }
    saveData();
}

function createEmptyRow(sno) {
    return {
        id: Date.now() + Math.random() * 1000 + sno,
        sno: sno,
        date: '',
        details: '',
        price: '',
        total: 0,
        status: 'none' // 'done', 'not-done', 'thinking', 'none'
    };
}

function saveData() {
    appState.note = importantNote.value;
    appState.lastSaved = new Date().toISOString();
    localStorage.setItem('workProgressData', JSON.stringify(appState));
    updateSaveIndicator(true);
    showToast('💾 Data saved successfully!', 'success');
}

function autoSave() {
    if (!isSaving) {
        isSaving = true;
        updateSaveIndicator(false);
        appState.note = importantNote.value;
        appState.lastSaved = new Date().toISOString();
        localStorage.setItem('workProgressData', JSON.stringify(appState));
        setTimeout(() => {
            isSaving = false;
            updateSaveIndicator(true);
        }, 500);
    }
}

function startAutoSave() {
    saveTimer = setInterval(autoSave, 5000);
    console.log('⏰ Auto-save enabled (every 5 seconds)');
}

function updateSaveIndicator(saved) {
    if (saved) {
        saveDot.className = 'save-dot saved';
        saveStatus.textContent = '✅ Saved';
    } else {
        saveDot.className = 'save-dot saving';
        saveStatus.textContent = '💾 Saving...';
    }
}

// ============================================
// CALENDAR RENDERING
// ============================================
function renderCalendar() {
    calendarGrid.innerHTML = '';
    months.forEach(monthData => {
        const monthCard = createMonthCard(monthData);
        calendarGrid.appendChild(monthCard);
    });
    // Update calendar colors after rendering
    setTimeout(() => updateCalendar(), 100);
    console.log('📅 Calendar rendered');
}

function createMonthCard(monthData) {
    const card = document.createElement('div');
    card.className = 'month-card';

    const title = document.createElement('div');
    title.className = 'month-title';
    title.style.background = monthData.color;
    title.textContent = `${monthData.name} ${monthData.year}`;
    card.appendChild(title);

    const daysGrid = document.createElement('div');
    daysGrid.className = 'month-days-grid';

    // Day headers
    ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(day => {
        const header = document.createElement('div');
        header.className = 'day-header';
        header.textContent = day;
        daysGrid.appendChild(header);
    });

    // Get first day of month
    const firstDay = new Date(monthData.year, monthData.month, 1);
    const daysInMonth = new Date(monthData.year, monthData.month + 1, 0).getDate();
    const startDay = firstDay.getDay();

    // Empty cells
    for (let i = 0; i < startDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'day-cell empty';
        daysGrid.appendChild(empty);
    }

    // Days
    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'day-cell';
        dayCell.textContent = day;
        const dateStr = `${monthData.year}-${String(monthData.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        dayCell.dataset.date = dateStr;
        
        daysGrid.appendChild(dayCell);
    }

    card.appendChild(daysGrid);
    return card;
}

// ============================================
// DATE STATUS - CRITICAL FOR CALENDAR COLORS
// ============================================
function getDateStatus(dateStr) {
    // Find ANY row with matching date and non-none status
    for (let i = 0; i < appState.rows.length; i++) {
        const row = appState.rows[i];
        if (row.date === dateStr && row.status !== 'none') {
            return row.status;
        }
    }
    return 'none';
}

// ============================================
// TABLE RENDERING
// ============================================
function renderTable() {
    tableBody.innerHTML = '';
    appState.rows.forEach((row, index) => {
        const tr = createRowElement(row, index);
        tableBody.appendChild(tr);
    });
    updateTotals();
    // Update calendar after table render
    setTimeout(() => updateCalendar(), 100);
    console.log(`📊 Table rendered with ${appState.rows.length} rows`);
}

// ============================================
// CREATE ROW ELEMENT
// ============================================
function createRowElement(row, index) {
    const tr = document.createElement('tr');
    tr.dataset.id = row.id;

    // S.No
    const snoTd = document.createElement('td');
    snoTd.className = 'sno-cell';
    snoTd.textContent = row.sno;
    tr.appendChild(snoTd);

    // Date
    const dateTd = document.createElement('td');
    dateTd.className = 'date-cell';
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = row.date || '';
    dateInput.addEventListener('change', (e) => {
        row.date = e.target.value;
        // Update calendar immediately when date changes
        setTimeout(() => updateCalendar(), 100);
        autoSave();
    });
    dateTd.appendChild(dateInput);
    tr.appendChild(dateTd);

    // Details
    const detailsTd = document.createElement('td');
    detailsTd.className = 'details-cell';
    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'tooltip-trigger';
    
    const textarea = document.createElement('textarea');
    textarea.value = row.details || '';
    textarea.placeholder = 'Enter work details...';
    textarea.addEventListener('input', (e) => {
        row.details = e.target.value;
        autoSave();
        updateTooltip(e.target);
    });
    detailsDiv.appendChild(textarea);
    
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip-text';
    tooltip.textContent = row.details || '';
    detailsDiv.appendChild(tooltip);
    
    detailsTd.appendChild(detailsDiv);
    tr.appendChild(detailsTd);

    // Price
    const priceTd = document.createElement('td');
    priceTd.className = 'price-cell';
    const priceInput = document.createElement('input');
    priceInput.type = 'number';
    priceInput.step = '0.01';
    priceInput.min = '0';
    priceInput.value = row.price || '';
    priceInput.placeholder = '0.00';
    priceInput.addEventListener('input', (e) => {
        row.price = parseFloat(e.target.value) || 0;
        updateTotals();
        autoSave();
    });
    priceTd.appendChild(priceInput);
    tr.appendChild(priceTd);

    // Total
    const totalTd = document.createElement('td');
    totalTd.className = 'total-cell';
    totalTd.textContent = row.total.toFixed(2);
    tr.appendChild(totalTd);

    // Status
    const statusTd = document.createElement('td');
    statusTd.className = 'status-cell';
    const statusGroup = document.createElement('div');
    statusGroup.className = 'status-group';

    const statuses = [
        { value: 'done', label: '✅', text: 'YES', class: 'done' },
        { value: 'not-done', label: '❌', text: 'NO', class: 'not-done' },
        { value: 'thinking', label: '❓', text: 'WAIT', class: 'thinking' }
    ];

    statuses.forEach(s => {
        const label = document.createElement('label');
        label.className = `status-checkbox ${s.class}`;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = row.status === s.value;
        
        // CRITICAL: Proper checkbox change handler
        checkbox.addEventListener('change', function(e) {
            // Get the current row's data
            const currentRow = appState.rows.find(r => r.id == tr.dataset.id);
            if (!currentRow) return;
            
            if (this.checked) {
                // Uncheck all other status checkboxes in this row
                const siblings = this.closest('.status-group').querySelectorAll('input[type="checkbox"]');
                siblings.forEach(sib => {
                    if (sib !== this) sib.checked = false;
                });
                currentRow.status = s.value;
                console.log(`✅ Status set to: ${s.value} for date: ${currentRow.date}`);
            } else {
                currentRow.status = 'none';
                console.log(`❌ Status cleared for date: ${currentRow.date}`);
            }
            
            // CRITICAL: Update calendar immediately
            setTimeout(() => {
                updateCalendar();
                autoSave();
            }, 50);
        });
        
        const checkmark = document.createElement('span');
        checkmark.className = 'checkmark';
        // For thinking status, use blue question mark
        if (s.value === 'thinking') {
            checkmark.textContent = '❓';
            checkmark.style.color = '#3498DB'; // Blue color
        } else {
            checkmark.textContent = s.label;
        }
        
        const statusLabel = document.createElement('span');
        statusLabel.className = 'status-label';
        statusLabel.textContent = s.text;
        
        label.appendChild(checkbox);
        label.appendChild(checkmark);
        label.appendChild(statusLabel);
        statusGroup.appendChild(label);
    });

    statusTd.appendChild(statusGroup);
    tr.appendChild(statusTd);

    // Actions
    const actionTd = document.createElement('td');
    actionTd.className = 'action-cell';
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn-save';
    saveBtn.textContent = '💾 Save';
    saveBtn.addEventListener('click', () => {
        saveData();
        saveBtn.textContent = '✅ Saved';
        setTimeout(() => {
            saveBtn.textContent = '💾 Save';
        }, 2000);
    });
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.addEventListener('click', () => {
        if (confirm(`Delete row ${row.sno}?`)) {
            deleteRow(row.id);
        }
    });
    
    actionTd.appendChild(saveBtn);
    actionTd.appendChild(deleteBtn);
    tr.appendChild(actionTd);

    return tr;
}

// ============================================
// UPDATE TOOLTIP
// ============================================
function updateTooltip(textarea) {
    const parent = textarea.parentElement;
    const tooltip = parent.querySelector('.tooltip-text');
    if (tooltip) {
        tooltip.textContent = textarea.value;
    }
}

// ============================================
// UPDATE TOTALS
// ============================================
function updateTotals() {
    let runningTotal = 0;
    appState.rows.forEach(row => {
        if (row.price && row.price > 0) {
            runningTotal += row.price;
        }
        row.total = runningTotal;
    });
    
    // Update total cells
    const totalCells = document.querySelectorAll('.total-cell');
    appState.rows.forEach((row, index) => {
        if (totalCells[index]) {
            totalCells[index].textContent = row.total.toFixed(2);
        }
    });
}

// ============================================
// CRITICAL: UPDATE CALENDAR COLORS
// ============================================
function updateCalendar() {
    console.log('🔄 Updating calendar colors...');
    const dayCells = document.querySelectorAll('.day-cell:not(.empty)');
    console.log(`📅 Found ${dayCells.length} day cells`);
    
    let greenCount = 0;
    let redCount = 0;
    let blueCount = 0;
    let noStatusCount = 0;
    
    dayCells.forEach(cell => {
        const date = cell.dataset.date;
        const status = getDateStatus(date);
        
        // Reset all classes - start fresh
        cell.className = 'day-cell';
        
        // Apply status class based on status
        if (status === 'done') {
            cell.classList.add('status-done');
            greenCount++;
        } else if (status === 'not-done') {
            cell.classList.add('status-not-done');
            redCount++;
        } else if (status === 'thinking') {
            cell.classList.add('status-thinking');
            blueCount++;
        } else {
            noStatusCount++;
            // Keep default background
            cell.style.background = '#f8f9fa';
            cell.style.color = '#333';
        }
    });
    
    console.log(`📊 Calendar Summary: ${greenCount} Green ✅, ${redCount} Red ❌, ${blueCount} Blue ❓, ${noStatusCount} No Status`);
}

// ============================================
// DELETE ROW
// ============================================
function deleteRow(id) {
    const index = appState.rows.findIndex(row => row.id === id);
    if (index !== -1) {
        appState.rows.splice(index, 1);
        // Re-number rows
        appState.rows.forEach((row, i) => {
            row.sno = i + 1;
        });
        // Check if we need to add a row (maintain at least 10 rows)
        if (appState.rows.length < 10) {
            const lastSno = appState.rows.length;
            appState.rows.push(createEmptyRow(lastSno + 1));
        }
        renderTable();
        saveData();
        showToast('🗑️ Row deleted successfully!', 'info');
    }
}

// ============================================
// ADD ROW
// ============================================
function addRow() {
    const lastSno = appState.rows.length;
    const newRow = createEmptyRow(lastSno + 1);
    appState.rows.push(newRow);
    renderTable();
    autoSave();
}

// ============================================
// CHECK AND ADD ROW (3rd last row trigger)
// ============================================
function checkAndAddRow() {
    const rows = appState.rows;
    const emptyRows = rows.filter(r => !r.date && !r.details && !r.price);
    
    // If there are less than 3 empty rows at the end, add more
    if (emptyRows.length < 3) {
        for (let i = 0; i < 3; i++) {
            const lastSno = appState.rows.length;
            appState.rows.push(createEmptyRow(lastSno + 1));
        }
        renderTable();
        console.log('📊 New rows added automatically');
    }
}

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    // Important note auto-save
    importantNote.addEventListener('input', () => {
        autoSave();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveData();
            showToast('💾 Manual save triggered!', 'success');
        }
    });

    // Detect row fill for auto-add
    tableBody.addEventListener('input', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            const row = e.target.closest('tr');
            if (row) {
                const rowIndex = Array.from(tableBody.children).indexOf(row);
                const totalRows = appState.rows.length;
                if (rowIndex >= totalRows - 3) {
                    // Check if this row has data
                    const rowData = appState.rows[rowIndex];
                    if (rowData && (rowData.date || rowData.details || rowData.price)) {
                        checkAndAddRow();
                    }
                }
            }
        }
    });

    // Add event listener for date changes to update calendar
    tableBody.addEventListener('change', (e) => {
        if (e.target.type === 'date') {
            // Update the row's date
            const row = e.target.closest('tr');
            if (row) {
                const rowId = row.dataset.id;
                const rowData = appState.rows.find(r => r.id == rowId);
                if (rowData) {
                    rowData.date = e.target.value;
                    setTimeout(() => updateCalendar(), 100);
                    autoSave();
                }
            }
        }
    });

    console.log('🎯 Event listeners set up');
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// SAVE ON PAGE UNLOAD
// ============================================
window.addEventListener('beforeunload', () => {
    autoSave();
    console.log('💾 Data saved before page unload');
});

// ============================================
// FORCE CALENDAR UPDATE EVERY 5 SECONDS (Safety Net)
// ============================================
setInterval(() => {
    updateCalendar();
}, 5000);

// ============================================
// MOBILE ENHANCEMENTS
// ============================================

// Auto-zoom fix for mobile inputs
document.addEventListener('focusin', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        // Don't zoom on mobile
        if (window.innerWidth < 768) {
            setTimeout(function() {
                e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        }
    }
});

// Fix for mobile touch events
document.addEventListener('touchstart', function() {
    // Improve touch response
}, { passive: true });

// Prevent zoom on double tap (iOS)
let lastTouchEnd = 0;
document.addEventListener('touchend', function(e) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, { passive: false });

// ============================================
// WINDOW RESIZE HANDLER
// ============================================
let resizeTimeout;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        console.log(`📱 Window resized to: ${window.innerWidth}px`);
        // Re-render calendar if needed for responsive layout
        if (window.innerWidth < 480) {
            // Mobile view adjustments
        }
    }, 250);
});

// ============================================
// EXPORT FOR DEBUGGING
// ============================================
window.debug = {
    appState,
    saveData,
    loadData,
    renderTable,
    updateCalendar,
    getDateStatus,
    months
};

console.log('✅ PROGRESS OF WORK - Ready to use!');
console.log('🔍 For debugging, use: window.debug');
console.log('📱 Mobile enhancements enabled!');
console.log(`📐 Current screen width: ${window.innerWidth}px`);