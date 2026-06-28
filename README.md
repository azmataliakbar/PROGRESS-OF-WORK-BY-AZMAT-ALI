# 📋 PROGRESS OF WORK - Work Progress Tracker

A powerful, self-contained web application for tracking work progress with automatic data persistence, interactive calendar, and real-time status updates.

## ✨ Features

### 📅 Smart Calendar
- **6-Month View** (July - December 2026) displayed in 2 rows
- **Color-coded dates** that automatically update based on job status:
  - 🟢 **Green** = Job Completed (YES)
  - 🔴 **Red** = Job Not Completed (NO)
  - 🔵 **Blue** = Job Under Review (WAIT/Thinking)
- **Interactive dates** with hover effects

### 📊 Dynamic Work Table
- **Auto-incrementing serial numbers**
- **Date picker** for easy date selection
- **Auto-expanding text areas** for work details
- **Hover tooltips** showing full text content
- **Real-time total calculation** (cumulative sum)
- **10 initial rows** with automatic row addition when reaching 3rd last row

### ✅ Smart Status Tracking
- **Three status options** with visual indicators:
  - ✅ **YES** (Green) - Job Completed
  - ❌ **NO** (Red) - Job Not Completed
  - ❓ **WAIT** (Blue) - Under Review/Thinking
- **Radio-button behavior** - only one status per row
- **Instant calendar updates** when status changes

### 💾 Data Management
- **Auto-save every 5 seconds** - never lose your work
- **Manual save** with green "Save" button per row
- **Delete functionality** with confirmation dialog
- **LocalStorage persistence** - survives:
  - Computer restarts 💻
  - Power outages ⚡
  - Browser closures 🌐
  - Tab switches 🔄
- **Data survives even after switching off computer** (stored locally)

### 📝 Important Notes
- **Dedicated notes section** at bottom
- **Auto-saves** with everything else
- **Expanding text area** for unlimited notes

### 🎨 Beautiful UI
- **Gradient backgrounds** and shadows
- **Bold, colorful text** with shadow effects
- **Responsive design** - works on all devices
- **Caligraphy-style footer** "Azmat Ali"
- **Toast notifications** for user feedback
- **Save indicator** showing auto-save status

---

## 📁 Project Structure
PROGRESS-OF-WORK/
│
├── index.html # Main HTML structure
├── style.css # All styles and animations
├── app.js # Application logic
└── README.md # Documentation (this file)

text

### File Details

#### `index.html`
- Main application structure
- Semantic HTML5 elements
- Embedded Google Fonts for caligraphy style
- All sections: Header, Calendar, Table, Notes, Footer

#### `style.css`
- Complete styling with responsive design
- Gradient backgrounds and animations
- Calendar styling with color-coded dates
- Status checkbox styling with visual feedback
- Print-friendly and mobile-responsive
- Scrollbar customization

#### `app.js`
- Full application logic
- LocalStorage data persistence
- Auto-save mechanism (5-second interval)
- Calendar rendering and updates
- Dynamic table management
- Status handling with real-time updates
- Tooltip functionality
- Toast notification system

---

## 🚀 How to Use

### Installation

1. **Download all files** from the project folder
2. **Save them in the same directory**
3. **Double-click `index.html`** - it will open in your browser
4. **Start tracking your work!**

### No installation required - it's a single-page application!

---

## 📖 User Guide

### 1. Entering Work Details

1. **Select a Date**: Click the date picker in any row
2. **Enter Work Details**: Type in the text area (auto-expands)
3. **Add Price**: Enter the amount (auto-calculates total)
4. **Set Status**: Click one of:
   - ✅ **YES** = Work Completed
   - ❌ **NO** = Work Not Completed
   - ❓ **WAIT** = Work Under Review

### 2. Calendar Updates

- When you set a status, the **calendar date automatically changes color**
- 🟢 **Green** = Completed (YES)
- 🔴 **Red** = Not Completed (NO)
- 🔵 **Blue** = Under Review (WAIT)

### 3. Managing Rows

- **New rows** appear automatically when you reach the 3rd last row
- **Save Row**: Click green "💾 Save" button
- **Delete Row**: Click red "🗑️ Delete" button (confirmation required)
- **Serial Numbers** auto-update when rows are deleted

### 4. Data Persistence

- **Auto-save** occurs every 5 seconds automatically
- **Manual save**: Press `Ctrl+S` or click any "Save" button
- **Data stored** in your browser's LocalStorage
- **Survives** computer restarts, power cuts, and browser closures

### 5. Important Notes

- Type any notes in the "Important Note" section
- Notes auto-save with everything else
- **Persists** across sessions

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+S` | Manual Save |
| `Tab` | Navigate between fields |
| `Enter` | Complete input |

---

## 🎨 Color Scheme

| Element | Color | Usage |
|---------|-------|-------|
| 🟢 Green | `#2ECC71` | Completed jobs (YES) |
| 🔴 Red | `#E74C3C` | Not completed (NO) |
| 🔵 Blue | `#3498DB` | Under review (WAIT) |
| 📅 Month Colors | Various | Different months in calendar |
| 💾 Save Button | Green gradient | Save row data |
| 🗑️ Delete Button | Red gradient | Delete row data |

---

## 📱 Responsive Design

The application works on:

- **Desktop** (Full experience)
- **Tablet** (2-column calendar view)
- **Mobile** (Single column, optimized controls)

---

## 🛠️ Technical Details

### Built With
- **HTML5** - Semantic markup
- **CSS3** - Flexbox, Grid, Animations
- **Vanilla JavaScript** - ES6+ features
- **LocalStorage API** - Data persistence
- **Google Fonts** - 'Great Vibes' (caligraphy), 'Roboto' (body)

### Browser Support
- Chrome (recommended)
- Firefox
- Edge
- Safari
- Opera

---

## 🔧 Troubleshooting

### Common Issues

#### Calendar colors not updating?
1. **Check console** for errors (F12 → Console)
2. **Verify date format** matches (YYYY-MM-DD)
3. **Run force update** in console:
   ```javascript
   updateCalendar();
Data not persisting?
Check LocalStorage:

javascript
localStorage.getItem('workProgressData');
Clear and restart:

javascript
localStorage.clear();
location.reload();
Rows not auto-adding?
Ensure you're editing the 3rd last row

Check console for errors

💡 Tips & Best Practices
Always save regularly - though auto-save handles it

Use clear work descriptions for better tracking

Update status immediately when work changes

Keep important notes for project context

Export data if needed (copy from LocalStorage)

🔒 Privacy & Security
All data is stored locally in your browser

No data is sent to any server

No internet connection required after initial load

Your data stays on your machine only

🎯 Future Enhancements (Planned)
Export data as CSV/Excel

Data backup/restore functionality

Dark mode toggle

Search and filter rows

Charts and statistics

Multiple project support

Cloud sync option

👨‍💻 Developer Notes
Architecture
MVC-like pattern: Model (appState), View (render functions), Controller (event handlers)

Event-driven: All user actions trigger updates

State management: Centralized appState object

Persistent storage: LocalStorage with auto-save

Key Functions
renderCalendar() - Builds the 6-month calendar

renderTable() - Renders all table rows

updateCalendar() - Updates calendar colors based on status

updateTotals() - Calculates cumulative sums

saveData() - Saves to LocalStorage

autoSave() - Auto-save interval

📄 License
This project is free to use for personal and commercial purposes.

🙏 Credits
Designed & Developed by: Azmat Ali

Font: Great Vibes by Google Fonts

Icons: Unicode emojis

📞 Support
For issues or questions:

Check the console for errors (F12)

Clear browser cache

Ensure all files are in the same folder

Try a different browser

🎉 Thank You!
Thank you for using PROGRESS OF WORK! This tool is designed to make tracking your work progress simple, visual, and efficient.

#### Made with ❤️ by Azmat Ali