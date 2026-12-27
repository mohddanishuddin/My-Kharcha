# My Kharcha (v2) — Personal Expense Tracker PWA

Offline-first Personal Expense Tracker Progressive Web App inspired by Monefy Pro, built with Indian Rupee (`₹` / INR) formatting, dark charcoal theme by default, **Monefy Pro CSV import**, **30-day Recycle Bin**, and **Google Sheets Mirror Backup**.

## What's New in v2

- **Larger, Tighter Monefy Pro Donut UI**: ~36% larger donut ring with sharper INR totals inside, bigger perimeter icons & percentages, smart clockwise slice alignment for cleaner connector lines, zero dead gaps, removed hint line, and bolder bottom `Balance ₹...`, `-`, and `+` buttons.
- **Monefy Pro CSV (`;`) Importer**: 1-tap full history import supporting `DD/MM/YYYY` dates, comma/negative amounts, category trimming, auto-created missing categories, `Future recurring records` toggle (default OFF), and a verified summary preview modal before replacing data.
- **30-Day Recycle Bin + 1-Tap UNDO**: Soft-delete entries safely with an instant `UNDO` toast and Restore / Delete Forever inside Settings.
- **Google Sheets Auto-Sync + 2nd Mirror Sheet**:
  - Copyable Apps Script v2 with `SYNC_SECRET`, `MIRROR_SHEET_ID`, `MyKharchaBackup`, `Categories`, `_SyncMeta`, `PreviousBackup`, 7-day rolling `SnapTx_YYYY-MM-DD`, `runWeeklyBackup()`, and `runMonthlyBackup()`.
  - Single-flight sync queue (`syncInFlight` + `syncQueued`), persistent `mkh_device_id`, `CLOUD_NEWER` and `OVERWRITE_BLOCKED` (>50% drop) guards.
  - Entry-by-entry **Backup Health Check** comparing Phone vs Google Sheet with conditional `Sync Now` + `Restore Sheet` warning flow.
- **Security & Safe Refresh**:
  - 4-digit Edit Passcode (default `7860`, changeable in Settings, 5 wrong attempts = 1-minute lockout).
  - Zero native `confirm()` / `alert()` popups.
  - No Delete All Data / Danger Zone button.
  - Safe `Check / Reload Latest Update` button clears **only** `kharcha` caches (never touches `khata` or `ledger` caches or IndexedDB).
