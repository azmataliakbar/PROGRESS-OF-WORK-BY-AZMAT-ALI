// State Management
let appState = {
    rows: [],
    note: '',
    lastSaved: null
};

let saveTimer = null;
let isSaving = false;

// DOM Elements
const tableBody = document.getElementById('tableBody');
const calendarGrid = document.getElementById('calendarGrid');
const importantNote = document.getElementById('importantNote');
const saveStatus = document.getElementById('saveStatus');
const saveDot = document.querySelector('.save-dot');
const toast = document.getElementById('toast');

// Calendar Data - 6 months in 2 rows
const months = [
    { name: 'July', year: 2026, month: 6, color: '#FF6B6B' },
    { name: 'August', year: 2026, month: 7, color: '#4ECDC4' },
    { name: 'September', year: 2026, month: 8, color: '#FFE66D' },
    { name: 'October', year: 2026, month: 9, color: '#A8E6CF' },
    { name: 'November', year: 2026, month: 10, color: '#FF9FF3' },
    { name: 'December', year: 2026, month: 11, color: '#54A0FF' }
];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderCalendar();
    renderTable();
    setupEventListeners();
    startAutoSave();
    // Force calendar update after everything loads
    setTimeout(() => updateCalendar(), 500);
});

// Data Management
function loadData() {
    const saved = localStorage.getItem('workProgressData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            appState = data;
            importantNote.value = data.note || '';
            updateSaveIndicator(true);
        } catch (e) {
            console.error('Error loading data:', e);
            initializeEmptyState();
        }
    } else {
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
    showToast('Data saved successfully!', 'success');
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

// Calendar Rendering
function renderCalendar() {
    calendarGrid.innerHTML = '';
    months.forEach(monthData => {
        const monthCard = createMonthCard(monthData);
        calendarGrid.appendChild(monthCard);
    });
    // Update calendar colors after rendering
    setTimeout(() => updateCalendar(), 100);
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

// CRITICAL FIX: Get date status from all rows - checks ALL rows properly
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

// Table Rendering
function renderTable() {
    tableBody.innerHTML = '';
    appState.rows.forEach((row, index) => {
        const tr = createRowElement(row, index);
        tableBody.appendChild(tr);
    });
    updateTotals();
    // Update calendar after table render
    setTimeout(() => updateCalendar(), 100);
}

// Create row element with proper event handling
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

    // Status - FIXED with blue question mark and proper event handling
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
        
        // CRITICAL FIX: Proper checkbox change handler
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

// Update Tooltip
function updateTooltip(textarea) {
    const parent = textarea.parentElement;
    const tooltip = parent.querySelector('.tooltip-text');
    if (tooltip) {
        tooltip.textContent = textarea.value;
    }
}

// Update Totals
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

// CRITICAL FIX: Update Calendar with proper colors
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
            console.log(`✅ ${date} → DONE (Green)`);
        } else if (status === 'not-done') {
            cell.classList.add('status-not-done');
            redCount++;
            console.log(`❌ ${date} → NOT DONE (Red)`);
        } else if (status === 'thinking') {
            cell.classList.add('status-thinking');
            blueCount++;
            console.log(`❓ ${date} → THINKING (Blue)`);
        } else {
            noStatusCount++;
            // Keep default background
            cell.style.background = '#f8f9fa';
            cell.style.color = '#333';
        }
    });
    
    console.log(`📊 Calendar Summary: ${greenCount} Green, ${redCount} Red, ${blueCount} Blue, ${noStatusCount} No Status`);
    console.log('✅ Calendar update complete!');
}

// Delete Row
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
        showToast('Row deleted successfully!', 'info');
    }
}

// Add Row
function addRow() {
    const lastSno = appState.rows.length;
    const newRow = createEmptyRow(lastSno + 1);
    appState.rows.push(newRow);
    renderTable();
    autoSave();
}

// Check if we need to add row (when editing 3rd last row)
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
    }
}

// Event Listeners with proper date handling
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
            showToast('Manual save triggered!', 'success');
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
}

// Toast Notification
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Save on page unload
window.addEventListener('beforeunload', () => {
    autoSave();
});

// Force a calendar update every 5 seconds (safety net)
setInterval(() => {
    updateCalendar();
}, 5000);

// Export functions for debugging (optional)
window.debug = {
    appState,
    saveData,
    loadData,
    renderTable,
    updateCalendar,
    getDateStatus
};

console.log('🚀 App loaded successfully!');
console.log('📅 Calendar months:', months);
console.log('');
console.log('📋 HOW TO TEST CALENDAR COLORS:');
console.log('1. Enter a date in any row (e.g., 2026-07-15)');
console.log('2. Click one of the checkboxes:');
console.log('   ✅ YES → Date turns GREEN');
console.log('   ❌ NO → Date turns RED');  
console.log('   ❓ WAIT → Date turns BLUE');
console.log('3. Check the calendar above!');
console.log('');
console.log('🔍 Open Developer Tools (F12) to see detailed logs');