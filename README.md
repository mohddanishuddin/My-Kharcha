# My Kharcha — Personal Expense Tracker PWA

An offline-first Personal Expense Tracker Progressive Web App inspired by Monefy Pro, built with Indian Rupee (`₹` / INR) formatting and a dark charcoal theme by default.

## Features

- **Home Screen Donut Chart**: Interactive SVG donut chart displaying **Total Income** (green), **Total Expense** (red), and **Carry-over / Net**, surrounded by **16 category icons** with percentages and connector lines:
  - Food, Eating out, Groceries, Milk & dairy, Meat & Fish, Fruits, Vegetables, Shopping, Kids, Pets, Home/Rent, Bike/Transport, Personal Care, Gifts, Bills, Others.
- **Date-Wise Transaction List View**: Tap the green `Balance ₹...` button to toggle collapsible date headers with entry count badge and daily total. Tap any entry to Edit or Delete.
- **Left Filter Drawer**: Filter by account (`All accounts`, `Cash`, `UPI / Bank` in INR) and period (`Day`, `Week`, `Month`, `Year`, `All`, `Interval`, `Choose date`).
- **Account Transfers**: Transfer funds between `Cash` and `UPI / Bank` without inflating Income or Expense totals.
- **Full Separate Settings Page**:
  - **Balance**: Carry over toggle, Budget mode toggle + monthly budget bar
  - **General**: Dark theme toggle (default ON), INR (`₹`) formatting, 4-digit Passcode protection for editing/deleting
  - **Data & Backup**: Export CSV, Export JSON backup, Import/Restore JSON backup, Clear all data
  - **Google Sheets Auto-Sync (Optional)**: Paste your Google Apps Script Web App URL for optional backup sync
- **100% Offline-First**: Stores all data locally in IndexedDB with a Service Worker (`sw.js`), Web App Manifest (`manifest.json`), and crisp `192×192` & `512×512` icons.

## Run Locally

Serve the folder with any static server (or deploy directly to GitHub Pages) to enable full PWA installation & offline caching.

## Google Sheets Apps Script (Optional)

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var payload = JSON.parse(e.postData.contents);
  sheet.clear();
  sheet.appendRow(['Date', 'Type', 'Category', 'Amount', 'Account', 'Note']);
  (payload.transactions || []).forEach(function(tx) {
    sheet.appendRow([tx.date, tx.type, tx.category, tx.amount, tx.account || '', tx.note || '']);
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
```
