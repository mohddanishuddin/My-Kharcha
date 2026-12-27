# My Kharcha (v4) — Personal Expense Tracker PWA

Offline-first Personal Expense Tracker Progressive Web App inspired by Monefy Pro, built with Indian Rupee (`₹` / INR) formatting, dark charcoal theme by default, **Monefy Pro CSV import**, **30-day Recycle Bin**, and **Google Sheets Mirror Backup**.

## What's New in v4

- **Complete Android/Browser Back Button Support**: `popstate` history tracking now covers **all** modals (`Recycle Bin`, `Confirm`, `PIN Passcode`, `Transfer`, `Date/Interval`, `Apps Script`, `Transaction`, `CSV Preview`, `Health Check`), Filter Drawer, Settings, and List view — pressing Back unwinds cleanly to Home without accidentally closing the app.
- **CSV Single Decimal Comma Fix**: `parseMonefyAmount` now parses single decimal commas like `-12,5` as `-12.5` (matching `-12,50`), while keeping thousands commas like `26,500` and `1,25,000` accurate.
- **Auto-Retry Pending Sync on Launch**: When the app opens online with a `pendingSync` flag, it automatically retries a guarded non-forced sync without requiring a manual banner tap.
- **Mobile Apps Script Modal Scroll Fix**: `Copy Full Script` button is always visible inside the modal on small mobile screens.

## Core Architecture (Unchanged from v3)

- **IndexedDB**: `my_kharcha_db` (v2 schema preserved — zero data loss for existing entries).
- **Apps Script Plain-Text Date Guard**: `.setNumberFormat('@')` before every `.setValues(...)` write on Main & Mirror Sheets + `normalizeDateCell()` in `Asia/Kolkata`.
- **Safe Non-Forced Sync & Restore**: Guarded sync by default; forced overwrite & Sheet restore both require confirmation + 4-digit Edit Passcode.
- **Sanitized JSON Backup Export**: Strips `passcode`, `syncSecret`, and `sheetsUrl`.
- **30-Day Recycle Bin**: Soft-delete with 1-tap `UNDO` toast, Restore, and passcode-gated Delete Forever.
- **Safe Cache Refresh**: `Check / Reload Latest Update` clears **only** caches matching `kharcha` (never touches `khata` or `ledger` caches or IndexedDB).
