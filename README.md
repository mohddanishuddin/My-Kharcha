# My Kharcha (v3) — Personal Expense Tracker PWA

Offline-first Personal Expense Tracker Progressive Web App inspired by Monefy Pro, built with Indian Rupee (`₹` / INR) formatting, dark charcoal theme by default, **Monefy Pro CSV import**, **30-day Recycle Bin**, and **Google Sheets Mirror Backup**.

## What's New in v3

- **Apps Script Plain-Text Date Guard**: Calls `.setNumberFormat('@')` before every `.setValues(...)` write on both the Main Sheet and Mirror Sheet, and normalizes any existing JavaScript `Date` cells to `YYYY-MM-DD` strings in `Asia/Kolkata`.
- **Safe Non-Forced Sync & Restore**:
  - Health Check compares **active entry count, total income, total expense, net balance, sync version, and 2nd Mirror Sheet status** between Phone and Google Sheet.
  - Default **Sync Now** always uses guarded non-forced sync; forced overwrite requires an explicit warning modal + 4-digit Edit Passcode.
  - **Restore Sheet** blocks empty/invalid responses and always shows exact counts & totals + Edit Passcode verification before overwriting IndexedDB.
- **Account Transfer Balance Fix**: Incoming/outgoing transfers in the current period are accurately reflected when viewing `Cash` or `UPI / Bank` balances (while staying neutral on `All accounts`).
- **Pending Sync Visibility & Auto-Retry**: Failed, offline, or blocked syncs show a clear warning toast and a persistent **Pending sync** badge/banner, and automatically retry when the device comes back online.
- **Upgraded CSV Importer**: Supports both `;` and `,` delimiters, parses European decimal commas (`-12,50`) and thousands commas (`26,500`), shows skipped row counts/reasons in the preview modal, and uses normal guarded sync after import.
- **Clean Fresh Installs**: Removed dummy/sample seed entries (existing IndexedDB data is untouched).
- **Sanitized JSON Backup Export**: Strips `passcode`, `syncSecret`, and `sheetsUrl` before saving exported JSON backups.
- **UX Fixes**: Monthly budget bar shown only in **Month** view, future-date warning when `Future recurring records` is OFF, and Android/browser **Back button** (`popstate`) navigation back to Home instead of exiting the PWA.

## Core Architecture

- **IndexedDB**: `my_kharcha_db` (v2 schema preserved — safe upgrade with zero data loss).
- **30-Day Recycle Bin**: Soft-delete with 1-tap `UNDO` toast, Restore, and passcode-gated Delete Forever.
- **Security**: 4-digit Edit Passcode (default `7860`, changeable in Settings, 5 wrong attempts = 1-minute lockout). Zero native `confirm()`/`alert()` dialogs and no Delete All Data / Danger Zone button.
- **Safe Cache Refresh**: `Check / Reload Latest Update` clears **only** caches matching `kharcha` (never touches `khata` or `ledger` caches or IndexedDB).
