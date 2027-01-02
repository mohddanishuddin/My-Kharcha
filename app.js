/* ==========================================================================
   My Kharcha v2 - Offline-First Personal Expense Tracker PWA
   Pure vanilla JS + IndexedDB + Large SVG Donut + Monefy CSV Import +
   30-Day Recycle Bin + Google Sheets Mirror Sync + Passcode Lockout
   ========================================================================== */

(() => {
  'use strict';

  // -------------------- Version & Storage Constants --------------------
  const APP_VERSION = 'v43';
  const FIXED_EXPENSE_CAT_NAMES = new Set([
    'maid', 'zainab', 'home/rent', 'bills', 'education', 'qurbani & religious', 'renovation'
  ]);
  const HEALTH_SNAPSHOT_STORAGE_KEY = 'my_kharcha_last_health_snapshot';
  const SYNC_SCHEMA_VERSION = 30;
  const MAX_RECURRING_STEP = 500;
  const SYNC_TRANSIENT_WARN_MS = 48 * 60 * 60 * 1000;
  const DB_NAME = 'my_kharcha_db';
  const DB_VERSION = 2;
  const STORE_TX = 'transactions';
  const STORE_CATS = 'categories';
  const STORE_SETTINGS = 'settings';
  const RECYCLE_DAYS = 30;
  const DEFAULT_PIN = '7860';
  const MAX_PIN_ATTEMPTS = 5;
  const PIN_LOCK_MS = 60 * 1000;

  const ACCOUNT_LABELS = {
    all: 'All accounts',
    cash: 'Cash',
    upi_bank: 'UPI / Bank'
  };

  // -------------------- Default Icon Palette --------------------
  const GENERIC_ICONS = [
    '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
    '<path d="M4 6h16v12H4z"/><path d="M4 10h16"/>',
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/>',
    '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z"/><circle cx="12" cy="9" r="2.2"/>',
    '<path d="M12 2v20M5 12h14"/><circle cx="12" cy="12" r="9"/>'
  ];

  // Exact Monefy Pro HD crisp line icons matching user Categories screenshots (v18 symmetrical 24x24)
  const SMART_ICON_MAP = {
    'bills': '<g transform="rotate(-45 12 12)"><path d="M4.2 7.2h11.8l4.2 4.8-4.2 4.8H4.2a1 1 0 0 1-1-1V8.2a1 1 0 0 1 1-1z"/><circle cx="16.4" cy="12" r="1.1"/><path d="M12.1 9.9c-.4-.6-1.1-.9-2-.9-1.1 0-1.9.6-1.9 1.4 0 .9.8 1.2 1.9 1.5 1.1.3 2 .6 2 1.6 0 .9-.9 1.5-2 1.5-.9 0-1.7-.3-2.1-1"/><line x1="10.1" y1="8.2" x2="10.1" y2="15.8"/></g>',
    'cloths & personal products': '<circle cx="5.1" cy="18.5" r="1.9"/><circle cx="10.5" cy="18.5" r="1.9"/><path d="M6.3 16.9L9.4 4.2c.6 1.5.7 3.8.2 7.2L8.7 16.9"/><path d="M9.3 16.9L6.2 4.2c-.6 1.5-.7 3.8-.2 7.2l.9 5.5"/><circle cx="7.8" cy="12.8" r=".55" fill="currentColor"/><path d="M14.4 4.2h4.4a1.6 1.6 0 0 1 1.6 1.6v12.8a1.6 1.6 0 0 1-1.6 1.6h-4.4"/><line x1="17.8" y1="4.2" x2="17.8" y2="20.2"/><line x1="14.4" y1="6.8" x2="17.8" y2="6.8"/><line x1="14.4" y1="9.4" x2="17.8" y2="9.4"/><line x1="14.4" y1="12" x2="17.8" y2="12"/><line x1="14.4" y1="14.6" x2="17.8" y2="14.6"/><line x1="14.4" y1="17.2" x2="17.8" y2="17.2"/>',
    'personal care': '<circle cx="5.1" cy="18.5" r="1.9"/><circle cx="10.5" cy="18.5" r="1.9"/><path d="M6.3 16.9L9.4 4.2c.6 1.5.7 3.8.2 7.2L8.7 16.9"/><path d="M9.3 16.9L6.2 4.2c-.6 1.5-.7 3.8-.2 7.2l.9 5.5"/><circle cx="7.8" cy="12.8" r=".55" fill="currentColor"/><path d="M14.4 4.2h4.4a1.6 1.6 0 0 1 1.6 1.6v12.8a1.6 1.6 0 0 1-1.6 1.6h-4.4"/><line x1="17.8" y1="4.2" x2="17.8" y2="20.2"/><line x1="14.4" y1="6.8" x2="17.8" y2="6.8"/><line x1="14.4" y1="9.4" x2="17.8" y2="9.4"/><line x1="14.4" y1="12" x2="17.8" y2="12"/><line x1="14.4" y1="14.6" x2="17.8" y2="14.6"/><line x1="14.4" y1="17.2" x2="17.8" y2="17.2"/>',
    'commute': '<circle cx="5.5" cy="16.5" r="3.1"/><circle cx="5.5" cy="16.5" r="1"/><circle cx="18.5" cy="16.5" r="3.1"/><circle cx="18.5" cy="16.5" r="1"/><path d="M18.5 16.5L15 8h-2.4"/><path d="M15.6 9.5h2.2a1.2 1.2 0 0 1 0 2.4h-1.3"/><path d="M2.8 13.5c1.2-1.3 3.2-1.8 5.2-1.3l2.6.6 3.8-2.8c.6-.4 1.3-.3 1.7.2"/><path d="M8.6 16.5h5.8l2-4.6H10l-1.4 4.6z"/><path d="M2.5 16.2h3"/>',
    'bike/transport': '<circle cx="5.5" cy="16.5" r="3.1"/><circle cx="5.5" cy="16.5" r="1"/><circle cx="18.5" cy="16.5" r="3.1"/><circle cx="18.5" cy="16.5" r="1"/><path d="M18.5 16.5L15 8h-2.4"/><path d="M15.6 9.5h2.2a1.2 1.2 0 0 1 0 2.4h-1.3"/><path d="M2.8 13.5c1.2-1.3 3.2-1.8 5.2-1.3l2.6.6 3.8-2.8c.6-.4 1.3-.3 1.7.2"/><path d="M8.6 16.5h5.8l2-4.6H10l-1.4 4.6z"/><path d="M2.5 16.2h3"/>',
    'eating out': '<path d="M5.6 3.5v4.6c0 1.5 1 2.5 2 2.8v9.1a.9.9 0 0 0 1.8 0v-9.1c1-.3 2-1.3 2-2.8V3.5"/><line x1="7.5" y1="3.5" x2="7.5" y2="7.6"/><line x1="9.5" y1="3.5" x2="9.5" y2="7.6"/><path d="M15.2 3.5c2.2.8 3.2 3.2 3.2 7.2 0 1.4-.5 2.3-1.2 2.7v6.6a1 1 0 0 1-2 0V3.5z"/>',
    'education': '<path d="M12 6.8C9.8 5.2 6.8 4.8 4.2 5.4v12.2c2.6-.6 5.6-.2 7.8 1.4 2.2-1.6 5.2-2 7.8-1.4V5.4c-2.6-.6-5.6-.2-7.8 1.4z"/><line x1="12" y1="6.8" x2="12" y2="19"/><path d="M2.5 7v12.2c3-.6 6.5-.2 9.5 1.3 3-1.5 6.5-1.9 9.5-1.3V7"/>',
    'essential product': '<path d="M3 10.6L12 3.2l9 7.4"/><path d="M5.5 8.8V20h13V8.8"/><rect x="10" y="13.5" width="4" height="6.5"/>',
    'fruits': '<path d="M12.2 6.8c.5-2.2 2.2-3.6 4.4-3.8"/><path d="M12.2 6.8c-.8-1.4-2.2-2-3.5-1.6"/><circle cx="8.6" cy="9.2" r="1.75"/><circle cx="12.2" cy="8.6" r="1.75"/><circle cx="15.6" cy="9.6" r="1.75"/><circle cx="7.6" cy="12.6" r="1.75"/><circle cx="11.2" cy="12.2" r="1.75"/><circle cx="14.6" cy="13.1" r="1.75"/><circle cx="9.2" cy="15.8" r="1.75"/><circle cx="12.6" cy="16.2" r="1.75"/><circle cx="10.6" cy="19.2" r="1.75"/>',
    'gifts': '<rect x="3.5" y="8.8" width="17" height="3.2" rx=".7"/><path d="M5 12v7.8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V12"/><line x1="10.8" y1="8.8" x2="10.8" y2="20.8"/><line x1="13.2" y1="8.8" x2="13.2" y2="20.8"/><path d="M12 8.8C9.6 4.4 6.2 4.6 6.8 7.1c.3 1.1 2.2 1.7 5.2 1.7z"/><path d="M12 8.8c2.4-4.4 5.8-4.2 5.2-1.7-.3 1.1-2.2 1.7-5.2 1.7z"/>',
    'groceries': '<rect x="2.5" y="10.8" width="19" height="2.4" rx="1"/><path d="M4 13.2l1.4 6.5a1.5 1.5 0 0 0 1.5 1.2h10.2a1.5 1.5 0 0 0 1.5-1.2L20 13.2"/><line x1="7.5" y1="15.2" x2="7.9" y2="18.8"/><line x1="10.5" y1="15.2" x2="10.6" y2="18.8"/><line x1="13.5" y1="15.2" x2="13.4" y2="18.8"/><line x1="16.5" y1="15.2" x2="16.1" y2="18.8"/><path d="M12.8 10.8V8.4l1.2-2.2V4.4h3v1.8l1.2 2.2v2.4"/><line x1="13.5" y1="4.4" x2="17.5" y2="4.4"/><path d="M4.8 10.8c.2-2.4 2-3.8 4.4-3.8 1.5 0 2.7.6 3.5 1.6"/>',
    'health': '<path d="M19.2 4.8a2.3 2.3 0 0 0-3.2 0L6.8 14a3.2 3.2 0 1 0 3.2 3.2l9.2-9.2a2.3 2.3 0 0 0 0-3.2z"/><circle cx="7.4" cy="16.6" r="1" fill="currentColor"/><line x1="9" y1="15" x2="15.2" y2="8.8"/><line x1="11" y1="10.2" x2="12.2" y2="11.4"/><line x1="13.2" y1="8" x2="14.4" y2="9.2"/>',
    'maid': '<line x1="12" y1="2.5" x2="12" y2="11.5"/><rect x="8.5" y="11.5" width="7" height="2.6" rx="1"/><path d="M8.5 14.1L5.8 20.8h12.4l-2.7-6.7z"/><line x1="9.6" y1="16.4" x2="8.8" y2="20.6"/><line x1="12" y1="16.4" x2="12" y2="20.6"/><line x1="14.4" y1="16.4" x2="15.2" y2="20.6"/>',
    'food': '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><line x1="7.5" y1="20" x2="16.5" y2="20"/><path d="M9 8.2c0-1 .8-1.4.8-2.4s-.8-1.3-.8-2.3"/><path d="M12.5 8.2c0-1 .8-1.4.8-2.4s-.8-1.3-.8-2.3"/><path d="M16 8.2c0-1 .8-1.4.8-2.4s-.8-1.3-.8-2.3"/>',
    'maintenance and repair': '<path d="M3 9.2L7.25 4.8 11.5 9.2V20H3V9.2z"/><path d="M12.5 9.2L16.75 4.8 21 9.2V20h-8.5V9.2z"/><rect x="4.6" y="10.4" width="1.7" height="1.8"/><rect x="8.1" y="10.4" width="1.7" height="1.8"/><rect x="4.6" y="13.6" width="1.7" height="1.8"/><rect x="8.1" y="13.6" width="1.7" height="1.8"/><rect x="4.6" y="16.8" width="1.7" height="1.8"/><rect x="8.1" y="16.8" width="1.7" height="1.8"/><rect x="14.1" y="10.4" width="1.7" height="1.8"/><rect x="17.6" y="10.4" width="1.7" height="1.8"/><rect x="14.1" y="13.6" width="1.7" height="1.8"/><rect x="17.6" y="13.6" width="1.7" height="1.8"/><rect x="14.1" y="16.8" width="1.7" height="1.8"/><rect x="17.6" y="16.8" width="1.7" height="1.8"/>',
    'home/rent': '<path d="M3 9.2L7.25 4.8 11.5 9.2V20H3V9.2z"/><path d="M12.5 9.2L16.75 4.8 21 9.2V20h-8.5V9.2z"/><rect x="4.6" y="10.4" width="1.7" height="1.8"/><rect x="8.1" y="10.4" width="1.7" height="1.8"/><rect x="4.6" y="13.6" width="1.7" height="1.8"/><rect x="8.1" y="13.6" width="1.7" height="1.8"/><rect x="4.6" y="16.8" width="1.7" height="1.8"/><rect x="8.1" y="16.8" width="1.7" height="1.8"/><rect x="14.1" y="10.4" width="1.7" height="1.8"/><rect x="17.6" y="10.4" width="1.7" height="1.8"/><rect x="14.1" y="13.6" width="1.7" height="1.8"/><rect x="17.6" y="13.6" width="1.7" height="1.8"/><rect x="14.1" y="16.8" width="1.7" height="1.8"/><rect x="17.6" y="16.8" width="1.7" height="1.8"/>',
    'meat and fish': '<path d="M21 12c-2.6-3.8-6.6-5.2-10.2-4.2-2 .5-3.6 1.8-4.7 3.1L3 8.6c.8 1.8.8 5 0 6.8l3.1-2.3c1.1 1.3 2.7 2.6 4.7 3.1 3.6 1 7.6-.4 10.2-4.2z"/><path d="M10.2 7.8c.8-1.4 2.2-2 3.6-1.6-.6 1-.8 1.6-.8 1.6"/><path d="M11 16.2c.6 1.2 1.6 1.8 2.8 1.6"/><path d="M15.4 9.2c-.8 1.8-.8 3.8 0 5.6"/><circle cx="17.6" cy="11.2" r=".7" fill="currentColor"/>',
    'meat & fish': '<path d="M21 12c-2.6-3.8-6.6-5.2-10.2-4.2-2 .5-3.6 1.8-4.7 3.1L3 8.6c.8 1.8.8 5 0 6.8l3.1-2.3c1.1 1.3 2.7 2.6 4.7 3.1 3.6 1 7.6-.4 10.2-4.2z"/><path d="M10.2 7.8c.8-1.4 2.2-2 3.6-1.6-.6 1-.8 1.6-.8 1.6"/><path d="M11 16.2c.6 1.2 1.6 1.8 2.8 1.6"/><path d="M15.4 9.2c-.8 1.8-.8 3.8 0 5.6"/><circle cx="17.6" cy="11.2" r=".7" fill="currentColor"/>',
    'milk and dairy': '<path d="M9 3h6v2.6l2.5 3.6V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V9.2L9 5.6V3z"/><line x1="8.4" y1="3" x2="15.6" y2="3"/><line x1="6.5" y1="12.2" x2="17.5" y2="12.2"/><path d="M9.8 16.2h4.4"/>',
    'milk & dairy': '<path d="M9 3h6v2.6l2.5 3.6V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V9.2L9 5.6V3z"/><line x1="8.4" y1="3" x2="15.6" y2="3"/><line x1="6.5" y1="12.2" x2="17.5" y2="12.2"/><path d="M9.8 16.2h4.4"/>',
    'kids': '<circle cx="12" cy="13.2" r="6.6"/><path d="M5.4 12a1.6 1.6 0 0 0 0 3M18.6 12a1.6 1.6 0 0 1 0 3"/><path d="M11.6 6.6c-.4-1.8 1.2-3 2.4-2 .8.7.2 2-1 2"/><circle cx="9.6" cy="12.6" r=".65" fill="currentColor"/><circle cx="14.4" cy="12.6" r=".65" fill="currentColor"/><path d="M9.6 15.6a3.1 3.1 0 0 0 4.8 0"/>',
    'pets': '<circle cx="7" cy="9.2" r="1.9"/><circle cx="10.8" cy="6.2" r="1.9"/><circle cx="14.9" cy="6.5" r="1.9"/><circle cx="18" cy="9.8" r="1.8"/><path d="M12.2 11.2c-2.6 0-5.4 2.7-5.4 5.5 0 2.1 1.6 3.5 3.3 3.1.9-.2 1.5-.6 2.1-.6s1.2.4 2.1.6c1.7.4 3.3-1 3.3-3.1 0-2.8-2.8-5.5-5.4-5.5z"/>',
    'renovation': '<path d="M14.6 3.5l5.9 5.9-6.6 6.6a1.5 1.5 0 0 1-2.1 0l-3.8-3.8a1.5 1.5 0 0 1 0-2.1l6.6-6.6z"/><path d="M10.2 12.2l-5.6 5.6a1.6 1.6 0 0 0 2.2 2.2l5.6-5.6"/><line x1="12.5" y1="6.8" x2="17.2" y2="11.5"/>',
    'sadaqah': '<path d="M9.5 6.8l-1-3h7l-1 3"/><path d="M8.5 7.2h7c2.8 2.4 4.2 5.4 4.2 8.2a5.2 5.2 0 0 1-5.2 5.1h-5a5.2 5.2 0 0 1-5.2-5.1c0-2.8 1.4-5.8 4.2-8.2z"/><path d="M12 10.5v7M13.8 12.2c-.3-.7-1-1-1.8-1s-1.8.5-1.8 1.4c0 1 .9 1.2 1.8 1.4.9.2 1.9.5 1.9 1.5s-.9 1.4-1.9 1.4c-.9 0-1.6-.3-1.9-1"/>',
    'deposits': '<path d="M9.5 6.8l-1-3h7l-1 3"/><path d="M8.5 7.2h7c2.8 2.4 4.2 5.4 4.2 8.2a5.2 5.2 0 0 1-5.2 5.1h-5a5.2 5.2 0 0 1-5.2-5.1c0-2.8 1.4-5.8 4.2-8.2z"/><path d="M12 10.5v7M13.8 12.2c-.3-.7-1-1-1.8-1s-1.8.5-1.8 1.4c0 1 .9 1.2 1.8 1.4.9.2 1.9.5 1.9 1.5s-.9 1.4-1.9 1.4c-.9 0-1.6-.3-1.9-1"/>',
    'shopping': '<path d="M5.6 8.8h12.8l1.2 10.2a1.4 1.4 0 0 1-1.4 1.5H5.8a1.4 1.4 0 0 1-1.4-1.5l1.2-10.2z"/><path d="M8.8 8.8V6.6a3.2 3.2 0 0 1 6.4 0v2.2"/>',
    'utensils': '<path d="M4.5 10.5h15v6.8a3.2 3.2 0 0 1-3.2 3.2H7.7a3.2 3.2 0 0 1-3.2-3.2v-6.8z"/><line x1="3" y1="10.5" x2="21" y2="10.5"/><path d="M8.5 10.5V8.6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.9"/><circle cx="12" cy="5.2" r="1.1"/><line x1="2.5" y1="13" x2="4.5" y2="13"/><line x1="19.5" y1="13" x2="21.5" y2="13"/>',
    'vegetables': '<path d="M8.8 7.8Q12 2.8 15.2 7.8Q20.9 9.3 17.1 13.9Q17.5 19.8 12 17.6Q6.5 19.8 6.9 13.9Q3.1 9.3 8.8 7.8Z"/><path d="M12 10v4.4M10.1 11.1l3.8 2.2M13.9 11.1l-3.8 2.2"/>',
    'gowdown rent': '<path d="M4 10v10h16V10"/><path d="M3 10l1.8-5.5h14.4L21 10a2.5 2.5 0 0 1-4.5 1.2A2.5 2.5 0 0 1 12 11.2a2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 10z"/><rect x="9.5" y="14.5" width="5" height="5.5"/>',
    'qurbani & religious': '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><polygon points="16.8 5.2 17.5 7 19.4 7.1 17.9 8.3 18.4 10.1 16.8 9.1 15.2 10.1 15.7 8.3 14.2 7.1 16.1 7"/>',
    'godown & property': '<path d="M3 9.5L12 4l9 5.5V20H3V9.5z"/><rect x="7" y="12.5" width="10" height="7.5"/><line x1="7" y1="15" x2="17" y2="15"/><line x1="7" y1="17.5" x2="17" y2="17.5"/><line x1="9.5" y1="9.5" x2="14.5" y2="9.5"/>',
    'zainab': '<path d="M12 20.4l-1.45-1.32C5.4 14.36 2 11.28 2 7.5A4.5 4.5 0 0 1 6.5 3c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0 1 15.5 3 4.5 4.5 0 0 1 20 7.5c0 3.78-3.4 6.86-8.55 11.54L12 20.4z"/>',
    'electronics & gadgets': '<rect x="6.2" y="2.8" width="11.6" height="18.4" rx="2.2"/><line x1="10" y1="5.6" x2="14" y2="5.6"/><circle cx="12" cy="18.3" r=".9" fill="currentColor"/><rect x="8.8" y="8.2" width="6.4" height="7.4" rx=".8"/>',
    'net income': '<path d="M3 17.5h5.5l4.2 1.8h5.2c1.2 0 2.1-.9 2.1-2s-.9-1.8-2.1-1.8H13l-2.5-1.4H6.5"/><circle cx="14.5" cy="7.5" r="2.6"/><circle cx="10.2" cy="10.4" r="2"/>',
    'others': '<circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/>'
  };

  // Clear Hinglish Help Guide for every ? button in Settings
  const HELP_GUIDES = {
    'group-version': {
      title: 'App Version & Update',
      body: 'Yahan aapka current version dikhta hai (jaise v7) aur naya update safe tareeke se reload karne ka button milta hai. Isse aapka koi bhi kharcha data delete nahi hota.'
    },
    'app-version': {
      title: 'My Kharcha Version',
      body: 'Har naye upgrade par whole number version badhta hai (v6, v7, v8...). Aapka poora data phone ke IndexedDB database mein safely save rehta hai.'
    },
    'check-update': {
      title: 'Check / Reload Latest Update',
      body: 'Jab GitHub par naya update aata hai, is button ko dabane se sirf "kharcha" ka purana cache clear hota hai aur latest version load ho jata hai.\n\nAapke Khata/Ledger apps ya IndexedDB data ko bilkul touch nahi karta.'
    },
    'group-balance': {
      title: 'Balance Options',
      body: 'Ye options tay karte hain ki Home screen ke Balance aur Donut chart mein kaun-kaun se entries aur limits ginti hon.'
    },
    'carry-over': {
      title: 'Carry Over',
      body: 'ON rakhne par pichhle mahine ka bacha hua (ya minus) balance is mahine ke Balance mein judta hai.\n\nOFF rakhne par sirf current mahine ka Income minus Expense dikhega.'
    },
    'budget-mode': {
      title: 'Budget Mode',
      body: 'ON karne par Month view mein Monthly Budget bar, Daily Safe-to-Spend guide, aur Category-wise limits dikhte hain.\n\nDefault mein pichhle completed months ka average apne aap use hota hai — aap kabhi bhi custom ₹ limit set kar sakte hain.'
    },
    'cat-budgets': {
      title: 'Category Monthly Budgets',
      body: 'Har expense category ke liye pichhle completed months ka auto-average monthly limit lagta hai.\n\nKisi category par apni custom ₹ cap lagani ho to number daalein; blank ya 0 chhodne par Auto Avg wapas lag jayega.'
    },
    'future-records': {
      title: 'Future Recurring Records',
      body: 'Agar koi entry aaj ke baad ki date par daali gayi hai:\n• OFF (default): Aaj ke Balance mein nahi judegi (Monefy Pro jaisa).\n• ON: Future-dated entries bhi Balance mein include ho jayengi.'
    },
    'group-general': {
      title: 'General Settings',
      body: 'Theme, currency format, aur app ki Edit/Delete security PIN yahan se manage hoti hai.'
    },
    'dark-theme': {
      title: 'Dark Theme',
      body: 'Default ON rehta hai (charcoal dark look). Ise OFF karne par Light Theme lag jata hai.'
    },
    'currency': {
      title: 'Currency (INR ₹)',
      body: 'Poori app Indian Rupee (₹) aur Indian comma format (jaise ₹14,57,500) mein amounts dikhati hai.'
    },
    'passcode': {
      title: '4-Digit Edit Passcode',
      body: 'Default PIN 7860 hai (yahan se badal sakte hain). Ye PIN in kaamon ke liye zaroori hai:\n• Entry Edit ya Delete karna\n• Sheet URL / Secret dekhna ya copy karna\n• CSV / JSON / Sheet Restore karna\n• Recycle Bin se Forever Delete karna\n\n5 galat koshishon par 1 minute ka lock lagta hai.'
    },
    'group-data': {
      title: 'Data & Backup',
      body: 'Apna poora history import, export, aur deleted entries ko 30 din ke andar wapas restore karne ke options yahan milte hain.'
    },
    'import-csv': {
      title: 'Import Monefy Pro CSV',
      body: 'Monefy Pro ki exported CSV (; ya , wali) se poori history 1-tap mein import hoti hai. Missing categories apne aap ban jati hain aur replace karne se pehle poora preview (Income/Expense/Skipped rows) dikhta hai.'
    },
    'recycle-bin': {
      title: '30-Day Recycle Bin',
      body: 'Delete ki gayi har entry seedha khatam hone ke bajay 30 din ke liye Recycle Bin mein jati hai. Yahan se aap use wapas Restore kar sakte hain ya PIN daal kar hamesha ke liye delete kar sakte hain.'
    },
    'export-csv': {
      title: 'Export to CSV',
      body: 'Aapki saari active entries ko Excel / Google Sheets khulne layak CSV file mein download kar deta hai.'
    },
    'export-json': {
      title: 'Export JSON Backup',
      body: 'Aapke saare transactions, categories, aur settings ka offline backup download karta hai.\n\nSecurity ke liye PIN, Sync Secret, aur Sheet URL is file se hata diye jate hain.'
    },
    'import-json': {
      title: 'Import / Restore JSON',
      body: 'Pehle se download kiye gaye My Kharcha JSON backup se data wapas restore karta hai. Aapke local PIN aur sync keys safe rehte hain.'
    },
    'group-sync': {
      title: 'Google Sheets Sync & 2nd Mirror',
      body: 'Aapka data automatically aapke personal Google Sheet aur 2nd Mirror Sheet (backup of backup) mein save hota hai.\n\n• URL & Script: Ready-made Apps Script copy karein.\n• Auto-sync: Har entry par background sync.\n• Health Check: Phone aur Google Sheet ke counts/totals compare karein.\n• Anti-overwrite guard: Doosre phone ya >50% drop se data bachata hai.'
    }
  };

  const EXTRA_COLORS = [
    '#38BDF8', '#F472B6', '#FACC15', '#34D399', '#A78BFA',
    '#FB923C', '#2DD4BF', '#818CF8', '#E879F9', '#4ADE80',
    '#F87171', '#60A5FA', '#FBBF24', '#C084FC', '#22D3EE'
  ];

  // 16 Default Expense Categories
  const DEFAULT_EXPENSE_CATEGORIES = [
    { id: 'food', name: 'Food', type: 'expense', color: '#F59E0B', svg: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><line x1="7.5" y1="20" x2="16.5" y2="20"/><path d="M9 8.2c0-1 .8-1.4.8-2.4s-.8-1.3-.8-2.3"/><path d="M12.5 8.2c0-1 .8-1.4.8-2.4s-.8-1.3-.8-2.3"/><path d="M16 8.2c0-1 .8-1.4.8-2.4s-.8-1.3-.8-2.3"/>' },
    { id: 'eating-out', name: 'Eating out', type: 'expense', color: '#9BD6B0', svg: '<path d="M6 3v7a2 2 0 0 0 2 2v9"/><path d="M4 3v5a2 2 0 0 0 4 0V3"/><path d="M16 3v18"/><path d="M16 3c2.5 1 3 4 3 7h-3"/>' },
    { id: 'bills', name: 'Bills', type: 'expense', color: '#EAB308', svg: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>' },
    { id: 'shopping', name: 'Shopping', type: 'expense', color: '#D2BC95', svg: '<path d="M6 8h12l1 13H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>' },
    { id: 'personal-care', name: 'Personal Care', type: 'expense', color: '#9B7EDE', svg: '<circle cx="7" cy="6" r="2.2"/><circle cx="7" cy="18" r="2.2"/><path d="M8.8 7.5L19 17"/><path d="M8.8 16.5L19 7"/>' },
    { id: 'bike-transport', name: 'Bike/Transport', type: 'expense', color: '#FF6B1A', svg: '<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M5.5 17L9 11h5l2 3h2.5"/><path d="M14 11l-1-4h3"/>' },
    { id: 'others', name: 'Others', type: 'expense', color: '#FB7185', svg: '<circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/>' },
    { id: 'kids', name: 'Kids', type: 'expense', color: '#F48FB1', svg: '<circle cx="12" cy="13" r="7"/><circle cx="9.5" cy="12.5" r=".7" fill="currentColor"/><circle cx="14.5" cy="12.5" r=".7" fill="currentColor"/><path d="M9.5 15.8a3.5 3.5 0 0 0 5 0"/><path d="M12 6c0-2 2-2.5 2.5-1"/>' },
    { id: 'pets', name: 'Pets', type: 'expense', color: '#64DF9D', svg: '<circle cx="7" cy="9.2" r="1.9"/><circle cx="10.8" cy="6.2" r="1.9"/><circle cx="14.9" cy="6.5" r="1.9"/><circle cx="18" cy="9.8" r="1.8"/><path d="M12.2 11.2c-2.6 0-5.4 2.7-5.4 5.5 0 2.1 1.6 3.5 3.3 3.1.9-.2 1.5-.6 2.1-.6s1.2.4 2.1.6c1.7.4 3.3-1 3.3-3.1 0-2.8-2.8-5.5-5.4-5.5z"/>' },
    { id: 'gifts', name: 'Gifts', type: 'expense', color: '#C8B6BC', svg: '<rect x="3" y="8" width="18" height="4" rx="1"/><rect x="5" y="12" width="14" height="9" rx="1"/><path d="M12 8v13"/><path d="M12 8C10 4 6 4.5 6 7c0 1 2 1 6 1z"/><path d="M12 8c2-4 6-3.5 6-1 0 1-2 1-6 1z"/>' },
    { id: 'home-rent', name: 'Home/Rent', type: 'expense', color: '#5D7CE8', svg: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><rect x="10" y="14" width="4" height="6"/>' },
    { id: 'groceries', name: 'Groceries', type: 'expense', color: '#A5B4FC', svg: '<path d="M4 10h16l-1.5 10h-13L4 10z"/><path d="M8 10l4-6 4 6"/><path d="M9 14v3M12 14v3M15 14v3"/>' },
    { id: 'milk-dairy', name: 'Milk & dairy', type: 'expense', color: '#F06CA5', svg: '<path d="M9 3h6v2.6l2.5 3.6V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V9.2L9 5.6V3z"/><line x1="8.4" y1="3" x2="15.6" y2="3"/><line x1="6.5" y1="12.2" x2="17.5" y2="12.2"/><path d="M9.8 16.2h4.4"/>' },
    { id: 'fruits', name: 'Fruits', type: 'expense', color: '#B557D5', svg: '<circle cx="9.5" cy="11" r="2.2"/><circle cx="14.5" cy="11" r="2.2"/><circle cx="12" cy="15.2" r="2.2"/><circle cx="12" cy="7.5" r="1.8"/><path d="M12 5.7c.5-2 2-2.7 3.5-2.7"/>' },
    { id: 'vegetables', name: 'Vegetables', type: 'expense', color: '#78C657', svg: '<path d="M14 5c2.5 0 5 2.5 5 5 0 4-6 10-9 10s-4-2-4-4c0-3 5.5-11 8-11z"/><path d="M14 5c0-2 1-3 2.5-3"/><path d="M10 12l2 2M12.5 9.5l2 2"/>' },
    { id: 'meat-fish', name: 'Meat & Fish', type: 'expense', color: '#2ED3B7', svg: '<path d="M3 12c2.5-4.5 7-6 11-5 2 .5 3.5 1.8 4.5 3l2.5-2v8l-2.5-2c-1 1.2-2.5 2.5-4.5 3-4 1-8.5-.5-11-5z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>' },
    { id: 'qurbani-and-religious', name: 'Qurbani & Religious', type: 'expense', color: '#18A979', svg: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><polygon points="16.8 5.2 17.5 7 19.4 7.1 17.9 8.3 18.4 10.1 16.8 9.1 15.2 10.1 15.7 8.3 14.2 7.1 16.1 7"/>' },
    { id: 'godown-and-property', name: 'Godown & Property', type: 'expense', color: '#8FA3B8', svg: '<path d="M3 9.5L12 4l9 5.5V20H3V9.5z"/><rect x="7" y="12.5" width="10" height="7.5"/><line x1="7" y1="15" x2="17" y2="15"/><line x1="7" y1="17.5" x2="17" y2="17.5"/><line x1="9.5" y1="9.5" x2="14.5" y2="9.5"/>' },
    { id: 'zainab', name: 'Zainab', type: 'expense', color: '#FF5C8D', svg: '<path d="M12 20.4l-1.45-1.32C5.4 14.36 2 11.28 2 7.5A4.5 4.5 0 0 1 6.5 3c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0 1 15.5 3 4.5 4.5 0 0 1 20 7.5c0 3.78-3.4 6.86-8.55 11.54L12 20.4z"/>' },
    { id: 'electronics-and-gadgets', name: 'Electronics & Gadgets', type: 'expense', color: '#06B6D4', svg: '<rect x="6.2" y="2.8" width="11.6" height="18.4" rx="2.2"/><line x1="10" y1="5.6" x2="14" y2="5.6"/><circle cx="12" cy="18.3" r=".9" fill="currentColor"/><rect x="8.8" y="8.2" width="6.4" height="7.4" rx=".8"/>' }
  ];

  // Word-boundary auto-category keyword rules (used only when no exact past note match exists)
  const AUTO_CATEGORY_KEYWORDS = [
    { catId: 'qurbani-and-religious', type: 'expense', keywords: ['qurbani', 'bakra', 'zakat', 'sadqa', 'sadaqah', 'fitra', 'eid', 'iftar', 'religious'] },
    { catId: 'godown-and-property', type: 'expense', keywords: ['godown', 'gowdown', 'badwai', 'warehouse', 'property', 'plot', 'registry'] },
    { catId: 'zainab', type: 'expense', keywords: ['zainab ko diye', 'zainab'] },
    { catId: 'electronics-and-gadgets', type: 'expense', keywords: ['graphics card', 'mobile screen', 'power bank', 'earphones', 'earphone', 'headphones', 'headphone', 'charger', 'adapter', 'keyboard', 'mouse', 'laptop', 'ssd', 'usb', 'cable', 'gpu', 'gadget', 'electronics'] }
  ];

  const DEFAULT_INCOME_CATEGORIES = [
    { id: 'salary', name: 'Salary', type: 'income', color: '#69C988', svg: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>' },
    { id: 'freelance', name: 'Freelance', type: 'income', color: '#38BDF8', svg: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>' },
    { id: 'business', name: 'Business', type: 'income', color: '#FBBF24', svg: '<path d="M3 20h18M5 20V8l7-4 7 4v12"/>' },
    { id: 'bonus', name: 'Bonus', type: 'income', color: '#A78BFA', svg: '<polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9 12 2"/>' },
    { id: 'investments', name: 'Investments', type: 'income', color: '#34D399', svg: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>' },
    { id: 'refund', name: 'Refund', type: 'income', color: '#60A5FA', svg: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>' },
    { id: 'other-income', name: 'Other Income', type: 'income', color: '#86EFAC', svg: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' }
  ];

  // v37: Restored clean v34 14-slot Monefy Pro perimeter grid inside viewBox="0 0 400 520"
  // Top: 4 (y=34) | Right: 3 (x=360) | Bottom: 4 (y=472) | Left: 3 (x=40)
  const PERIMETER_SLOTS = [
    // Top row (4, left -> right)
    { x: 44,  y: 34,  side: 'top' },
    { x: 148, y: 34,  side: 'top' },
    { x: 252, y: 34,  side: 'top' },
    { x: 356, y: 34,  side: 'top' },
    // Right side middle (3, top -> bottom)
    { x: 360, y: 148, side: 'right' },
    { x: 360, y: 256, side: 'right' },
    { x: 360, y: 364, side: 'right' },
    // Bottom row (4, right -> left)
    { x: 356, y: 472, side: 'bottom' },
    { x: 252, y: 472, side: 'bottom' },
    { x: 148, y: 472, side: 'bottom' },
    { x: 44,  y: 472, side: 'bottom' },
    // Left side middle (3, bottom -> top)
    { x: 40,  y: 364, side: 'left' },
    { x: 40,  y: 256, side: 'left' },
    { x: 40,  y: 148, side: 'left' }
  ];

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Complete Copyable Google Apps Script v15 (Plain-Text Date Guard + Mirror Sheet + Guards)
  const APPS_SCRIPT_TEMPLATE = `// ===== MY KHARCHA v30 - GOOGLE APPS SCRIPT BACKUP, META & MIRROR =====
// 1. Create a 2nd Google Sheet for your Mirror Backup (Backup of Backup).
// 2. Paste its Sheet ID into MIRROR_SHEET_ID below.
// 3. Set your own SYNC_SECRET password below (must match app Settings).
// 4. Deploy -> Manage deployments -> Edit -> New version -> Deploy (keeps same URL!).

const SYNC_SECRET = 'CHANGE_ME_MY_KHARCHA_SECRET';
const MIRROR_SHEET_ID = ''; // Paste 2nd Google Sheet ID here (optional)
const SCHEMA_VERSION = 30;

const TAB_TX = 'MyKharchaBackup';
const TAB_CATS = 'Categories';
const TAB_META = '_SyncMeta';
const TAB_APP_META = 'MyKharchaMeta';
const TAB_PREV = 'PreviousBackup';
const TAB_SNAP_7D = 'Backup_7d';
const TAB_SNAP_30D = 'Backup_30d';
const PROP_SNAP_7D = 'SNAP_7D_META';
const PROP_SNAP_30D = 'SNAP_30D_META';
const MS_7D = 7 * 24 * 60 * 60 * 1000;
const MS_30D = 30 * 24 * 60 * 60 * 1000;

const TX_HEADERS = ['id','type','category','amount','account','fromAccount','toAccount','date','note','createdAt','deletedAt','recurringRuleId','recurringDate'];

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatIST(d) {
  return Utilities.formatDate(d, 'Asia/Kolkata', 'dd/MM/yyyy HH:mm:ss') + ' IST';
}

function getISTString() {
  return formatIST(new Date());
}

function getTodayKey() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
}

function normalizeDateCell(val) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'Asia/Kolkata', 'yyyy-MM-dd');
  }
  return val == null ? '' : String(val);
}

function ensureTab(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

function readMeta(ss) {
  const sh = ensureTab(ss, TAB_META);
  const vals = sh.getDataRange().getValues();
  const meta = { CloudVersion: 0, LastSyncedIST: '', ActiveCount: 0, LastDeviceId: '', MirrorStatus: 'Not configured' };
  vals.forEach(r => {
    if (r[0]) meta[String(r[0])] = (r[1] instanceof Date) ? Utilities.formatDate(r[1], 'Asia/Kolkata', 'dd/MM/yyyy HH:mm:ss') + ' IST' : r[1];
  });
  meta.CloudVersion = Number(meta.CloudVersion) || 0;
  meta.ActiveCount = Number(meta.ActiveCount) || 0;
  return meta;
}

function writeMeta(ss, obj) {
  const sh = ensureTab(ss, TAB_META);
  sh.clear();
  const rows = Object.keys(obj).map(k => [String(k), obj[k] == null ? '' : String(obj[k])]);
  const range = sh.getRange(1, 1, rows.length, 2);
  range.setNumberFormat('@');
  range.setValues(rows);
}

function readAllTx(ss) {
  const sh = ensureTab(ss, TAB_TX);
  const vals = sh.getDataRange().getValues();
  if (vals.length <= 1) return [];
  const head = vals[0].map(h => String(h));
  return vals.slice(1).filter(r => r[0] !== '' && r[0] != null).map(r => {
    const o = {};
    head.forEach((h, i) => { o[h] = r[i]; });
    return {
      id: String(o.id),
      type: String(o.type),
      category: String(o.category),
      amount: Number(o.amount) || 0,
      account: String(o.account || ''),
      fromAccount: String(o.fromAccount || ''),
      toAccount: String(o.toAccount || ''),
      date: normalizeDateCell(o.date),
      note: String(o.note || ''),
      createdAt: Number(o.createdAt) || 0,
      deletedAt: o.deletedAt ? Number(o.deletedAt) : null,
      recurringRuleId: String(o.recurringRuleId || ''),
      recurringDate: normalizeDateCell(o.recurringDate)
    };
  });
}

function writeTxTab(sh, txList) {
  sh.clear();
  const head = TX_HEADERS;
  const rows = [head].concat(txList.map(t => head.map(k => t[k] == null ? '' : String(t[k]))));
  const range = sh.getRange(1, 1, rows.length, head.length);
  range.setNumberFormat('@');
  range.setValues(rows);
}

function readAppMeta(ss) {
  const sh = ss.getSheetByName(TAB_APP_META);
  if (!sh) return null;
  const vals = sh.getDataRange().getValues();
  if (vals.length <= 1) return null;
  const out = {};
  vals.slice(1).forEach(r => {
    if (!r[0]) return;
    const key = String(r[0]);
    const raw = r[1] == null ? '' : String(r[1]);
    if (key === 'updatedAt' || key === 'schemaVersion') {
      out[key] = Number(raw) || 0;
    } else {
      try { out[key] = JSON.parse(raw); } catch (err) { out[key] = raw; }
    }
  });
  return out;
}

function writeAppMeta(ss, appMeta) {
  if (!appMeta || typeof appMeta !== 'object') return;
  const sh = ensureTab(ss, TAB_APP_META);
  sh.clear();
  const rows = [
    ['key', 'value'],
    ['schemaVersion', String(SCHEMA_VERSION)],
    ['updatedAt', String(Date.now())],
    ['recurringRules', JSON.stringify(Array.isArray(appMeta.recurringRules) ? appMeta.recurringRules : [])],
    ['templates', JSON.stringify(Array.isArray(appMeta.templates) ? appMeta.templates : [])],
    ['budgets', JSON.stringify(appMeta.budgets && typeof appMeta.budgets === 'object' ? appMeta.budgets : {})]
  ];
  const range = sh.getRange(1, 1, rows.length, 2);
  range.setNumberFormat('@');
  range.setValues(rows);
}

function writeCatsTab(sh, cats) {
  sh.clear();
  const head = ['id','name','type','color','svg'];
  const rows = [head].concat((cats || []).map(c => head.map(k => c[k] == null ? '' : String(c[k]))));
  const range = sh.getRange(1, 1, rows.length, head.length);
  range.setNumberFormat('@');
  range.setValues(rows);
}

function readAllCats(ss) {
  const sh = ensureTab(ss, TAB_CATS);
  const vals = sh.getDataRange().getValues();
  if (vals.length <= 1) return [];
  const head = vals[0].map(h => String(h));
  return vals.slice(1).filter(r => r[0] !== '' && r[0] != null).map(r => {
    const o = {};
    head.forEach((h, i) => { o[h] = normalizeDateCell(r[i]); });
    return o;
  });
}

function pruneDailySnapshots(ss) {
  const snaps = ss.getSheets().filter(s => s.getName().indexOf('SnapTx_') === 0)
    .sort((a, b) => a.getName().localeCompare(b.getName()));
  while (snaps.length > 7) {
    ss.deleteSheet(snaps.shift());
  }
}

function mirrorBackup(txList, cats, meta, appMeta) {
  if (!MIRROR_SHEET_ID) return 'Not configured';
  try {
    const ms = SpreadsheetApp.openById(MIRROR_SHEET_ID);
    writeTxTab(ensureTab(ms, TAB_TX), txList);
    writeCatsTab(ensureTab(ms, TAB_CATS), cats);
    if (appMeta) writeAppMeta(ms, appMeta);
    writeMeta(ms, meta);
    return 'OK (' + getISTString() + ')';
  } catch (err) {
    return 'ERROR: ' + err.message;
  }
}

function getSnapshotTargetSpreadsheet(mainSs) {
  if (MIRROR_SHEET_ID) {
    try { return SpreadsheetApp.openById(MIRROR_SHEET_ID); } catch (err) {}
  }
  return mainSs;
}

function getTxStats(txList) {
  const active = (txList || []).filter(t => t && !t.deletedAt);
  return {
    entries: active.length,
    income: active.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0),
    expense: active.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0)
  };
}

function readSnapMeta(propKey) {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty(propKey);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return (obj && typeof obj === 'object') ? obj : null;
  } catch (err) {
    return null;
  }
}

function writeSnapMeta(propKey, obj) {
  try {
    PropertiesService.getScriptProperties().setProperty(propKey, JSON.stringify(obj));
  } catch (err) {}
}

function maybeUpdateRollingSnapshot(targetSs, txList, propKey, tabName, maxAgeMs, nowMs) {
  const stats = getTxStats(txList);
  const prev = readSnapMeta(propKey);
  const tabExists = !!targetSs.getSheetByName(tabName);
  const hasPrev = !!(prev && Number(prev.updatedAtMs) > 0 && tabExists);

  if (stats.entries === 0) {
    if (hasPrev) {
      return Object.assign({}, prev, { exists: true, sheetName: tabName, skippedReason: 'safety_guard_empty' });
    }
    return { exists: false, sheetName: tabName, skippedReason: 'empty_main' };
  }

  if (hasPrev) {
    const ageMs = nowMs - Number(prev.updatedAtMs);
    if (ageMs < maxAgeMs) {
      return Object.assign({}, prev, { exists: true, sheetName: tabName });
    }
    if (Number(prev.entries) > 0 && stats.entries < Number(prev.entries) * 0.8) {
      return Object.assign({}, prev, { exists: true, sheetName: tabName, skippedReason: 'safety_guard_drop' });
    }
  }

  writeTxTab(ensureTab(targetSs, tabName), txList);
  const nowDate = new Date(nowMs);
  const next = {
    exists: true,
    updatedAt: nowDate.toISOString(),
    updatedAtIST: formatIST(nowDate),
    updatedAtMs: nowMs,
    entries: stats.entries,
    expense: stats.expense,
    income: stats.income,
    sheetName: tabName
  };
  writeSnapMeta(propKey, next);
  return next;
}

function buildSnapshotPayload(targetSs, txList, allowCreateOrRotate) {
  const nowMs = Date.now();
  const prev7 = readSnapMeta(PROP_SNAP_7D);
  const prev30 = readSnapMeta(PROP_SNAP_30D);
  const has7 = !!(prev7 && Number(prev7.updatedAtMs) > 0 && targetSs.getSheetByName(TAB_SNAP_7D));
  const has30 = !!(prev30 && Number(prev30.updatedAtMs) > 0 && targetSs.getSheetByName(TAB_SNAP_30D));

  let snap7d;
  let snap30d;
  if (allowCreateOrRotate) {
    snap7d = maybeUpdateRollingSnapshot(targetSs, txList, PROP_SNAP_7D, TAB_SNAP_7D, MS_7D, nowMs);
    snap30d = maybeUpdateRollingSnapshot(targetSs, txList, PROP_SNAP_30D, TAB_SNAP_30D, MS_30D, nowMs);
  } else {
    snap7d = has7
      ? Object.assign({}, prev7, { exists: true, sheetName: TAB_SNAP_7D })
      : maybeUpdateRollingSnapshot(targetSs, txList, PROP_SNAP_7D, TAB_SNAP_7D, MS_7D, nowMs);
    snap30d = has30
      ? Object.assign({}, prev30, { exists: true, sheetName: TAB_SNAP_30D })
      : maybeUpdateRollingSnapshot(targetSs, txList, PROP_SNAP_30D, TAB_SNAP_30D, MS_30D, nowMs);
  }
  return {
    snapshotSupport: true,
    snap7d: snap7d,
    snap30d: snap30d,
    snapshots: { d7: snap7d, d30: snap30d }
  };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    if (SYNC_SECRET && SYNC_SECRET !== 'CHANGE_ME_MY_KHARCHA_SECRET' && payload.secret !== SYNC_SECRET) {
      return jsonOut({ status: 'UNAUTHORIZED', message: 'Invalid SYNC_SECRET' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const meta = readMeta(ss);
    const action = payload.action || 'sync';
    const snapTarget = getSnapshotTargetSpreadsheet(ss);

    if (action === 'snapshotNow') {
      const txList = readAllTx(ss);
      const snapInfo = buildSnapshotPayload(snapTarget, txList, true);
      return jsonOut(Object.assign({ status: 'OK', schemaVersion: SCHEMA_VERSION, meta: meta }, snapInfo));
    }

    if (action === 'health' || action === 'restore') {
      const txList = readAllTx(ss);
      const cats = readAllCats(ss);
      const appMeta = readAppMeta(ss);
      const stats = getTxStats(txList);
      const snapInfo = action === 'health'
        ? buildSnapshotPayload(snapTarget, txList, false)
        : { snapshotSupport: true };
      return jsonOut(Object.assign({
        status: 'OK',
        schemaVersion: SCHEMA_VERSION,
        meta: meta,
        appMeta: action === 'restore' ? appMeta : undefined,
        transactions: action === 'restore' ? txList : undefined,
        categories: action === 'restore' ? cats : undefined,
        activeCount: stats.entries,
        totalIncome: stats.income,
        totalExpense: stats.expense
      }, snapInfo));
    }

    // ---- SYNC ACTION ----
    const incoming = Array.isArray(payload.transactions) ? payload.transactions : [];
    const incomingCats = Array.isArray(payload.categories) ? payload.categories : [];
    const activeIncoming = incoming.filter(t => !t.deletedAt).length;
    const baseVersion = Number(payload.baseVersion) || 0;
    const deviceId = String(payload.deviceId || 'unknown');
    const force = !!payload.forceOverwrite;

    if (!force && meta.CloudVersion > baseVersion && meta.LastDeviceId && meta.LastDeviceId !== deviceId) {
      return jsonOut({ status: 'CLOUD_NEWER', meta: meta, message: 'Another device synced a newer version.' });
    }

    if (!force && meta.ActiveCount > 0 && (activeIncoming === 0 || (meta.ActiveCount >= 2 && activeIncoming < meta.ActiveCount * 0.5))) {
      return jsonOut({ status: 'OVERWRITE_BLOCKED', meta: meta, message: 'Blocked empty or >50% entry drop.' });
    }

    // Snapshot previous backup (undo) as plain text
    const txSheet = ensureTab(ss, TAB_TX);
    const prevSheet = ensureTab(ss, TAB_PREV);
    const currentVals = txSheet.getDataRange().getValues();
    if (currentVals.length > 1) {
      const normalizedPrev = currentVals.map(row => row.map(cell => normalizeDateCell(cell)));
      prevSheet.clear();
      const prevRange = prevSheet.getRange(1, 1, normalizedPrev.length, normalizedPrev[0].length);
      prevRange.setNumberFormat('@');
      prevRange.setValues(normalizedPrev);
    }

    // Save main + categories + appMeta + 7-day rolling snapshot (all plain text)
    const incomingAppMeta = payload.appMeta && typeof payload.appMeta === 'object' ? payload.appMeta : null;
    writeTxTab(txSheet, incoming);
    writeCatsTab(ensureTab(ss, TAB_CATS), incomingCats);
    if (incomingAppMeta) writeAppMeta(ss, incomingAppMeta);
    writeTxTab(ensureTab(ss, 'SnapTx_' + getTodayKey()), incoming);
    pruneDailySnapshots(ss);

    const nextVer = meta.CloudVersion + 1;
    const nextMeta = {
      CloudVersion: nextVer,
      SchemaVersion: SCHEMA_VERSION,
      LastSyncedIST: getISTString(),
      ActiveCount: activeIncoming,
      LastDeviceId: deviceId,
      MirrorStatus: 'Pending'
    };
    nextMeta.MirrorStatus = mirrorBackup(incoming, incomingCats, nextMeta, incomingAppMeta);
    writeMeta(ss, nextMeta);

    // Day-1 & rolling 7d / 30d snapshots (with anti-wipe >20% drop guard)
    const snapInfo = buildSnapshotPayload(snapTarget, incoming, true);

    return jsonOut(Object.assign({ status: 'OK', schemaVersion: SCHEMA_VERSION, meta: nextMeta }, snapInfo));
  } catch (err) {
    return jsonOut({ status: 'ERROR', message: err.message });
  } finally {
    lock.releaseLock();
  }
}

function runWeeklyBackup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const txList = readAllTx(ss);
  writeTxTab(ensureTab(ss, 'Weekly_' + getTodayKey()), txList);
}

function runMonthlyBackup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const txList = readAllTx(ss);
  const ym = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM');
  writeTxTab(ensureTab(ss, 'Monthly_' + ym), txList);
}`;

  // -------------------- Device ID --------------------
  function getDeviceId() {
    let id = localStorage.getItem('mkh_device_id');
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now().toString(36).slice(-4);
      localStorage.setItem('mkh_device_id', id);
    }
    return id;
  }

  // -------------------- Default State --------------------
  const state = {
    db: null,
    transactions: [], // includes soft-deleted (deletedAt != null)
    categories: [],   // merged default + auto-created custom categories
    settings: {
      carryOver: true,
      budgetMode: false,
      budgetAmount: 25000,
      autoMonthlyBudget: true,
      categoryBudgets: {},
      templates: [],
      recurringRules: [],
      futureRecords: false, // default OFF matching Monefy Pro
      darkTheme: true,
      passcode: DEFAULT_PIN,
      sheetsUrl: '',
      syncSecret: '',
      autoSync: false,
      cloudVersion: 0,
      sheetSchemaVersion: 0,
      lastSync: '',
      mirrorStatus: 'Unknown',
      pendingSync: false,
      pendingSyncReason: '',
      syncPendingSince: 0,
      pendingSyncCritical: false
    },
    deviceId: getDeviceId(),
    account: 'all',
    periodType: 'month',
    anchorDate: new Date(),
    customStart: '',
    customEnd: '',
    view: 'chart',
    listMode: ['date', 'category', 'amount'].includes(localStorage.getItem('mkh_list_mode'))
      ? localStorage.getItem('mkh_list_mode')
      : 'date',
    sortDesc: true,
    searchQuery: '',
    categoryFilter: null,
    activeDateFilter: null,
    showCalendar: false,
    othersCatIds: [],
    collapsedDates: new Set(),
    expandedCats: new Set(),
    editingTxId: null,
    // Full-screen Entry Calculator state (v14)
    entryType: 'expense',
    entryAccount: 'upi_bank',
    entryDate: '',
    entryCategory: null,
    entryCategoryAuto: false,
    entryCategoryManual: false,
    entryAutoCatHint: null,
    entryExpr: '0',
    // Sync queue (single-flight)
    syncInFlight: false,
    syncQueued: false,
    // CSV preview staging
    pendingCsvImport: null,
    // Passcode modal
    passcodeCallback: null,
    passcodeMode: 'verify',
    passcodeTemp: '',
    passcodeInput: '',
    lockTimer: null,
    // In-app confirm modal
    confirmCallback: null,
    // History stack tracker so manual close cleans up its history entry
    uiStack: [],
    ignorePopCount: 0,
    afterPopCallbacks: [],
    // Interactive center category preview & v32 snapshot flip / tooltip state
    selectedCategory: null,
    lastLongPressAt: 0,
    donutCenterFlipped: false,
    donutTooltipTimer: null,
    donutCrossfadeNext: false,
    // 60fps rolling counter state (v32)
    rafCounters: {},
    lastCounterValues: {},
    // Date-wise long-press drag & drop state (v25)
    draggingTx: null,
    lastDragAt: 0,
    // Trends & MoM insights state (v30 5-tab, fixed 12M, Yearly default)
    trendsRange: 12,
    trendsChartMode: 'yearly',
    trendsSelectedIdx: null,
    trendsMomShowAll: false,
    trendsCatsShowAll: false,
    trendsExpandedCatId: null,
    // Recurring entry editor & draft state (v30)
    entryRecurringRuleId: null,
    entryRecurringConfig: null,
    recDraft: null,
    recEditingFromManager: false
  };

  // -------------------- Helpers --------------------
  const $ = (id) => document.getElementById(id);

  function formatINR(num) {
    const val = Math.round(Number(num) || 0);
    const abs = Math.abs(val);
    const formatted = new Intl.NumberFormat('en-IN').format(abs);
    return (val < 0 ? '-' : '') + '₹' + formatted;
  }

  function hapticTap(ms = 10) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
    } catch (_) {}
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  }

  function animateCounter(el, key, targetVal, formatter, duration = 650) {
    if (!el) return;
    const safeTarget = Number.isFinite(Number(targetVal)) ? Math.round(Number(targetVal)) : 0;
    if (!state.rafCounters) state.rafCounters = {};
    if (!state.lastCounterValues) state.lastCounterValues = {};
    if (state.rafCounters[key]) {
      cancelAnimationFrame(state.rafCounters[key]);
      state.rafCounters[key] = null;
    }
    const prevVal = state.lastCounterValues[key];
    state.lastCounterValues[key] = safeTarget;
    if (prevVal === undefined || prevVal === safeTarget || prefersReducedMotion() || duration <= 0) {
      el.textContent = formatter(safeTarget);
      return;
    }
    const startVal = prevVal;
    const delta = safeTarget - startVal;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      // Silky speedometer ease-out quart curve
      const eased = 1 - Math.pow(1 - p, 4);
      if (p >= 1) {
        el.textContent = formatter(safeTarget);
        state.rafCounters[key] = null;
      } else {
        el.textContent = formatter(startVal + delta * eased);
        state.rafCounters[key] = requestAnimationFrame(tick);
      }
    };
    state.rafCounters[key] = requestAnimationFrame(tick);
  }

  function hideDonutTooltip() {
    if (state.donutTooltipTimer) {
      clearTimeout(state.donutTooltipTimer);
      state.donutTooltipTimer = null;
    }
    const tip = $('donut-tooltip');
    if (tip) tip.classList.add('hidden');
  }

  function showDonutTooltip(text) {
    const tip = $('donut-tooltip');
    if (!tip) return;
    if (state.donutTooltipTimer) {
      clearTimeout(state.donutTooltipTimer);
      state.donutTooltipTimer = null;
    }
    tip.textContent = text;
    tip.classList.remove('hidden');
    state.donutTooltipTimer = setTimeout(() => {
      tip.classList.add('hidden');
      state.donutTooltipTimer = null;
    }, 2800);
  }

  function getDayOfYearLocal(d) {
    const start = new Date(d.getFullYear(), 0, 1);
    const cur = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((cur.getTime() - start.getTime()) / 86400000) + 1;
  }

  function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  function formatDateISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getTodayISO() {
    return formatDateISO(new Date());
  }

  function getDaysOldFromToday(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate))) return Infinity;
    const now = new Date();
    const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [y, m, d] = String(isoDate).split('-').map(Number);
    const txLocal = new Date(y, m - 1, d);
    if (Number.isNaN(txLocal.getTime())) return Infinity;
    return Math.round((todayLocal.getTime() - txLocal.getTime()) / 86400000);
  }

  function parseISODate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatReadableDate(isoStr, includeYear = false) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return isoStr || '';
    const d = parseISODate(isoStr);
    const base = `${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
    return includeYear ? `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}` : base;
  }

  function slugifyCategory(name) {
    return String(name || 'others')
      .trim()
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'others';
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId() {
    return 'tx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  // -------------------- Toast (with optional UNDO button) --------------------
  let toastTimer = null;
  function showToast(msg, actionLabel = null, actionCallback = null) {
    const el = $('toast');
    const txt = $('toast-text');
    const act = $('toast-action');
    txt.textContent = msg;

    if (actionLabel && actionCallback) {
      act.textContent = actionLabel;
      act.classList.remove('hidden');
      act.onclick = () => {
        el.classList.add('hidden');
        actionCallback();
      };
    } else {
      act.classList.add('hidden');
      act.onclick = null;
    }

    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), actionLabel ? 5000 : 2600);
  }

  // -------------------- In-App Confirm Modal (ZERO native confirm/alert) --------------------
  function showConfirmModal(title, message, okLabel, onOk) {
    $('confirm-modal-title').textContent = title;
    $('confirm-modal-message').textContent = message;
    $('btn-confirm-ok').textContent = okLabel || 'Confirm';
    state.confirmCallback = onOk;
    $('confirm-modal-backdrop').classList.remove('hidden');
    pushUiState('confirm-modal');
  }

  function closeConfirmModal(onAfterPop = null) {
    $('confirm-modal-backdrop').classList.add('hidden');
    state.confirmCallback = null;
    popUiState('confirm-modal', onAfterPop);
  }

  // -------------------- Category Lookups & Canonical Dedup (v41: 'and' <-> '&', zero data loss) --------------------
  function canonicalCatKey(name) {
    return String(name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+and\s+/g, ' & ')
      .replace(/\s*&\s*/g, ' & ')
      .replace(/\s+/g, ' ');
  }

  function normalizeCatDisplayName(name) {
    return String(name || '')
      .trim()
      .replace(/\s+and\s+/gi, ' & ')
      .replace(/\s*&\s*/g, ' & ')
      .replace(/\s+/g, ' ');
  }

  function pickCanonicalCategory(cats, type, id) {
    const raw = cats.find((c) => c.id === id);
    if (!raw) return null;
    const key = canonicalCatKey(raw.name);
    const sameKey = cats.filter((c) => c.type === type && canonicalCatKey(c.name) === key);
    if (sameKey.length <= 1) return raw;
    // Prefer canonical '&' entry (e.g., 'Meat & Fish' over 'Meat and Fish', default ID over slug duplicate)
    const defIds = new Set(DEFAULT_EXPENSE_CATEGORIES.map((c) => c.id));
    return sameKey.find((c) => defIds.has(c.id))
      || sameKey.find((c) => c.name.includes('&'))
      || sameKey[0];
  }

  function getCanonicalCategoryId(type, id) {
    const canon = pickCanonicalCategory(state.categories, type, id);
    return canon ? canon.id : id;
  }

  function getExpenseCategories() {
    const raw = state.categories.filter((c) => c.type === 'expense');
    const seen = new Map();
    const defIds = new Set(DEFAULT_EXPENSE_CATEGORIES.map((c) => c.id));
    for (const c of raw) {
      const key = canonicalCatKey(c.name);
      const normName = normalizeCatDisplayName(c.name);
      const candidate = normName !== c.name ? { ...c, name: normName } : c;
      if (!seen.has(key)) {
        seen.set(key, candidate);
      } else {
        const prev = seen.get(key);
        const candBetter = (defIds.has(c.id) && !defIds.has(prev.id)) || (c.name.includes('&') && !prev.name.includes('&'));
        if (candBetter) seen.set(key, candidate);
      }
    }
    return Array.from(seen.values());
  }

  function getIncomeCategories() {
    return state.categories.filter((c) => c.type === 'income');
  }

  function getCategory(type, id) {
    if (type === 'transfer') {
      return {
        id: 'transfer',
        name: 'Transfer',
        color: '#60A5FA',
        svg: '<polyline points="17 2 21 6 17 10"/><line x1="3" y1="6" x2="21" y2="6"/><polyline points="7 22 3 18 7 14"/><line x1="21" y1="18" x2="3" y2="18"/>'
      };
    }
    const found = type === 'expense'
      ? pickCanonicalCategory(state.categories, 'expense', id)
      : state.categories.find((c) => c.id === id);
    if (found) {
      const normName = type === 'expense' ? normalizeCatDisplayName(found.name) : found.name;
      // Upgrade icon rendering cleanly via SMART_ICON_MAP without modifying IndexedDB
      const smartSvg = SMART_ICON_MAP[canonicalCatKey(normName)] || SMART_ICON_MAP[normName.trim().toLowerCase()];
      return { ...found, name: normName, svg: smartSvg || found.svg };
    }
    if (type === 'income') return DEFAULT_INCOME_CATEGORIES[DEFAULT_INCOME_CATEGORIES.length - 1];
    return DEFAULT_EXPENSE_CATEGORIES.find((c) => c.id === 'others') || DEFAULT_EXPENSE_CATEGORIES[0];
  }

  function findOrCreateCategoryObject(rawName, type, existingList) {
    const cleanName = type === 'expense'
      ? normalizeCatDisplayName(rawName || 'Others')
      : String(rawName || 'Others').trim();
    const key = canonicalCatKey(cleanName);
    const byName = existingList.find((c) => c.type === type && canonicalCatKey(c.name) === key);
    if (byName) return { cat: byName, created: false };

    const slug = slugifyCategory(cleanName);
    const byId = existingList.find((c) => c.type === type && c.id === slug);
    if (byId) return { cat: byId, created: false };

    const color = EXTRA_COLORS[existingList.length % EXTRA_COLORS.length];
    const svg = SMART_ICON_MAP[lower] || GENERIC_ICONS[existingList.length % GENERIC_ICONS.length];
    const newCat = { id: slug + (existingList.some((c) => c.id === slug) ? '-' + type : ''), name: cleanName, type, color, svg };
    return { cat: newCat, created: true };
  }

  // -------------------- IndexedDB v2 --------------------
  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_TX)) {
          const store = db.createObjectStore(STORE_TX, { keyPath: 'id' });
          store.createIndex('date', 'date', { unique: false });
          store.createIndex('type', 'type', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_CATS)) {
          db.createObjectStore(STORE_CATS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function dbGetAll(storeName) {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  function dbPut(storeName, value) {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(value);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function dbDelete(storeName, key) {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function dbClear(storeName) {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function saveSetting(key, value) {
    state.settings[key] = value;
    await dbPut(STORE_SETTINGS, { key, value });
  }

  async function purgeExpiredRecycleBin() {
    const cutoff = Date.now() - RECYCLE_DAYS * 24 * 60 * 60 * 1000;
    const toRemove = state.transactions.filter((t) => t.deletedAt && t.deletedAt < cutoff);
    for (const item of toRemove) {
      if (item.recurringRuleId && item.recurringDate) {
        await markRecurringDateSkipped(item.recurringRuleId, item.recurringDate);
      }
      await dbDelete(STORE_TX, item.id);
    }
    if (toRemove.length > 0) {
      state.transactions = state.transactions.filter((t) => !(t.deletedAt && t.deletedAt < cutoff));
    }
  }

  async function loadAllData() {
    const rawSettings = await dbGetAll(STORE_SETTINGS);
    const map = {};
    rawSettings.forEach((row) => { map[row.key] = row.value; });

    state.settings = {
      ...state.settings,
      ...map,
      autoMonthlyBudget: map.autoMonthlyBudget === undefined ? true : !!map.autoMonthlyBudget,
      categoryBudgets: (map.categoryBudgets && typeof map.categoryBudgets === 'object' && !Array.isArray(map.categoryBudgets))
        ? map.categoryBudgets
        : {},
      templates: Array.isArray(map.templates) ? map.templates : [],
      recurringRules: Array.isArray(map.recurringRules) ? map.recurringRules : [],
      sheetSchemaVersion: Number(map.sheetSchemaVersion) || 0,
      passcode: (map.passcode && String(map.passcode).length === 4) ? String(map.passcode) : DEFAULT_PIN
    };
    // Normalize legacy/invalid periodType or listMode values safely on upgrade
    if (!['day', 'week', 'month', 'year', 'all', 'interval', 'date'].includes(state.periodType)) {
      state.periodType = 'month';
    }
    if (!['date', 'category', 'amount'].includes(state.listMode)) {
      state.listMode = 'date';
    }
    // v30: Silently lock active account filter to 'all' (preserve stored tx.account untouched!)
    state.account = 'all';

    // Load categories (merge newly introduced default categories safely without overwriting/duplicating existing ones)
    let savedCats = await dbGetAll(STORE_CATS);
    if (savedCats.length === 0) {
      savedCats = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];
      for (const c of savedCats) {
        await dbPut(STORE_CATS, c);
      }
    } else {
      const existingIds = new Set(savedCats.map((c) => c.id));
      const existingKeys = new Set(savedCats.map((c) => `${c.type}::${String(c.name || '').trim().toLowerCase()}`));
      for (const defCat of [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES]) {
        const k = `${defCat.type}::${defCat.name.trim().toLowerCase()}`;
        if (!existingIds.has(defCat.id) && !existingKeys.has(k)) {
          savedCats.push(defCat);
          existingIds.add(defCat.id);
          existingKeys.add(k);
          await dbPut(STORE_CATS, defCat);
        }
      }
    }
    state.categories = savedCats;

    // Load transactions (clean empty start on fresh installs; NEVER modify existing entries)
    state.transactions = await dbGetAll(STORE_TX);
    await purgeExpiredRecycleBin();
    if (!map.seeded) {
      await dbPut(STORE_SETTINGS, { key: 'seeded', value: true });
    }
  }

    // Active transactions (ALL rows — used for backup/sync/export/health so zero income rows are ever lost!)
  function getActiveTransactions() {
    return state.transactions.filter((t) => !t.deletedAt);
  }

  // v33 Pure Expense Mode: UI & analytics see ONLY expense entries (non-destructive!)
  function getExpenseTransactions() {
    return state.transactions.filter((t) => !t.deletedAt && t.type === 'expense');
  }

  function getDeletedTransactions() {
    return state.transactions
      .filter((t) => !!t.deletedAt)
      .sort((a, b) => b.deletedAt - a.deletedAt);
  }

  // -------------------- Period & Filtering --------------------
  function getPeriodRange() {
    const a = new Date(state.anchorDate.getFullYear(), state.anchorDate.getMonth(), state.anchorDate.getDate());
    let start = null;
    let end = null;

    switch (state.periodType) {
      case 'day':
      case 'date':
        start = formatDateISO(a);
        end = start;
        break;
      case 'week': {
        const day = a.getDay();
        const s = new Date(a);
        s.setDate(a.getDate() - day);
        const e = new Date(s);
        e.setDate(s.getDate() + 6);
        start = formatDateISO(s);
        end = formatDateISO(e);
        break;
      }
      case 'month': {
        const s = new Date(a.getFullYear(), a.getMonth(), 1);
        const e = new Date(a.getFullYear(), a.getMonth() + 1, 0);
        start = formatDateISO(s);
        end = formatDateISO(e);
        break;
      }
      case 'year':
        start = `${a.getFullYear()}-01-01`;
        end = `${a.getFullYear()}-12-31`;
        break;
      case 'interval':
        start = state.customStart || formatDateISO(a);
        end = state.customEnd || start;
        break;
      case 'all':
      default:
        start = null;
        end = null;
        break;
    }
    return { start, end };
  }

  function getStartOfWeek(d) {
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    s.setDate(s.getDate() - s.getDay());
    return s;
  }

  function isAtOrAfterCurrentPeriod(anchor = state.anchorDate) {
    const today = new Date();
    if (state.periodType === 'day' || state.periodType === 'date') {
      return formatDateISO(anchor) >= formatDateISO(today);
    }
    if (state.periodType === 'week') {
      return formatDateISO(getStartOfWeek(anchor)) >= formatDateISO(getStartOfWeek(today));
    }
    if (state.periodType === 'month') {
      return anchor.getFullYear() > today.getFullYear() ||
        (anchor.getFullYear() === today.getFullYear() && anchor.getMonth() >= today.getMonth());
    }
    if (state.periodType === 'year') {
      return anchor.getFullYear() >= today.getFullYear();
    }
    return true;
  }

  function isInFuturePeriod(anchor = state.anchorDate) {
    const today = new Date();
    if (state.periodType === 'day' || state.periodType === 'date') {
      return formatDateISO(anchor) > formatDateISO(today);
    }
    if (state.periodType === 'week') {
      return formatDateISO(getStartOfWeek(anchor)) > formatDateISO(getStartOfWeek(today));
    }
    if (state.periodType === 'month') {
      return anchor.getFullYear() > today.getFullYear() ||
        (anchor.getFullYear() === today.getFullYear() && anchor.getMonth() > today.getMonth());
    }
    if (state.periodType === 'year') {
      return anchor.getFullYear() > today.getFullYear();
    }
    return false;
  }

  function getCurrentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  function dateToMonthKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function parseMonthKey(ym) {
    const [y, m] = String(ym).split('-').map(Number);
    return new Date(y, (m || 1) - 1, 1);
  }

  // v41: Non-empty past months + ALWAYS include current calendar month (skips ₹0 past months!)
  function getNavigableMonthKeys() {
    const currKey = getCurrentMonthKey();
    const set = new Set([currKey]);
    for (const tx of getExpenseTransactions()) {
      if (tx && typeof tx.date === 'string' && tx.date.length >= 7) {
        const ym = tx.date.slice(0, 7);
        if (/^\d{4}-\d{2}$/.test(ym) && ym <= currKey) {
          set.add(ym);
        }
      }
    }
    return Array.from(set).sort();
  }

  function getAdjacentMonthKey(dir, anchorDate = state.anchorDate) {
    const keys = getNavigableMonthKeys();
    const currKey = dateToMonthKey(anchorDate);
    if (dir < 0) {
      for (let i = keys.length - 1; i >= 0; i--) {
        if (keys[i] < currKey) return keys[i];
      }
      return null;
    }
    if (dir > 0) {
      for (let i = 0; i < keys.length; i++) {
        if (keys[i] > currKey) return keys[i];
      }
      return null;
    }
    return currKey;
  }

  // v43: Non-empty past years + ALWAYS include current calendar year (skips ₹0 past years like 2021/2020!)
  function getNavigableYears() {
    const currYear = new Date().getFullYear();
    const set = new Set([currYear]);
    for (const tx of getExpenseTransactions()) {
      if (tx && typeof tx.date === 'string' && tx.date.length >= 4) {
        const y = Number(tx.date.slice(0, 4));
        if (Number.isInteger(y) && y >= 1970 && y <= currYear) {
          set.add(y);
        }
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function getAdjacentYear(dir, anchorDate = state.anchorDate) {
    const years = getNavigableYears();
    const currYear = anchorDate.getFullYear();
    if (dir < 0) {
      for (let i = years.length - 1; i >= 0; i--) {
        if (years[i] < currYear) return years[i];
      }
      return null;
    }
    if (dir > 0) {
      for (let i = 0; i < years.length; i++) {
        if (years[i] > currYear) return years[i];
      }
      return null;
    }
    return currYear;
  }

  function canShiftBackward() {
    if (!['day', 'week', 'month', 'year', 'date'].includes(state.periodType)) return false;
    if (state.periodType === 'month') return getAdjacentMonthKey(-1) !== null;
    if (state.periodType === 'year') return getAdjacentYear(-1) !== null;
    return true;
  }

  function canShiftForward() {
    if (!['day', 'week', 'month', 'year', 'date'].includes(state.periodType)) return false;
    if (state.periodType === 'month') return getAdjacentMonthKey(1) !== null;
    if (state.periodType === 'year') return getAdjacentYear(1) !== null;
    // PERMANENT HARD CAP: never allow navigating past today's period (even if Future toggle is ON)
    return !isAtOrAfterCurrentPeriod(state.anchorDate);
  }

  function clampAnchorToCurrentIfNeeded() {
    if (isInFuturePeriod(state.anchorDate)) {
      state.anchorDate = new Date();
    }
  }

  function shiftPeriod(dir) {
    if (dir > 0 && !canShiftForward()) return;
    if (dir < 0 && !canShiftBackward()) return;
    const a = state.anchorDate;
    if (state.periodType === 'day' || state.periodType === 'date') {
      state.anchorDate = new Date(a.getFullYear(), a.getMonth(), a.getDate() + dir);
    } else if (state.periodType === 'week') {
      state.anchorDate = new Date(a.getFullYear(), a.getMonth(), a.getDate() + dir * 7);
    } else if (state.periodType === 'month') {
      const targetKey = getAdjacentMonthKey(dir, a);
      if (!targetKey) return;
      state.anchorDate = parseMonthKey(targetKey);
    } else if (state.periodType === 'year') {
      const targetYear = getAdjacentYear(dir, a);
      if (targetYear === null) return;
      state.anchorDate = new Date(targetYear, a.getMonth(), 1);
    } else {
      return;
    }
    state.donutCenterFlipped = false;
    state.donutCrossfadeNext = true;
    hideDonutTooltip();
    clampAnchorToCurrentIfNeeded();
    render();
  }

  function computeAccountImpact(tx, accountFilter) {
    if (tx.type === 'transfer') {
      if (accountFilter === 'all') return 0;
      if (tx.toAccount === accountFilter) return Number(tx.amount) || 0;
      if (tx.fromAccount === accountFilter) return -(Number(tx.amount) || 0);
      return 0;
    }
    if (accountFilter !== 'all' && tx.account !== accountFilter) return null;
    const amt = Number(tx.amount) || 0;
    return tx.type === 'income' ? amt : -amt;
  }

  function getFilteredData() {
    const { start, end } = getPeriodRange();
    const todayISO = getTodayISO();
    const allowFuture = !!state.settings.futureRecords;
    const acc = state.account;
    const q = state.searchQuery.trim().toLowerCase();

    let periodIncome = 0;
    let periodExpense = 0;
    let periodTransferNet = 0;
    let carryOver = 0;
    const categoryTotals = {};
    const listItems = [];

    for (const tx of getExpenseTransactions()) {
      // Respect "Future recurring records" toggle (default OFF)
      if (!allowFuture && tx.date > todayISO) continue;

      const inAccount = acc === 'all' || tx.account === acc;
      if (!inAccount) continue;

      const amt = Number(tx.amount) || 0;

      if (start && tx.date < start) continue;
      if (end && tx.date > end) continue;

      const canonCatId = getCanonicalCategoryId('expense', tx.category);
      periodExpense += amt;
      categoryTotals[canonCatId] = (categoryTotals[canonCatId] || 0) + amt;

      if (state.categoryFilter) {
        if (state.categoryFilter === '__others_grouped__') {
          if (!state.othersCatIds.includes(canonCatId)) continue;
        } else if (canonCatId !== getCanonicalCategoryId('expense', state.categoryFilter)) {
          continue;
        }
      }

      if (state.activeDateFilter && tx.date !== state.activeDateFilter) continue;

      if (q) {
        const cat = getCategory('expense', tx.category);
        const hay = `${cat.name} ${tx.note || ''} ${tx.amount} ${tx.account || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }

      listItems.push(tx);
    }

    const effectiveCarry = 0;
    const balance = -periodExpense;

    return {
      periodIncome,
      periodExpense,
      carryOver: effectiveCarry,
      balance,
      categoryTotals,
      listItems,
      start,
      end
    };
  }

  // -------------------- Rendering --------------------
  function applyTheme() {
    const theme = state.settings.darkTheme ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.settings.darkTheme ? '#0B101E' : '#059669');
  }

  // -------------------- v34: 5-Slot Bottom Navigation Bar Sync & Observer --------------------
  function syncBottomNav() {
    const nav = $('bottom-nav');
    if (!nav) return;

    const entryOpen = $('entry-screen')?.classList.contains('active');
    const cloudOpen = $('cloud-backup-screen')?.classList.contains('active');
    const drawerOpen = $('filter-drawer')?.classList.contains('open');
    const searchOpen = $('search-bar') && !$('search-bar').classList.contains('hidden');
    const anyModalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(
      (el) => !el.classList.contains('hidden')
    );
    const shouldHide = !!(entryOpen || cloudOpen || drawerOpen || searchOpen || anyModalOpen);
    nav.classList.toggle('nav-hidden', shouldHide);

    const settingsOpen = $('settings-screen')?.classList.contains('active');
    const trendsOpen = $('trends-screen')?.classList.contains('active');
    let activeKey = 'home';
    if (settingsOpen) activeKey = 'settings';
    else if (trendsOpen) activeKey = 'trends';
    else if (state.view === 'list') activeKey = 'records';

    nav.querySelectorAll('.bnav-item[data-nav]').forEach((btn) => {
      const isAct = btn.getAttribute('data-nav') === activeKey;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-current', isAct ? 'page' : 'false');
    });
  }

  function setupBottomNavObserver() {
    if (typeof MutationObserver === 'undefined') return;
    const targets = [
      $('entry-screen'),
      $('cloud-backup-screen'),
      $('settings-screen'),
      $('trends-screen'),
      $('filter-drawer'),
      $('search-bar'),
      ...Array.from(document.querySelectorAll('.modal-backdrop'))
    ].filter(Boolean);
    const obs = new MutationObserver(() => syncBottomNav());
    targets.forEach((el) => obs.observe(el, { attributes: true, attributeFilter: ['class'] }));
  }

  function renderPeriodStrip(start, end) {
    const labels = $('period-labels');
    const prevBtn = $('btn-prev-period');
    const nextBtn = $('btn-next-period');
    const canShift = ['day', 'week', 'month', 'year', 'date'].includes(state.periodType);
    const allowPrev = canShiftBackward();
    const allowNext = canShiftForward();
    prevBtn.style.visibility = canShift ? 'visible' : 'hidden';
    nextBtn.style.visibility = canShift ? 'visible' : 'hidden';
    prevBtn.disabled = !allowPrev;
    prevBtn.classList.toggle('disabled', !allowPrev);
    nextBtn.disabled = !allowNext;
    nextBtn.classList.toggle('disabled', !allowNext);

    if (state.periodType === 'month') {
      const fmtShortMonth = (d) => `${MONTH_SHORT[d.getMonth()].toUpperCase()} ${String(d.getFullYear()).slice(-2)}`;
      const currDate = new Date(state.anchorDate.getFullYear(), state.anchorDate.getMonth(), 1);
      const prevKey = getAdjacentMonthKey(-1, currDate);
      const nextKey = getAdjacentMonthKey(1, currDate);
      const prevDate = prevKey ? parseMonthKey(prevKey) : null;
      const nextDate = nextKey ? parseMonthKey(nextKey) : null;
      labels.classList.add('month-mode');
      labels.innerHTML = `
        ${prevDate
          ? `<span class="period-label-side period-label-prev" id="lbl-prev-month">${fmtShortMonth(prevDate)}</span>`
          : `<span class="period-label-side period-label-prev empty" aria-hidden="true"></span>`}
        <span class="period-label-current">${fmtShortMonth(currDate)}</span>
        ${nextDate
          ? `<span class="period-label-side period-label-next" id="lbl-next-month">${fmtShortMonth(nextDate)}</span>`
          : `<span class="period-label-side period-label-next empty" aria-hidden="true"></span>`}
      `;
      const prevEl = $('lbl-prev-month');
      if (prevEl) prevEl.onclick = () => shiftPeriod(-1);
      const nextEl = $('lbl-next-month');
      if (nextEl) nextEl.onclick = () => shiftPeriod(1);
    } else {
      labels.classList.remove('month-mode');
      if (state.periodType === 'year') {
        labels.innerHTML = `<span class="period-label-current">${state.anchorDate.getFullYear()}</span>`;
      } else if (state.periodType === 'all') {
        const todayISO = getTodayISO();
        const active = getExpenseTransactions().filter((t) => t.date <= todayISO);
        if (active.length > 0) {
          const sorted = active.map((t) => t.date).sort();
          const endDate = sorted[sorted.length - 1] > todayISO ? todayISO : sorted[sorted.length - 1];
          labels.innerHTML = `<span class="period-label-current">${formatReadableDate(sorted[0], true)} - ${formatReadableDate(endDate, true)}</span>`;
        } else {
          labels.innerHTML = `<span class="period-label-current">All time</span>`;
        }
      } else if (start && end && start !== end) {
        labels.innerHTML = `<span class="period-label-current">${formatReadableDate(start, true)} - ${formatReadableDate(end, true)}</span>`;
      } else if (start) {
        labels.innerHTML = `<span class="period-label-current">${formatReadableDate(start, true)}</span>`;
      }
    }
  }

  // -------------------- Completed-Months Auto Budget Helpers (v24) --------------------
  function computeCompletedMonthsStats() {
    const today = new Date();
    const currentMonthStart = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
    const monthsSet = new Set();
    let totalCompletedExpense = 0;
    const catCompletedTotals = {};

    for (const tx of getExpenseTransactions()) {
      if (!tx.date || tx.date >= currentMonthStart) continue;
      const amt = Number(tx.amount) || 0;
      if (amt <= 0) continue;
      monthsSet.add(tx.date.slice(0, 7));
      totalCompletedExpense += amt;
      if (tx.category) {
        catCompletedTotals[tx.category] = (catCompletedTotals[tx.category] || 0) + amt;
      }
    }

    const completedMonthCount = monthsSet.size;
    const autoMonthlyBudget = completedMonthCount > 0
      ? Math.round(totalCompletedExpense / completedMonthCount)
      : (Number(state.settings.budgetAmount) || 25000);

    return {
      completedMonthCount,
      totalCompletedExpense,
      autoMonthlyBudget,
      catCompletedTotals
    };
  }

  function getEffectiveMonthlyBudget(statsOpt = null) {
    if (state.settings.autoMonthlyBudget) {
      const stats = statsOpt || computeCompletedMonthsStats();
      return stats.autoMonthlyBudget;
    }
    return Number(state.settings.budgetAmount) || 0;
  }

  function getEffectiveCategoryBudget(catId, statsOpt = null) {
    const customMap = state.settings.categoryBudgets || {};
    const customVal = Number(customMap[catId]);
    if (customVal > 0) {
      return { limit: customVal, isCustom: true };
    }
    const stats = statsOpt || computeCompletedMonthsStats();
    const avg = stats.completedMonthCount > 0
      ? Math.round((stats.catCompletedTotals[catId] || 0) / stats.completedMonthCount)
      : 0;
    return { limit: avg, isCustom: false };
  }

  // v43: Smart Month-End Projection (5-day grace period + fixed vs variable split)
  function computeSmartMonthProjection(y, m, today, totalSpent) {
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const dayOfMonth = Math.max(1, today.getDate());
    const ym = `${y}-${String(m + 1).padStart(2, '0')}`;
    const allowFuture = !!state.settings.futureRecords;
    const todayISO = getTodayISO();
    let fixedSpent = 0;
    let variableSpent = 0;

    for (const tx of getExpenseTransactions()) {
      if (!tx || !tx.date || tx.date.slice(0, 7) !== ym) continue;
      if (!allowFuture && tx.date > todayISO) continue;
      const amt = Number(tx.amount) || 0;
      const cat = getCategory('expense', tx.category);
      const key = canonicalCatKey(cat ? cat.name : '');
      const isRec = !!(tx.isRecurring || tx.recurringId || tx.recurringRuleId);
      if (isRec || FIXED_EXPENSE_CAT_NAMES.has(key)) fixedSpent += amt;
      else variableSpent += amt;
    }
    const projectedTotal = fixedSpent + (variableSpent / dayOfMonth) * daysInMonth;
    return {
      fixedSpent,
      variableSpent,
      dayOfMonth,
      daysInMonth,
      projectedTotal: Math.max(Number(totalSpent) || 0, projectedTotal),
      inGracePeriod: dayOfMonth <= 5
    };
  }

  function computePeriodSnapshot(data) {
    const today = new Date();
    const a = state.anchorDate;
    const isMonth = state.periodType === 'month';
    const isYear = state.periodType === 'year';
    const income = Number(data.periodIncome) || 0;
    const expense = Number(data.periodExpense) || 0;
    const net = income - expense;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    let dailyAvg = 0;
    let estTotal = expense;
    let isCurrent = false;
    let isFuture = false;
    let paceLabel = '';
    let paceDiff = 0;
    let hasPace = false;

    if (isMonth) {
      const y = a.getFullYear();
      const m = a.getMonth();
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      isCurrent = y === today.getFullYear() && m === today.getMonth();
      isFuture = y > today.getFullYear() || (y === today.getFullYear() && m > today.getMonth());
      const elapsed = isFuture ? 0 : (isCurrent ? Math.max(1, today.getDate()) : daysInMonth);
      dailyAvg = elapsed > 0 ? Math.round(expense / elapsed) : 0;
      estTotal = isCurrent
        ? Math.round(computeSmartMonthProjection(y, m, today, expense).projectedTotal)
        : expense;

      // Same-date pace vs previous month (1..todayDay for current month, full month for past month)
      const prevD = new Date(y, m - 1, 1);
      const py = prevD.getFullYear();
      const pm = prevD.getMonth();
      const prevDays = new Date(py, pm + 1, 0).getDate();
      const prevYM = `${py}-${String(pm + 1).padStart(2, '0')}`;
      const cutoffDay = isCurrent ? Math.min(today.getDate(), prevDays) : prevDays;
      const allowFuture = !!state.settings.futureRecords;
      const todayISO = getTodayISO();
      let prevSpend = 0;
      for (const tx of getExpenseTransactions()) {
        if (!tx.date) continue;
        if (!allowFuture && tx.date > todayISO) continue;
        if (tx.date.slice(0, 7) !== prevYM) continue;
        const dNum = Number(tx.date.slice(8, 10)) || 0;
        if (dNum >= 1 && dNum <= cutoffDay) prevSpend += Number(tx.amount) || 0;
      }
      hasPace = true;
      paceDiff = expense - prevSpend;
      const prevShort = MONTH_SHORT[pm];
      paceLabel = isCurrent ? `vs ${prevShort} 1-${cutoffDay}` : `vs Prev`;
    } else if (isYear) {
      const y = a.getFullYear();
      const daysInYr = isLeapYear(y) ? 366 : 365;
      isCurrent = y === today.getFullYear();
      isFuture = y > today.getFullYear();
      const elapsed = isFuture ? 0 : (isCurrent ? Math.max(1, getDayOfYearLocal(today)) : daysInYr);
      dailyAvg = elapsed > 0 ? Math.round(expense / elapsed) : 0;
      estTotal = isCurrent ? dailyAvg * daysInYr : expense;
      const prevYr = String(y - 1);
      const allowFuture = !!state.settings.futureRecords;
      const todayISO = getTodayISO();
      let prevSpend = 0;
      for (const tx of getExpenseTransactions()) {
        if (!tx.date) continue;
        if (!allowFuture && tx.date > todayISO) continue;
        if (tx.date.slice(0, 4) === prevYr) prevSpend += Number(tx.amount) || 0;
      }
      if (prevSpend > 0) {
        hasPace = true;
        paceDiff = expense - prevSpend;
        paceLabel = `vs ${prevYr}`;
      }
    }

    return {
      income,
      expense,
      net,
      savingsRate,
      dailyAvg,
      estTotal,
      isCurrent,
      isFuture,
      isMonth,
      isYear,
      hasPace,
      paceLabel,
      paceDiff
    };
  }

  function renderBudgetBar(periodExpense) {
    const bar = $('budget-bar');
    const safeLine = $('budget-safe-line');
    const avgLeft = $('budget-avg-left');
    const remRight = $('budget-rem-right');
    const ghostFill = $('budget-ghost-fill');
    const todayMarker = $('budget-today-marker');
    const isMonth = state.periodType === 'month';
    const isYear = state.periodType === 'year';

    const stats = ((isMonth || isYear) && state.settings.budgetMode)
      ? computeCompletedMonthsStats()
      : null;
    const baseMonthly = stats ? getEffectiveMonthlyBudget(stats) : 0;
    const budget = isYear ? baseMonthly * 12 : baseMonthly;

    if ((!isMonth && !isYear) || !state.settings.budgetMode || !budget) {
      bar.classList.add('hidden');
      if (safeLine) safeLine.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');

    const today = new Date();
    const a = state.anchorDate;
    let isCurrent = false;
    let isFuture = false;
    let elapsedDays = 0;
    let daysInPeriod = 30;

    if (isMonth) {
      const y = a.getFullYear();
      const m = a.getMonth();
      daysInPeriod = new Date(y, m + 1, 0).getDate();
      isCurrent = y === today.getFullYear() && m === today.getMonth();
      isFuture = y > today.getFullYear() || (y === today.getFullYear() && m > today.getMonth());
      elapsedDays = isFuture ? 0 : (isCurrent ? Math.max(1, today.getDate()) : daysInPeriod);
    } else {
      const y = a.getFullYear();
      daysInPeriod = isLeapYear(y) ? 366 : 365;
      isCurrent = y === today.getFullYear();
      isFuture = y > today.getFullYear();
      elapsedDays = isFuture ? 0 : (isCurrent ? Math.max(1, getDayOfYearLocal(today)) : daysInPeriod);
    }

    const dailyAvg = elapsedDays > 0 ? Math.round(periodExpense / elapsedDays) : 0;
    const smartProj = (isMonth && isCurrent)
      ? computeSmartMonthProjection(a.getFullYear(), a.getMonth(), today, periodExpense)
      : null;
    const projectedTotal = smartProj
      ? smartProj.projectedTotal
      : (isCurrent ? dailyAvg * daysInPeriod : periodExpense);
    const inGracePeriod = !!(smartProj && smartProj.inGracePeriod);
    const remainingBudget = budget - periodExpense;
    const remainingDays = isCurrent ? Math.max(1, daysInPeriod - elapsedDays + 1) : 0;

    const rawPct = Math.round((periodExpense / budget) * 100);
    const labelEl = $('budget-bar-label');
    const fill = $('budget-fill');
    const overFill = $('budget-over-fill');
    const marker = $('budget-limit-marker');
    animateCounter($('budget-bar-values'), 'budgetBarExp', periodExpense, (v) => `${formatINR(v)} / ${formatINR(budget)}`, 650);

    if (periodExpense <= budget) {
      labelEl.textContent = `Budget ${rawPct}%`;
      labelEl.classList.remove('over');
      const solidPct = Math.max(0, Math.min(100, (periodExpense / budget) * 100));
      fill.style.width = `${solidPct}%`;
      fill.classList.remove('over');
      fill.classList.toggle('warn', rawPct >= 85);
      if (overFill) overFill.classList.add('hidden');
      if (marker) marker.classList.add('hidden');

      if (ghostFill) {
        const projPct = Math.min(100, (projectedTotal / budget) * 100);
        // v43: Hide striped Ghost Fill during 5-day grace period (Days 1-5 of current month)
        if (isCurrent && !inGracePeriod && projectedTotal > periodExpense && projPct > solidPct + 0.5) {
          ghostFill.style.left = `${solidPct}%`;
          ghostFill.style.width = `${projPct - solidPct}%`;
          ghostFill.classList.remove('hidden');
        } else {
          ghostFill.style.width = '0%';
          ghostFill.classList.add('hidden');
        }
      }
    } else {
      const overAmt = periodExpense - budget;
      const limitPct = Math.max(20, Math.min(92, (budget / periodExpense) * 100));
      labelEl.textContent = `Budget ${rawPct}% (+${formatINR(overAmt)})`;
      labelEl.classList.add('over');
      fill.style.width = `${limitPct}%`;
      fill.classList.remove('over', 'warn');
      if (ghostFill) ghostFill.classList.add('hidden');
      if (overFill) {
        overFill.style.left = `${limitPct}%`;
        overFill.style.width = `${100 - limitPct}%`;
        overFill.classList.remove('hidden');
      }
      if (marker) {
        marker.style.left = `${limitPct}%`;
        marker.classList.remove('hidden');
      }
    }

    if (todayMarker) {
      if (isCurrent) {
        const elapsedPct = Math.min(99.5, Math.max(0.5, (elapsedDays / daysInPeriod) * 100));
        todayMarker.style.left = `${elapsedPct}%`;
        todayMarker.classList.remove('hidden');
      } else {
        todayMarker.classList.add('hidden');
      }
    }

    // v32 Budget Sub-Row: LEFT Avg/day + RIGHT Left/Over (zero "Safe:" text, fixed 15px height)
    if (safeLine) {
      safeLine.classList.remove('hidden', 'is-empty');
      if (avgLeft) {
        animateCounter(avgLeft, 'budgetAvgDay', dailyAvg, (v) => `Avg: ${formatINR(v)}/day`, 650);
      }
      if (remRight) {
        remRight.classList.remove('safe', 'over');
        if (isFuture) {
          remRight.textContent = '';
          if (state.rafCounters && state.rafCounters.budgetRem) {
            cancelAnimationFrame(state.rafCounters.budgetRem);
            state.rafCounters.budgetRem = null;
          }
        } else if (isCurrent) {
          if (remainingBudget >= 0) {
            animateCounter(remRight, 'budgetRem', remainingBudget, (v) => `Left: ${formatINR(v)} (${remainingDays}d)`, 650);
            remRight.classList.add('safe');
          } else {
            animateCounter(remRight, 'budgetRem', Math.abs(remainingBudget), (v) => `Over: ${formatINR(v)} (${remainingDays}d)`, 650);
            remRight.classList.add('over');
          }
        } else {
          // Completed past period: show Left without (0d); leave empty if over budget
          if (remainingBudget >= 0) {
            animateCounter(remRight, 'budgetRem', remainingBudget, (v) => `Left: ${formatINR(v)}`, 650);
            remRight.classList.add('safe');
          } else {
            remRight.textContent = '';
            if (state.rafCounters && state.rafCounters.budgetRem) {
              cancelAnimationFrame(state.rafCounters.budgetRem);
              state.rafCounters.budgetRem = null;
            }
          }
        }
      }
    }
  }

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeArcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
    if (endAngle - startAngle >= 359.99) endAngle = startAngle + 359.95;
    const startOuter = polarToCartesian(cx, cy, rOuter, endAngle);
    const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
    const startInner = polarToCartesian(cx, cy, rInner, endAngle);
    const endInner = polarToCartesian(cx, cy, rInner, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      'M', startOuter.x, startOuter.y,
      'A', rOuter, rOuter, 0, largeArc, 0, endOuter.x, endOuter.y,
      'L', endInner.x, endInner.y,
      'A', rInner, rInner, 0, largeArc, 1, startInner.x, startInner.y,
      'Z'
    ].join(' ');
  }

  // Dynamic active-only picker: hides ₹0 categories, caps at top 13 + '...' (Others) when >14 active
  function pickDisplayCategories(categoryTotals, saveOthers = false) {
    const allExp = getExpenseCategories().map((c) => {
      const smartSvg = SMART_ICON_MAP[c.name.trim().toLowerCase()];
      return smartSvg ? { ...c, svg: smartSvg } : c;
    });
    const withSpend = allExp
      .filter((c) => (categoryTotals[c.id] || 0) > 0)
      .sort((a, b) => (categoryTotals[b.id] || 0) - (categoryTotals[a.id] || 0));

    const othersTemplate = {
      id: '__others_grouped__',
      name: 'Others',
      type: 'expense',
      color: '#F97316',
      svg: '<circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/>'
    };

    let chosen;
    const adjustedTotals = {};

    if (withSpend.length === 0) {
      chosen = [];
      if (saveOthers) state.othersCatIds = [];
    } else if (withSpend.length > 14) {
      // v37: Display top 13 categories + group ALL remaining smaller categories into ONE '...' Others slot (14 total)
      const top13 = withSpend.slice(0, 13);
      const rest = withSpend.slice(13);
      const restSum = rest.reduce((sum, c) => sum + (categoryTotals[c.id] || 0), 0);
      chosen = [...top13, othersTemplate];
      top13.forEach((c) => { adjustedTotals[c.id] = categoryTotals[c.id] || 0; });
      adjustedTotals[othersTemplate.id] = restSum;
      if (saveOthers) state.othersCatIds = rest.map((c) => c.id);
    } else {
      chosen = withSpend.slice();
      chosen.forEach((c) => { adjustedTotals[c.id] = categoryTotals[c.id] || 0; });
      if (saveOthers) state.othersCatIds = [];
    }

    return { chosen, adjustedTotals };
  }

  function buildDonutMarkup(data, isInteractive = true) {
    const cx = 200;
    const cy = 256;
    const rOuter = 112;
    const rInner = 74;
    const totalExp = data.periodExpense;
    const { chosen, adjustedTotals } = pickDisplayCategories(data.categoryTotals, isInteractive);

    const slotWithAngle = PERIMETER_SLOTS.map((s, idx) => {
      let ang = (Math.atan2(s.y - cy, s.x - cx) * 180 / Math.PI) + 90;
      if (ang < 0) ang += 360;
      return { ...s, idx, ang };
    }).sort((a, b) => a.ang - b.ang);

    const parts = [];
    const sliceInfo = {};
    let currentAngle = 0;

    // Order active slices strictly highest-to-lowest spend for largest-first placement & line priority
    const activeOrdered = chosen
      .filter((c) => (adjustedTotals[c.id] || 0) > 0)
      .sort((a, b) => (adjustedTotals[b.id] || 0) - (adjustedTotals[a.id] || 0));

    // Subtle smooth outer shadow ring for crisp circular silhouette
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rOuter + 1.5}" fill="rgba(0,0,0,0.2)" shape-rendering="geometricPrecision" />`);

    // 1. Compute all donut slices and exact arc geometry FIRST (clockwise from 0°)
    if (totalExp > 0 && activeOrdered.length > 0) {
      for (const cat of activeOrdered) {
        const val = adjustedTotals[cat.id];
        const sweep = (val / totalExp) * 360;
        const startA = currentAngle;
        const endA = currentAngle + sweep;
        sliceInfo[cat.id] = { startA, endA, midA: startA + sweep / 2, sweep };
        const d = describeArcPath(cx, cy, rOuter, rInner - 0.5, startA, endA);
        // Hairline matching stroke removes sub-pixel seams & guarantees razor-smooth curves
        parts.push(
          `<path class="donut-slice" d="${d}" fill="${cat.color}" stroke="${cat.color}" stroke-width="0.65" stroke-linejoin="round" shape-rendering="geometricPrecision" data-cat="${cat.id}" aria-label="${escapeHTML(cat.name)}: ${formatINR(val)}"></path>`
        );
        currentAngle = endA;
      }
    } else {
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="rgba(170,170,170,0.22)" stroke-width="${rOuter - rInner}" shape-rendering="geometricPrecision" />`
      );
    }

    // Angle & geometry helpers for v21 largest-first placement + strict line-of-sight connectors
    const angDist = (a, b) => {
      const d = Math.abs(a - b) % 360;
      return d > 180 ? 360 - d : d;
    };
    const clampAngleInArc = (ang, minA, maxA) => {
      const norm = (v) => ((v % 360) + 360) % 360;
      const a = norm(ang), s = norm(minA), e = norm(maxA);
      const inside = s <= e ? (a >= s && a <= e) : (a >= s || a <= e);
      if (inside) return a;
      return angDist(a, s) <= angDist(a, e) ? s : e;
    };
    const segsIntersect = (a, b) => {
      const ccw = (p, q, r) => (r.y - p.y) * (q.x - p.x) > (q.y - p.y) * (r.x - p.x);
      const p1 = { x: a.x1, y: a.y1 }, p2 = { x: a.x2, y: a.y2 };
      const q1 = { x: b.x1, y: b.y1 }, q2 = { x: b.x2, y: b.y2 };
      return ccw(p1, q1, q2) !== ccw(p2, q1, q2) && ccw(p1, p2, q1) !== ccw(p1, p2, q2);
    };
    const segHitsBox = (x1, y1, x2, y2, minX, minY, maxX, maxY) => {
      let t0 = 0, t1 = 1;
      const dx = x2 - x1, dy = y2 - y1;
      const p = [-dx, dx, -dy, dy];
      const q = [x1 - minX, maxX - x1, y1 - minY, maxY - y1];
      for (let i = 0; i < 4; i++) {
        if (p[i] === 0) {
          if (q[i] < 0) return false;
        } else {
          const t = q[i] / p[i];
          if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
          else { if (t < t0) return false; if (t < t1) t1 = t; }
        }
      }
      return t0 <= t1;
    };

    // 2. Exact cyclic order-preserving DP slot assignment (1..14 active slices, 14 slots)
    // Picks the cyclic rotation minimizing (actual crossings, donut-occluding lines, angular cost)!
    const getTargetPoint = (cat, slot) => {
      const info = sliceInfo[cat.id];
      const targetA = info.sweep > 18
        ? clampAngleInArc(slot.ang, info.startA + 4, info.endA - 4)
        : info.midA;
      const target = polarToCartesian(cx, cy, rOuter + 1, targetA);
      const dx = target.x - slot.x;
      const dy = target.y - slot.y;
      const padX = 30, padTop = 28, padBot = 40;
      const txHit = dx !== 0 ? Math.abs(padX / dx) : Infinity;
      const tyHit = dy > 0 ? (padBot / dy) : (dy < 0 ? Math.abs(padTop / dy) : Infinity);
      const t = Math.min(txHit, tyHit);
      const x1 = slot.x + dx * t;
      const y1 = slot.y + dy * t;
      const nLen = Math.hypot(target.x - cx, target.y - cy) || 1;
      const vLen = Math.hypot(x1 - target.x, y1 - target.y) || 1;
      const dot = ((target.x - cx) / nLen) * ((x1 - target.x) / vLen) + ((target.y - cy) / nLen) * ((y1 - target.y) / vLen);
      return { x1, y1, x2: target.x, y2: target.y, dot, targetA };
    };

    const catSlotMap = {};
    const K = activeOrdered.length;
    const S = slotWithAngle.length;
    if (K > 0) {
      let bestCross = Infinity;
      let bestOccl = Infinity;
      let bestCost = Infinity;
      let bestAssign = null;
      for (let startOffset = 0; startOffset < S; startOffset++) {
        const dp = Array.from({ length: K }, () => new Array(S).fill(Infinity));
        const parent = Array.from({ length: K }, () => new Array(S).fill(-1));
        const maxJ0 = S - K;
        for (let j = 0; j <= maxJ0; j++) {
          const sIdx = (startOffset + j) % S;
          dp[0][j] = angDist(sliceInfo[activeOrdered[0].id].midA, slotWithAngle[sIdx].ang);
        }
        for (let i = 1; i < K; i++) {
          let bestPrevVal = Infinity;
          let bestPrevJ = -1;
          const maxJi = S - K + i;
          for (let j = i; j <= maxJi; j++) {
            const p = j - 1;
            if (dp[i - 1][p] < bestPrevVal) {
              bestPrevVal = dp[i - 1][p];
              bestPrevJ = p;
            }
            const sIdx = (startOffset + j) % S;
            dp[i][j] = bestPrevVal + angDist(sliceInfo[activeOrdered[i].id].midA, slotWithAngle[sIdx].ang);
            parent[i][j] = bestPrevJ;
          }
        }
        let localCost = Infinity;
        let localEndJ = -1;
        for (let j = K - 1; j < S; j++) {
          if (dp[K - 1][j] < localCost) {
            localCost = dp[K - 1][j];
            localEndJ = j;
          }
        }
        if (localEndJ === -1) continue;
        const assign = new Array(K);
        let curJ = localEndJ;
        for (let i = K - 1; i >= 0; i--) {
          assign[i] = (startOffset + curJ) % S;
          curJ = parent[i][curJ];
        }
        const candSegs = assign.map((sIdx, i) => getTargetPoint(activeOrdered[i], slotWithAngle[sIdx]));
        let crossings = 0;
        let occluded = 0;
        for (let i = 0; i < K; i++) {
          if (candSegs[i].dot < 0) occluded++;
          for (let j = i + 1; j < K; j++) {
            if (segsIntersect(candSegs[i], candSegs[j])) crossings++;
          }
        }
        const isBetter =
          crossings < bestCross ||
          (crossings === bestCross && occluded < bestOccl) ||
          (crossings === bestCross && occluded === bestOccl && localCost < bestCost);
        if (isBetter) {
          bestCross = crossings;
          bestOccl = occluded;
          bestCost = localCost;
          bestAssign = assign;
        }
      }
      if (bestAssign) {
        for (let i = 0; i < K; i++) {
          catSlotMap[activeOrdered[i].id] = slotWithAngle[bestAssign[i]];
        }
      }
    }

    const previewCatId = isInteractive ? state.selectedCategory : null;
    const previewCat = previewCatId ? activeOrdered.find((c) => c.id === previewCatId) : null;

    // Preview circle sized smoothly to rInner=74
    if (previewCat) {
      const pVal = adjustedTotals[previewCat.id] || 0;
      const rawName = String(previewCat.name || '');
      const displayName = rawName.length > 17 ? rawName.slice(0, 17) + '…' : rawName;
      const nameSize = rawName.length <= 12 ? 15.5 : (rawName.length <= 17 ? 13 : 12);
      const inrText = formatINR(pVal);
      const inrSize = inrText.length > 9 ? 16 : 18.5;
      parts.push(`
        <g class="donut-center-preview" data-preview-cat="${previewCat.id}">
          <circle cx="${cx}" cy="${cy}" r="71" fill="#10B981" stroke="var(--bg-main)" stroke-width="2" shape-rendering="geometricPrecision" />
          <circle cx="${cx}" cy="${cy}" r="66" fill="none" stroke="rgba(0,0,0,0.38)" stroke-width="1.4" shape-rendering="geometricPrecision" />
          <g transform="translate(${cx - 19}, ${cy - 46}) scale(1.58)" fill="none" stroke="#FFFFFF" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">
            ${previewCat.svg}
          </g>
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="#FFFFFF" font-size="${nameSize}" font-weight="500">${escapeHTML(displayName)}</text>
          <text x="${cx}" y="${cy + 35}" text-anchor="middle" fill="#FFFFFF" font-size="${inrSize}" font-weight="600">${inrText}</text>
        </g>
      `);
    } else if (isInteractive && state.donutCenterFlipped) {
      // v33 Pure Expense Mode: Donut Center View 2 — Snapshot (% of Budget / entries, Est/Avg, Same-Date Pace)
      const snap = computePeriodSnapshot(data);
      const isMonthOrYear = snap.isMonth || snap.isYear;
      const stats = (isMonthOrYear && state.settings.budgetMode) ? computeCompletedMonthsStats() : null;
      const effMonthly = stats ? getEffectiveMonthlyBudget(stats) : 0;
      const effBudget = snap.isYear ? effMonthly * 12 : effMonthly;
      const useBudget = isMonthOrYear && state.settings.budgetMode && effBudget > 0;
      const entryCnt = (data.listItems || []).length;
      const line1Text = useBudget
        ? `${Math.round((snap.expense / effBudget) * 100)}% of Budget`
        : `${entryCnt} ${entryCnt === 1 ? 'entry' : 'entries'}`;
      const line1Color = useBudget
        ? (snap.expense <= effBudget ? 'var(--green)' : 'var(--red)')
        : 'var(--text-primary)';
      const estText = snap.isMonth || snap.isYear
        ? (snap.isCurrent ? `Est: ~${formatCompactINR(snap.estTotal)}` : `Avg ${formatINR(snap.dailyAvg)}/d`)
        : `Avg ${formatINR(snap.dailyAvg)}/d`;
      let paceText = '';
      let paceColor = 'var(--text-secondary)';
      if (snap.hasPace) {
        const sign = snap.paceDiff > 0 ? '+' : '';
        paceText = `${snap.paceLabel}: ${sign}${formatCompactINR(snap.paceDiff)}`;
        paceColor = snap.paceDiff <= 0 ? 'var(--green)' : 'var(--red)';
      } else {
        paceText = `${entryCnt} ${entryCnt === 1 ? 'expense' : 'expenses'}`;
        paceColor = 'var(--text-secondary)';
      }
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${rInner + 0.4}" fill="var(--bg-main)" shape-rendering="geometricPrecision" />`);
      parts.push(`
        <g class="donut-center-flip-zone donut-center-snapshot" role="button" aria-label="Show totals">
          <circle cx="${cx}" cy="${cy}" r="73" fill="rgba(244,63,94,0.06)" stroke="rgba(244,63,94,0.28)" stroke-width="1" />
          <text x="${cx}" y="${cy - 24}" text-anchor="middle" fill="${line1Color}" font-size="15.5" font-weight="600">${escapeHTML(line1Text)}</text>
          <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--text-primary)" font-size="15" font-weight="600">${escapeHTML(estText)}</text>
          <text x="${cx}" y="${cy + 29}" text-anchor="middle" fill="${paceColor}" font-size="12" font-weight="500">${escapeHTML(paceText)}</text>
          <text x="${cx}" y="${cy + 50}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" opacity="0.78">tap to flip</text>
        </g>
      `);
    } else {
      // v33 Pure Expense Mode: Crisp 2-line center (Expense + Budget Left/Over or Avg/d)
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${rInner + 0.4}" fill="var(--bg-main)" shape-rendering="geometricPrecision" />`);
      const snap = computePeriodSnapshot(data);
      const isMonthOrYear = snap.isMonth || snap.isYear;
      const stats = (isMonthOrYear && state.settings.budgetMode) ? computeCompletedMonthsStats() : null;
      const effMonthly = stats ? getEffectiveMonthlyBudget(stats) : 0;
      const effBudget = snap.isYear ? effMonthly * 12 : effMonthly;
      let subText = `Avg ${formatINR(snap.dailyAvg)}/d`;
      let subColor = 'var(--text-secondary)';
      if (isMonthOrYear && state.settings.budgetMode && effBudget > 0) {
        const rem = effBudget - snap.expense;
        if (rem >= 0) {
          subText = `Left ${formatINR(rem)}`;
          subColor = 'var(--green)';
        } else {
          subText = `Over ${formatINR(Math.abs(rem))}`;
          subColor = 'var(--red)';
        }
      }
      const expId = isInteractive ? ' id="donut-val-expense"' : '';
      const subId = isInteractive ? ' id="donut-val-sub"' : '';
      const expStr = formatINR(data.periodExpense);
      const expFont = expStr.length >= 10 ? 21 : (expStr.length >= 8 ? 25.5 : 29);
      parts.push(`
        <g class="${isInteractive ? 'donut-center-flip-zone' : ''}"${isInteractive ? ' role="button" aria-label="Flip donut snapshot"' : ''}>
          ${isInteractive ? `<circle cx="${cx}" cy="${cy}" r="73" fill="transparent" />` : ''}
          <text${expId} x="${cx}" y="${cy - 7}" text-anchor="middle" fill="var(--red)" font-size="${expFont}" font-weight="700">${expStr}</text>
          <text${subId} x="${cx}" y="${cy + 24}" text-anchor="middle" fill="${subColor}" font-size="15.5" font-weight="600">${escapeHTML(subText)}</text>
        </g>
      `);
    }

    // 3. 100% connected non-crossing connector lines (order-preserving cyclic DP guarantees K of K!)
    const connectorLines = [];
    const iconNodes = [];

    for (const cat of activeOrdered) {
      const slot = catSlotMap[cat.id];
      if (!slot) continue;
      const val = adjustedTotals[cat.id] || 0;
      const roundedPct = totalExp > 0 ? Math.round((val / totalExp) * 100) : 0;
      const pctText = roundedPct === 0 ? '<1%' : `${roundedPct}%`;
      const info = sliceInfo[cat.id];

      const isActive = state.selectedCategory === cat.id || state.categoryFilter === cat.id;
      const iconTransform = isActive ? 'translate(-16, -20) scale(1.36)' : 'translate(-20.5, -24.5) scale(1.72)';
      const iconStroke = isActive ? '#FFFFFF' : cat.color;
      const iconStrokeWidth = isActive ? '1.3' : '1.18';
      const glowStyle = isActive ? '' : ` style="filter:drop-shadow(0 0 3px ${cat.color}55)"`;
      // Solid category-colored circle + white icon when held/selected; crisp glowing bigger outline when idle (v38)
      iconNodes.push(`
        <g class="cat-node ${isActive ? 'active' : ''}" data-cat="${cat.id}" transform="translate(${slot.x}, ${slot.y})">
          <circle class="cat-hit" cx="0" cy="-4" r="24" fill="${cat.color}" opacity="${isActive ? '1' : '0'}" />
          <g transform="${iconTransform}"${glowStyle} fill="none" stroke="${iconStroke}" stroke-width="${iconStrokeWidth}" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">
            ${cat.svg}
          </g>
          <text y="34" text-anchor="middle" fill="var(--text-primary)" font-size="16" font-weight="700">${pctText}</text>
          <title>${escapeHTML(cat.name)}: ${formatINR(val)} (${pctText})</title>
        </g>
      `);

      // Anchor wide slices radially inside their arc; narrow slices at exact midpoint (preserves strict cyclic order!)
      const targetA = info.sweep > 18
        ? clampAngleInArc(slot.ang, info.startA + 4, info.endA - 4)
        : info.midA;
      const target = polarToCartesian(cx, cy, rOuter + 1, targetA);

      // Exact ray-vs-bounding-box clipping so NO connector line ever touches an icon or % text
      const dx = target.x - slot.x;
      const dy = target.y - slot.y;
      const padX = 30, padTop = 28, padBot = 40;
      const txHit = dx !== 0 ? Math.abs(padX / dx) : Infinity;
      const tyHit = dy > 0 ? (padBot / dy) : (dy < 0 ? Math.abs(padTop / dy) : Infinity);
      const t = Math.min(txHit, tyHit);
      const startX = slot.x + dx * t;
      const startY = slot.y + dy * t;

      // v41: Auto-hide obstructed or awkwardly stretched connector lines (e.g. 76% skewed months)
      const distPointToSeg = (px, py, x1, y1, x2, y2) => {
        const vx = x2 - x1;
        const vy = y2 - y1;
        const lenSq = vx * vx + vy * vy;
        if (lenSq === 0) return Math.hypot(px - x1, py - y1);
        const proj = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
        return Math.hypot(px - (x1 + proj * vx), py - (y1 + proj * vy));
      };
      const minCenterDist = distPointToSeg(cx, cy, startX, startY, target.x, target.y);
      const radialDiff = angDist(slot.ang, targetA);
      const nLen = Math.hypot(target.x - cx, target.y - cy) || 1;
      const vLen = Math.hypot(startX - target.x, startY - target.y) || 1;
      const outwardDot = ((target.x - cx) / nLen) * ((startX - target.x) / vLen) + ((target.y - cy) / nLen) * ((startY - target.y) / vLen);

      if (minCenterDist >= rOuter - 2 && radialDiff <= 54 && outwardDot > 0.05) {
        connectorLines.push(
          `<line data-cat="${cat.id}" data-target-angle="${targetA.toFixed(2)}" x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${target.x.toFixed(1)}" y2="${target.y.toFixed(1)}" stroke="${cat.color}" stroke-width="1" opacity="0.82" stroke-linecap="round" shape-rendering="geometricPrecision" />`
        );
      }
    }

    return connectorLines.join('') + parts.join('') + iconNodes.join('');
  }

  function getDataForOffset(dir) {
    const savedAnchor = state.anchorDate;
    const a = savedAnchor;
    if (state.periodType === 'day' || state.periodType === 'date') state.anchorDate = new Date(a.getFullYear(), a.getMonth(), a.getDate() + dir);
    else if (state.periodType === 'week') state.anchorDate = new Date(a.getFullYear(), a.getMonth(), a.getDate() + dir * 7);
    else if (state.periodType === 'month') {
      const targetKey = getAdjacentMonthKey(dir, a);
      if (targetKey) state.anchorDate = parseMonthKey(targetKey);
      else return getFilteredData();
    } else if (state.periodType === 'year') {
      const targetYear = getAdjacentYear(dir, a);
      if (targetYear !== null) state.anchorDate = new Date(targetYear, a.getMonth(), 1);
      else return getFilteredData();
    }
    const out = getFilteredData();
    state.anchorDate = savedAnchor;
    return out;
  }

  function renderDonutChart(data) {
    const svg = $('donut-svg');
    svg.setAttribute('viewBox', '0 0 400 520');
    svg.innerHTML = buildDonutMarkup(data, true);

    if (state.donutCrossfadeNext && !prefersReducedMotion()) {
      state.donutCrossfadeNext = false;
      svg.classList.remove('donut-crossfade');
      void svg.offsetWidth;
      svg.classList.add('donut-crossfade');
    }

    // v35: 650ms silky speedometer rolling counters for center Expense & Budget Left/Over / Avg
    if (!state.selectedCategory && !state.donutCenterFlipped) {
      animateCounter($('donut-val-expense'), 'donutExpense', data.periodExpense, formatINR, 650);
      const subEl = $('donut-val-sub');
      if (subEl) {
        const snap = computePeriodSnapshot(data);
        const isMonthOrYear = snap.isMonth || snap.isYear;
        const stats = (isMonthOrYear && state.settings.budgetMode) ? computeCompletedMonthsStats() : null;
        const effMonthly = stats ? getEffectiveMonthlyBudget(stats) : 0;
        const effBudget = snap.isYear ? effMonthly * 12 : effMonthly;
        if (isMonthOrYear && state.settings.budgetMode && effBudget > 0) {
          const rem = effBudget - snap.expense;
          animateCounter(subEl, 'donutSub', Math.abs(rem), (v) => `${rem >= 0 ? 'Left' : 'Over'} ${formatINR(v)}`, 650);
        } else {
          animateCounter(subEl, 'donutSub', snap.dailyAvg, (v) => `Avg ${formatINR(v)}/d`, 650);
        }
      }
    }

    // Pre-render adjacent prev & next period slides (block next when futureRecords is OFF at current period)
    const canSwipe = ['day', 'week', 'month', 'year', 'date'].includes(state.periodType);
    const allowPrev = canShiftBackward();
    const allowNext = canShiftForward();
    const prevSlide = $('donut-slide-prev');
    const nextSlide = $('donut-slide-next');
    if (canSwipe && prevSlide && nextSlide) {
      prevSlide.innerHTML = allowPrev
        ? `<svg class="donut-svg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet" shape-rendering="geometricPrecision">${buildDonutMarkup(getDataForOffset(-1), false)}</svg>`
        : '';
      nextSlide.innerHTML = allowNext
        ? `<svg class="donut-svg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet" shape-rendering="geometricPrecision">${buildDonutMarkup(getDataForOffset(1), false)}</svg>`
        : '';
    } else if (prevSlide && nextSlide) {
      prevSlide.innerHTML = '';
      nextSlide.innerHTML = '';
    }

    svg.querySelectorAll('.cat-node').forEach((node) => {
      const catId = node.getAttribute('data-cat');
      let pressTimer = null;
      let startX = 0;
      let startY = 0;
      const clearPress = () => {
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
      };

      node.addEventListener('contextmenu', (e) => e.preventDefault());
      node.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        clearPress();
        startX = e.clientX;
        startY = e.clientY;
        pressTimer = setTimeout(() => {
          pressTimer = null;
          state.lastLongPressAt = Date.now();
          hapticTap(15);
          state.selectedCategory = catId;
          state.donutCenterFlipped = false;
          renderDonutChart(data);

          // v32: Glassmorphic Long-Press Tooltip (Category • ₹X (Avg ₹Y/mo))
          const stats = computeCompletedMonthsStats();
          if (catId === '__others_grouped__') {
            const ids = state.othersCatIds || [];
            const curSpend = ids.reduce((s, id) => s + (data.categoryTotals[id] || 0), 0);
            const avgSum = stats.completedMonthCount > 0
              ? Math.round(ids.reduce((s, id) => s + (stats.catCompletedTotals[id] || 0), 0) / stats.completedMonthCount)
              : 0;
            showDonutTooltip(`Others • ${formatINR(curSpend)} (Avg ${formatINR(avgSum)}/mo)`);
          } else {
            const cat = getCategory('expense', catId);
            const curSpend = data.categoryTotals[catId] || 0;
            const avgMo = stats.completedMonthCount > 0
              ? Math.round((stats.catCompletedTotals[catId] || 0) / stats.completedMonthCount)
              : 0;
            showDonutTooltip(`${cat.name} • ${formatINR(curSpend)} (Avg ${formatINR(avgMo)}/mo)`);
          }
        }, 350);
      });
      node.addEventListener('pointermove', (e) => {
        if (!pressTimer) return;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
          clearPress();
        }
      });
      node.addEventListener('pointerup', clearPress);
      node.addEventListener('pointercancel', clearPress);
      node.addEventListener('pointerleave', clearPress);

      node.addEventListener('click', (e) => {
        if (Date.now() - state.lastLongPressAt < 600) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        hideDonutTooltip();
        if (catId === '__others_grouped__') {
          state.selectedCategory = null;
          state.categoryFilter = '__others_grouped__';
          state.view = 'list';
          pushUiState('list');
          render();
        } else {
          openTransactionModal('expense', catId);
        }
      });
    });

    const centerFlipEl = svg.querySelector('.donut-center-flip-zone');
    if (centerFlipEl) {
      centerFlipEl.addEventListener('click', (e) => {
        e.stopPropagation();
        hapticTap(10);
        hideDonutTooltip();
        state.donutCenterFlipped = !state.donutCenterFlipped;
        state.donutCrossfadeNext = true;
        renderDonutChart(data);
      });
    }

    svg.onclick = (e) => {
      if (e.target.closest('.cat-node, .donut-slice, .donut-center-preview, .donut-center-flip-zone')) return;
      hideDonutTooltip();
      if (!state.selectedCategory) return;
      state.selectedCategory = null;
      renderDonutChart(data);
    };

    svg.querySelectorAll('.donut-slice').forEach((slice) => {
      slice.addEventListener('click', () => {
        const catId = slice.getAttribute('data-cat');
        hideDonutTooltip();
        state.selectedCategory = state.selectedCategory === catId ? null : catId;
        state.donutCenterFlipped = false;
        renderDonutChart(data);
      });
    });

    const previewEl = svg.querySelector('.donut-center-preview');
    if (previewEl) {
      previewEl.addEventListener('click', () => {
        const catId = previewEl.getAttribute('data-preview-cat');
        hideDonutTooltip();
        state.selectedCategory = null;
        state.categoryFilter = catId;
        state.view = 'list';
        pushUiState('list');
        render();
      });
    }
  }

  const SORT_ICON_DATE = '<line x1="5" y1="4" x2="5" y2="20"/><polyline points="2 17 5 20 8 17"/><rect x="11" y="5" width="10" height="14" rx="2"/><line x1="11" y1="10" x2="21" y2="10"/><line x1="14" y1="3" x2="14" y2="6"/><line x1="18" y1="3" x2="18" y2="6"/>';
  const SORT_ICON_CAT = '<line x1="5" y1="4" x2="5" y2="20"/><polyline points="2 17 5 20 8 17"/><path d="M21 13.5l-5.2 5.2a1.6 1.6 0 0 1-2.2 0l-4.2-4.2V8.5h6l5.6 5.6z"/><circle cx="12.5" cy="11.5" r=".9"/>';
  const SORT_ICON_AMOUNT = '<line x1="5" y1="4" x2="5" y2="20"/><polyline points="2 17 5 20 8 17"/><line x1="11" y1="7" x2="21" y2="7"/><line x1="11" y1="12" x2="18" y2="12"/><line x1="11" y1="17" x2="15" y2="17"/>';
  const CARRY_OVER_SVG = '<path d="M4 17v-1a6 6 0 0 1 6-6h4V6.5l6.5 6L14 18.5V15h-4a3 3 0 0 0-3 3v.5"/>';

  function buildTopSpendsListMarkup(items) {
    const filtered = items.slice().sort((a, b) => {
      const diff = (Number(b.amount) || 0) - (Number(a.amount) || 0);
      if (diff !== 0) return diff;
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    if (filtered.length === 0) {
      return `
        <div class="empty-state">
          No transactions found for this period.<br/>
          Tap <strong>+</strong> or <strong>−</strong> below to add one.
        </div>
      `;
    }
    return filtered.map((tx) => {
      const cat = getCategory(tx.type, tx.category);
      const noteText = tx.type === 'transfer'
        ? `${ACCOUNT_LABELS[tx.fromAccount] || ''} → ${ACCOUNT_LABELS[tx.toAccount] || ''}${tx.note ? ' • ' + tx.note : ''}`
        : (tx.note || '');
      const amtPrefix = tx.type === 'income' ? '+' : '';
      const d = parseISODate(tx.date);
      const shortDate = `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
      return `
        <div class="tx-row-wrap">
          <button type="button" class="tx-item" data-id="${tx.id}">
            <div class="tx-item-left">
              <span class="tx-dot ${tx.type}"></span>
              <div class="tx-info">
                <div class="tx-cat">${escapeHTML(cat.name)}<span class="tx-top-date-badge">${shortDate}</span></div>
                ${noteText ? `<div class="tx-note">${escapeHTML(noteText)}</div>` : ''}
              </div>
            </div>
            <div class="tx-amount-col">
              <div class="tx-amount ${tx.type}">${amtPrefix}${formatINR(tx.amount)}</div>
            </div>
          </button>
        </div>
      `;
    }).join('');
  }

  function buildCategoryWiseListMarkup(items) {
    if (items.length === 0) {
      return `
        <div class="empty-state">
          No expenses found for this period.<br/>
          Tap <strong>+</strong> below to add one.
        </div>
      `;
    }

    // Pure Expense Mode: group expenses by category (highest -> lowest)
    const map = {};
    for (const tx of items) {
      if (tx.type !== 'expense') continue;
      const key = `expense::${tx.category}`;
      if (!map[key]) {
        map[key] = { key, type: 'expense', category: tx.category, total: 0, items: [] };
      }
      map[key].total += Number(tx.amount) || 0;
      map[key].items.push(tx);
    }

    const ordered = Object.values(map).sort((a, b) => b.total - a.total);
    if (ordered.length === 0) {
      return `<div class="empty-state">No expenses for this period.</div>`;
    }

    const isMonth = state.periodType === 'month';
    const isYear = state.periodType === 'year';
    const showCatBudgets = (isMonth || isYear) && !!state.settings.budgetMode;
    const budgetMult = isYear ? 12 : 1;
    const completedStats = showCatBudgets ? computeCompletedMonthsStats() : null;

    return ordered.map((g) => {
      const cat = getCategory(g.type, g.category);
      const isExpanded = state.expandedCats.has(g.key);
      let miniBudgetHtml = '';
      if (showCatBudgets && g.type === 'expense') {
        const effLimit = getEffectiveCategoryBudget(g.category, completedStats).limit * budgetMult;
        if (effLimit > 0) {
          const pct = Math.round((g.total / effLimit) * 100);
          const fillPct = Math.min(100, Math.max(0, pct));
          const isOver = g.total > effLimit;
          miniBudgetHtml = `
            <div class="cat-budget-mini">
              <div class="cat-budget-mini-track">
                <div class="cat-budget-mini-fill${isOver ? ' over' : ''}" style="width:${fillPct}%"></div>
              </div>
              <div class="cat-budget-mini-label${isOver ? ' over' : ''}">${formatINR(g.total)} / ${formatINR(effLimit)} (${pct}%)</div>
            </div>
          `;
        }
      }
      // Upgrade 2: In Year & All views, sort expanded category transactions by amount DESC
      const sortByAmtDesc = state.periodType === 'year' || state.periodType === 'all';
      const sortedItems = g.items.slice().sort((a, b) => {
        if (sortByAmtDesc) {
          const diff = (Number(b.amount) || 0) - (Number(a.amount) || 0);
          if (diff !== 0) return diff;
        }
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

      const rowsHtml = sortedItems.map((tx) => {
        const amtPrefix = tx.type === 'income' ? '+' : '';
        return `
          <div class="tx-row-wrap">
            <button type="button" class="tx-item" data-id="${tx.id}">
              <div class="tx-item-left">
                <span class="tx-dot ${tx.type}"></span>
                <div class="tx-info">
                  <div class="tx-cat">${formatReadableDate(tx.date, true)}</div>
                  ${tx.note ? `<div class="tx-note">${escapeHTML(tx.note)}</div>` : ''}
                </div>
              </div>
              <div class="tx-amount-col">
                <div class="tx-amount ${tx.type}">${amtPrefix}${formatINR(tx.amount)}</div>
              </div>
            </button>
          </div>
        `;
      }).join('');

      return `
        <div class="date-group cat-mode-group ${isExpanded ? '' : 'collapsed'}" data-cat-group="${escapeHTML(g.key)}">
          <button type="button" class="cat-group-header" data-toggle-cat="${escapeHTML(g.key)}">
            <div class="cat-group-left">
              <svg class="chevron cat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
              <span class="cat-group-icon">
                <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="${cat.color}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">
                  ${cat.svg}
                </svg>
              </span>
              <span class="cat-group-name">${escapeHTML(cat.name)}</span>
              <span class="count-badge">${g.items.length}</span>
            </div>
            <span class="cat-group-total ${g.type}">${formatINR(g.total)}</span>
          </button>
          ${miniBudgetHtml}
          <div class="date-group-items"><div class="date-group-items-inner">${rowsHtml}</div></div>
        </div>
      `;
    }).join('');
  }

  function buildTransactionListMarkup(items, carryOver = 0) {
    if (state.listMode === 'category') {
      return buildCategoryWiseListMarkup(items, carryOver);
    }
    if (state.listMode === 'amount') {
      return buildTopSpendsListMarkup(items);
    }
    if (items.length === 0) {
      return `
        <div class="empty-state">
          No transactions found for this period.<br/>
          Tap <strong>+</strong> or <strong>−</strong> below to add one.
        </div>
      `;
    }

    const groups = {};
    for (const tx of items) {
      if (!groups[tx.date]) groups[tx.date] = [];
      groups[tx.date].push(tx);
    }

    const sortedDates = Object.keys(groups).sort((a, b) =>
      state.sortDesc ? b.localeCompare(a) : a.localeCompare(b)
    );

    return sortedDates.map((dateStr) => {
      const dayItems = groups[dateStr].sort((a, b) => {
        const diff = (Number(b.amount) || 0) - (Number(a.amount) || 0);
        if (diff !== 0) return diff;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
      let dayNet = 0;
      for (const tx of dayItems) {
        if (tx.type === 'income') dayNet += Number(tx.amount) || 0;
        else if (tx.type === 'expense') dayNet -= Number(tx.amount) || 0;
      }

      const isCollapsed = state.collapsedDates.has(dateStr);
      const totalClass = dayNet >= 0 ? 'income' : 'expense';
      const displayTotal = formatINR(Math.abs(dayNet));

      const rowsHtml = dayItems.map((tx) => {
        const cat = getCategory(tx.type, tx.category);
        const noteText = tx.type === 'transfer'
          ? `${ACCOUNT_LABELS[tx.fromAccount] || ''} → ${ACCOUNT_LABELS[tx.toAccount] || ''}${tx.note ? ' • ' + tx.note : ''}`
          : (tx.note || '');
        const amtPrefix = tx.type === 'income' ? '+' : '';
        return `
          <div class="tx-row-wrap">
            <button type="button" class="tx-item" data-id="${tx.id}">
              <div class="tx-item-left">
                <span class="tx-dot ${tx.type}"></span>
                <div class="tx-info">
                  <div class="tx-cat">${escapeHTML(cat.name)}</div>
                  ${noteText ? `<div class="tx-note">${escapeHTML(noteText)}</div>` : ''}
                </div>
              </div>
              <div class="tx-amount-col">
                <div class="tx-amount ${tx.type}">${amtPrefix}${formatINR(tx.amount)}</div>
              </div>
            </button>
          </div>
        `;
      }).join('');

      return `
        <div class="date-group ${isCollapsed ? 'collapsed' : ''}" data-date="${dateStr}">
          <button type="button" class="date-group-header" data-toggle-date="${dateStr}" data-date="${dateStr}">
            <div class="date-header-left">
              <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="18 15 12 9 6 15" />
              </svg>
              <span class="date-title">${formatReadableDate(dateStr)}</span>
              <span class="count-badge">${dayItems.length}</span>
            </div>
            <span class="date-total ${totalClass}">${dayNet > 0 ? '+' : ''}${displayTotal}</span>
          </button>
          <div class="date-group-items"><div class="date-group-items-inner">${rowsHtml}</div></div>
        </div>
      `;
    }).join('');
  }

  function renderSearchSummary(items) {
    const bar = $('search-summary-bar');
    if (!bar) return;
    const q = state.searchQuery.trim();
    if (!q) {
      bar.classList.add('hidden');
      bar.textContent = '';
      return;
    }
    const expItems = items.filter((tx) => tx.type === 'expense');
    const expenseSum = expItems.reduce((s, tx) => s + (Number(tx.amount) || 0), 0);
    const label = expItems.length === 1 ? 'entry' : 'entries';
    bar.textContent = `${expItems.length} ${label} • Spent ${formatINR(expenseSum)}`;
    bar.setAttribute('data-net', String(expenseSum));
    bar.classList.remove('hidden');
  }

  function formatCompactINR(num) {
    const v = Math.abs(Math.round(Number(num) || 0));
    if (v >= 100000) return '₹' + (v / 100000).toFixed(v >= 1000000 ? 0 : 1).replace(/\.0$/, '') + 'L';
    if (v >= 1000) return '₹' + (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k';
    return '₹' + v;
  }

  function renderCalendarView() {
    const cal = $('calendar-view');
    const stage = $('list-swipe-stage');
    if (!cal || !stage) return;
    cal.classList.toggle('hidden', !state.showCalendar);
    stage.classList.toggle('hidden', state.showCalendar);
    $('btn-calendar-toggle').classList.toggle('active', state.showCalendar);
    if (!state.showCalendar) return;

    const year = state.anchorDate.getFullYear();
    const month = state.anchorDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
    const todayISO = getTodayISO();
    const allowFuture = !!state.settings.futureRecords;
    const acc = state.account;

    // Historical per-day average expense across ALL active spending days up to today
    const allDailyTotals = {};
    const dailyExp = {};
    for (const tx of getActiveTransactions()) {
      if (tx.type !== 'expense') continue;
      if (acc !== 'all' && tx.account !== acc) continue;
      const amt = Number(tx.amount) || 0;
      if (amt <= 0) continue;
      if (tx.date <= todayISO) {
        allDailyTotals[tx.date] = (allDailyTotals[tx.date] || 0) + amt;
      }
      if (!allowFuture && tx.date > todayISO) continue;
      const d = parseISODate(tx.date);
      if (d.getFullYear() !== year || d.getMonth() !== month) continue;
      const day = d.getDate();
      dailyExp[day] = (dailyExp[day] || 0) + amt;
    }

    const spendingDaysCount = Object.keys(allDailyTotals).length;
    const totalAllExpenses = Object.values(allDailyTotals).reduce((s, v) => s + v, 0);
    const avgDailySpend = spendingDaysCount > 0 ? (totalAllExpenses / spendingDaysCount) : 0;

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push('<div class="cal-cell cal-empty"></div>');
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const spend = dailyExp[day] || 0;
      const isFuture = !allowFuture && iso > todayISO;
      const isToday = iso === todayISO;
      let heatClass = 'cal-zero';
      if (spend > 0) {
        if (avgDailySpend <= 0) {
          heatClass = 'cal-mid';
        } else if (spend < avgDailySpend * 0.70) {
          heatClass = 'cal-low';
        } else if (spend <= avgDailySpend * 1.30) {
          heatClass = 'cal-mid';
        } else {
          heatClass = 'cal-high';
        }
      }
      cells.push(`
        <button type="button" class="cal-cell cal-day ${heatClass}${isToday ? ' is-today' : ''}${isFuture ? ' cal-future' : ''}" data-cal-date="${iso}" ${isFuture ? 'disabled' : ''}>
          <span class="cal-day-num">${day}</span>
          ${spend > 0 ? `<span class="cal-day-amt">${formatCompactINR(spend)}</span>` : ''}
        </button>
      `);
    }

    cal.innerHTML = `
      <div class="cal-title-row">
        <span class="cal-month-title">${MONTH_NAMES[month]} ${year}</span>
        <span class="cal-legend">
          <i class="cal-low" title="Below avg (-30%)"></i>
          <i class="cal-mid" title="Around avg (±30%)"></i>
          <i class="cal-high" title="Above avg (+30%)"></i>
          <span class="cal-avg-label">Avg ${formatINR(Math.round(avgDailySpend))}/day</span>
        </span>
      </div>
      <div class="cal-weekdays">${weekdays.map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="cal-grid">${cells.join('')}</div>
    `;

    cal.querySelectorAll('.cal-day:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iso = btn.getAttribute('data-cal-date');
        // Bug 2 fix: update anchorDate + periodType='date' so Day/Week/Month/Year/All never mask tapped date
        state.anchorDate = parseISODate(iso);
        state.periodType = 'date';
        state.activeDateFilter = iso;
        state.showCalendar = false;
        state.listMode = 'date';
        state.view = 'list';
        const calIdx = state.uiStack.lastIndexOf('calendar');
        if (calIdx !== -1 && history.state && history.state.mkh === 'calendar') {
          state.uiStack[calIdx] = 'date-filter';
          try { history.replaceState({ mkh: 'date-filter', ts: Date.now() }, ''); } catch (_) {}
        } else if (!state.uiStack.includes('date-filter')) {
          pushUiState('date-filter');
        }
        render();
      });
    });
  }

  // -------------------- v25: Date-Wise Long-Press Drag & Drop + Quick Date Strip --------------------
  function formatShortDateLabel(iso) {
    const d = parseISODate(iso);
    return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
  }

  function buildQuickDateStrip(sourceDateISO) {
    const strip = $('quick-date-strip');
    if (!strip) return;
    const srcDate = parseISODate(sourceDateISO);
    const year = srcDate.getFullYear();
    const month = srcDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = getTodayISO();
    const allowFuture = !!state.settings.futureRecords;
    const dowNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const pills = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dow = dowNames[new Date(year, month, day).getDay()];
      const isSource = iso === sourceDateISO;
      const isDisabled = !allowFuture && iso > todayISO;
      pills.push(`
        <button type="button" class="quick-date-pill${isSource ? ' is-source' : ''}${isDisabled ? ' is-disabled' : ''}" data-date="${iso}" ${isDisabled ? 'disabled' : ''}>
          <span class="qd-day">${day}</span>
          <span class="qd-dow">${dow}</span>
        </button>
      `);
    }
    strip.innerHTML = pills.join('');
    strip.classList.remove('hidden');

    // Center source date pill horizontally inside the strip
    const srcPill = strip.querySelector(`.quick-date-pill[data-date="${sourceDateISO}"]`);
    if (srcPill) {
      const targetScroll = srcPill.offsetLeft - (strip.clientWidth / 2) + (srcPill.offsetWidth / 2);
      strip.scrollLeft = Math.max(0, targetScroll);
    }
  }

  function clearDropHighlights() {
    document.querySelectorAll('.drop-target-active').forEach((el) => el.classList.remove('drop-target-active'));
  }

  function updateDragGhostPosition(clientX, clientY) {
    const ghost = $('tx-drag-ghost');
    if (!ghost) return;
    const gw = ghost.offsetWidth || 220;
    const x = Math.max(10, Math.min(window.innerWidth - gw - 10, clientX - gw / 2));
    const y = Math.max(8, clientY - 72);
    ghost.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  function getValidDropTarget(clientX, clientY) {
    const hit = document.elementFromPoint(clientX, clientY);
    if (!hit) return null;
    const pill = hit.closest('.quick-date-pill');
    if (pill && !pill.classList.contains('is-disabled') && !pill.disabled) {
      return { el: pill, date: pill.getAttribute('data-date') };
    }
    const hdr = hit.closest('.date-group-header[data-date]');
    if (hdr) {
      return { el: hdr, date: hdr.getAttribute('data-date') };
    }
    return null;
  }

  function cancelActiveDrag(fromPop = false) {
    const drag = state.draggingTx;
    if (!drag) return;
    state.draggingTx = null;
    state.lastDragAt = Date.now();
    if (drag.sourceEl) drag.sourceEl.classList.remove('dragging-source');
    const slide = $('list-slide-curr');
    if (slide) slide.style.overflowY = '';
    const ghost = $('tx-drag-ghost');
    if (ghost) {
      ghost.classList.add('hidden');
      ghost.innerHTML = '';
      ghost.style.transform = 'translate3d(-9999px, -9999px, 0)';
    }
    const strip = $('quick-date-strip');
    if (strip) {
      strip.classList.add('hidden');
      strip.innerHTML = '';
    }
    clearDropHighlights();
    if (!fromPop && drag.pushedHistory) {
      popUiState('tx-drag');
    }
  }

  async function moveTransactionToDate(txId, targetDate) {
    const tx = state.transactions.find((t) => t.id === txId && !t.deletedAt);
    if (!tx || !targetDate || targetDate === tx.date) return;
    if (!state.settings.futureRecords && targetDate > getTodayISO()) return;
    const oldDate = tx.date;
    tx.date = targetDate;
    await dbPut(STORE_TX, tx);
    render();
    showToast(`Moved to ${formatShortDateLabel(targetDate)}`, 'UNDO', async () => {
      tx.date = oldDate;
      await dbPut(STORE_TX, tx);
      render();
      showToast(`Restored to ${formatShortDateLabel(oldDate)}`);
      queueSync();
    });
    queueSync();
  }

  function startTxDrag(tx, sourceEl, clientX, clientY) {
    if (state.draggingTx) cancelActiveDrag(false);
    if (navigator.vibrate) {
      try { navigator.vibrate(15); } catch (_) {}
    }
    state.lastDragAt = Date.now();
    const cat = getCategory(tx.type, tx.category);
    const noteText = tx.type === 'transfer'
      ? `${ACCOUNT_LABELS[tx.fromAccount] || ''} → ${ACCOUNT_LABELS[tx.toAccount] || ''}${tx.note ? ' • ' + tx.note : ''}`
      : (tx.note || '');
    const amtPrefix = tx.type === 'income' ? '+' : '';

    const ghost = $('tx-drag-ghost');
    if (ghost) {
      ghost.innerHTML = `
        <div class="tx-drag-ghost-info">
          <div class="tx-drag-ghost-cat">${escapeHTML(cat.name)}</div>
          ${noteText ? `<div class="tx-drag-ghost-note">${escapeHTML(noteText)}</div>` : ''}
        </div>
        <div class="tx-drag-ghost-amt ${tx.type}">${amtPrefix}${formatINR(tx.amount)}</div>
      `;
      ghost.classList.remove('hidden');
      updateDragGhostPosition(clientX, clientY);
    }

    sourceEl.classList.add('dragging-source');
    const slide = $('list-slide-curr');
    if (slide) slide.style.overflowY = 'hidden';

    buildQuickDateStrip(tx.date);
    state.draggingTx = {
      txId: tx.id,
      oldDate: tx.date,
      sourceEl,
      hoverDate: null,
      pushedHistory: true
    };
    pushUiState('tx-drag');
  }

  function bindGlobalTxDragListeners() {
    window.addEventListener('pointermove', (e) => {
      const drag = state.draggingTx;
      if (!drag) return;
      updateDragGhostPosition(e.clientX, e.clientY);

      // Edge auto-scroll on Quick Date Strip when hovering within 36px of edges
      const strip = $('quick-date-strip');
      if (strip && !strip.classList.contains('hidden')) {
        const sr = strip.getBoundingClientRect();
        if (e.clientY >= sr.top - 28 && e.clientY <= sr.bottom + 28) {
          if (e.clientX < sr.left + 36) strip.scrollLeft -= 12;
          else if (e.clientX > sr.right - 36) strip.scrollLeft += 12;
        }
      }

      clearDropHighlights();
      const target = getValidDropTarget(e.clientX, e.clientY);
      if (target && target.date) {
        target.el.classList.add('drop-target-active');
        drag.hoverDate = target.date;
      } else {
        drag.hoverDate = null;
      }
    });

    const finishDrag = (e, cancelled) => {
      const drag = state.draggingTx;
      if (!drag) return;
      let dropDate = null;
      if (!cancelled) {
        const target = e && typeof e.clientX === 'number'
          ? getValidDropTarget(e.clientX, e.clientY)
          : null;
        dropDate = (target && target.date) ? target.date : drag.hoverDate;
      }
      const txId = drag.txId;
      const oldDate = drag.oldDate;
      cancelActiveDrag(false);
      if (!cancelled && dropDate && dropDate !== oldDate) {
        moveTransactionToDate(txId, dropDate);
      }
    };

    window.addEventListener('pointerup', (e) => finishDrag(e, false));
    window.addEventListener('pointercancel', (e) => finishDrag(e, true));

    // Lock scroll ONLY while actively dragging (zero overhead during normal scrolling)
    window.addEventListener('touchmove', (e) => {
      if (state.draggingTx) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  function renderTransactionList(items, carryOver = 0) {
    renderSearchSummary(items);
    renderCalendarView();
    const container = $('transaction-groups');
    container.innerHTML = buildTransactionListMarkup(items, carryOver);

    const sortSvg = $('sort-toggle-svg');
    const sortBtn = $('btn-sort-toggle');
    if (sortSvg) {
      sortSvg.innerHTML = state.listMode === 'category'
        ? SORT_ICON_CAT
        : (state.listMode === 'amount' ? SORT_ICON_AMOUNT : SORT_ICON_DATE);
    }
    if (sortBtn) {
      const modeLabel = state.listMode === 'category'
        ? 'Sort: Category-wise (tap for Top Spends)'
        : (state.listMode === 'amount'
          ? 'Sort: Top Spends (tap for Date-wise)'
          : 'Sort: Date-wise (tap for Category-wise)');
      sortBtn.setAttribute('aria-label', modeLabel);
      sortBtn.setAttribute('title', modeLabel);
    }

    // Pre-render prev & next period slides for smooth 60fps swipe in List View!
    const canSwipe = ['day', 'week', 'month', 'year', 'date'].includes(state.periodType);
    const allowNext = canShiftForward();
    const prevSlide = $('list-slide-prev');
    const nextSlide = $('list-slide-next');
    if (canSwipe && prevSlide && nextSlide) {
      const prevData = getDataForOffset(-1);
      prevSlide.innerHTML = `<div class="transaction-groups">${buildTransactionListMarkup(prevData.listItems, prevData.carryOver)}</div>`;
      if (allowNext) {
        const nextData = getDataForOffset(1);
        nextSlide.innerHTML = `<div class="transaction-groups">${buildTransactionListMarkup(nextData.listItems, nextData.carryOver)}</div>`;
      } else {
        nextSlide.innerHTML = '';
      }
    } else if (prevSlide && nextSlide) {
      prevSlide.innerHTML = '';
      nextSlide.innerHTML = '';
    }

    container.querySelectorAll('[data-toggle-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.getAttribute('data-toggle-date');
        if (state.collapsedDates.has(d)) state.collapsedDates.delete(d);
        else state.collapsedDates.add(d);
        btn.parentElement.classList.toggle('collapsed');
      });
    });

    container.querySelectorAll('[data-toggle-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-toggle-cat');
        if (state.expandedCats.has(k)) state.expandedCats.delete(k);
        else state.expandedCats.add(k);
        btn.parentElement.classList.toggle('collapsed');
      });
    });

    container.querySelectorAll('.tx-item').forEach((btn) => {
      let lpTimer = null;
      let startX = 0;
      let startY = 0;
      const cancelLp = () => {
        if (lpTimer) {
          clearTimeout(lpTimer);
          lpTimer = null;
        }
      };

      // Strictly scope long-press drag & drop to Date-wise list rows (NOT Category-wise mode)
      if (state.listMode === 'date') {
        btn.addEventListener('contextmenu', (e) => {
          if (state.draggingTx) e.preventDefault();
        });
        btn.addEventListener('pointerdown', (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          const tx = state.transactions.find((t) => t.id === btn.getAttribute('data-id') && !t.deletedAt);
          if (!tx) return;
          startX = e.clientX;
          startY = e.clientY;
          cancelLp();
          lpTimer = setTimeout(() => {
            lpTimer = null;
            startTxDrag(tx, btn, startX, startY);
          }, 380);
        });
        btn.addEventListener('pointermove', (e) => {
          if (!lpTimer) return;
          if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
            cancelLp();
          }
        });
        btn.addEventListener('pointerup', cancelLp);
        btn.addEventListener('pointercancel', cancelLp);
        btn.addEventListener('pointerleave', (e) => {
          if (e.pointerType === 'mouse') cancelLp();
        });
      }

      btn.addEventListener('click', (e) => {
        if (Date.now() - state.lastDragAt < 600) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const tx = state.transactions.find((t) => t.id === btn.getAttribute('data-id'));
        if (!tx) return;
        // Upgrade 2: Smart PIN Guard
        // - Delete (incl. transfer bin confirmation): ALWAYS require PIN
        // - Edit: 30-day grace window (daysOld <= 30, incl. future) skips PIN; > 30 days requires PIN
        if (tx.type === 'transfer') {
          requirePasscode(() => {
            showConfirmModal(
              'Move Transfer to Recycle Bin?',
              `${formatINR(tx.amount)} (${ACCOUNT_LABELS[tx.fromAccount]} → ${ACCOUNT_LABELS[tx.toAccount]})`,
              'Move to Bin',
              () => softDeleteTransaction(tx.id)
            );
          }, 'Enter PIN to delete transfer');
        } else if (getDaysOldFromToday(tx.date) > 30) {
          requirePasscode(() => openEditTransactionModal(tx), 'Enter PIN to edit (>30 days old)');
        } else {
          openEditTransactionModal(tx);
        }
      });
    });
  }

  function render() {
    applyTheme();
    if (!['day', 'week', 'month', 'year', 'all', 'interval', 'date'].includes(state.periodType)) {
      state.periodType = 'month';
    }
    clampAnchorToCurrentIfNeeded();
    const data = getFilteredData();

    // Silently locked to single combined view in v30 (guards removed header subtitle & drawer selector)
    state.account = 'all';
    const subEl = $('active-account-subtitle');
    if (subEl) subEl.textContent = ACCOUNT_LABELS[state.account] || 'All accounts';
    const accSelEl = $('account-selector');
    if (accSelEl) accSelEl.value = state.account;

    document.querySelectorAll('.period-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-period') === state.periodType);
    });

    renderPeriodStrip(data.start, data.end);
    renderBudgetBar(data.periodExpense);

    const chip = $('active-filter-chip');
    if (state.activeDateFilter) {
      $('active-filter-text').textContent = `Date: ${formatReadableDate(state.activeDateFilter, true)}`;
      chip.classList.remove('hidden');
    } else if (state.categoryFilter) {
      const label = state.categoryFilter === '__others_grouped__'
        ? 'Others'
        : getCategory('expense', state.categoryFilter).name;
      $('active-filter-text').textContent = `Filtered: ${label}`;
      chip.classList.remove('hidden');
    } else {
      chip.classList.add('hidden');
    }

    const spentFmt = (v) => `Spent ${formatINR(v)}`;
    const balMainEl = $('btn-balance');
    const balTopEl = $('btn-balance-top');
    if (balMainEl) {
      animateCounter(balMainEl, 'balanceMain', data.periodExpense, spentFmt, 240);
      balMainEl.classList.add('expense-pill');
      balMainEl.classList.remove('negative');
    }
    if (balTopEl) {
      animateCounter(balTopEl, 'balanceTop', data.periodExpense, spentFmt, 240);
      balTopEl.classList.add('expense-pill');
      balTopEl.classList.remove('negative');
    }

    const isChart = state.view === 'chart';
    $('chart-view').classList.toggle('active', isChart);
    $('list-view').classList.toggle('active', !isChart);
    const balRowEl = $('balance-row');
    if (balRowEl) balRowEl.classList.toggle('hidden', !isChart);

    if (isChart) renderDonutChart(data);
    else renderTransactionList(data.listItems, data.carryOver);

    syncSettingsUI();
    syncBottomNav();
  }

  function syncSettingsUI() {
    const carryEl = $('setting-carry-over');
    if (carryEl) carryEl.checked = !!state.settings.carryOver;
    $('setting-budget-mode').checked = !!state.settings.budgetMode;
    $('budget-amount-row').classList.toggle('hidden', !state.settings.budgetMode);
    const catBudgetRow = $('row-category-budgets');
    if (catBudgetRow) catBudgetRow.classList.toggle('hidden', !state.settings.budgetMode);
    const stats = computeCompletedMonthsStats();
    const isAuto = !!state.settings.autoMonthlyBudget;
    const autoBtn = $('btn-use-auto-budget');
    if (autoBtn) {
      autoBtn.classList.toggle('active', isAuto);
      autoBtn.textContent = isAuto ? 'Auto Avg' : 'Use Auto Avg';
    }
    const descEl = $('budget-amount-desc');
    if (descEl) {
      if (isAuto) {
        descEl.textContent = stats.completedMonthCount > 0
          ? `Auto: avg of ${stats.completedMonthCount} completed month${stats.completedMonthCount === 1 ? '' : 's'}`
          : 'Auto: default (no completed months yet)';
      } else {
        descEl.textContent = 'Custom monthly limit (tap Use Auto Avg to reset)';
      }
    }
    $('setting-budget-amount').value = isAuto
      ? (stats.completedMonthCount > 0 ? stats.autoMonthlyBudget : (state.settings.budgetAmount || ''))
      : (state.settings.budgetAmount || '');
    const customCount = Object.values(state.settings.categoryBudgets || {}).filter((v) => Number(v) > 0).length;
    const catDesc = $('cat-budgets-desc');
    if (catDesc) {
      catDesc.textContent = customCount > 0
        ? `${customCount} custom cap${customCount === 1 ? '' : 's'} • others use Auto Avg`
        : 'Auto monthly limits per category (customizable)';
    }
    $('setting-future-records').checked = !!state.settings.futureRecords;
    $('setting-dark-theme').checked = !!state.settings.darkTheme;
    $('setting-sheets-url').value = state.settings.sheetsUrl || '';
    $('setting-sync-secret').value = state.settings.syncSecret || '';
    $('setting-auto-sync').checked = !!state.settings.autoSync;
    const syncLabelText = state.settings.pendingSync
      ? `Pending sync: ${state.settings.pendingSyncReason || 'Retry needed'}`
      : (state.settings.lastSync ? `Last synced: ${state.settings.lastSync}` : 'Not synced yet');
    $('sync-status-text').textContent = syncLabelText;
    const cloudSub = $('settings-cloud-subtitle');
    if (cloudSub) cloudSub.textContent = syncLabelText;
    $('sync-version-pill').textContent = `Cloud v${state.settings.cloudVersion || 0}`;
    $('sync-device-id-label').textContent = `Device: ${state.deviceId}`;
    $('sync-mirror-status').textContent = `Mirror: ${state.settings.mirrorStatus || 'Unknown'}`;
    renderLiveSheetStatusCard(false);
    $('recycle-count-badge').textContent = String(getDeletedTransactions().length);

    // v30: Recurring Records card summary
    const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules : [];
    const activeRuleCount = rules.filter((r) => r && r.active).length;
    const recPill = $('recurring-active-pill');
    const recDesc = $('recurring-rules-desc');
    if (recPill) recPill.textContent = String(activeRuleCount);
    if (recDesc) {
      if (rules.length === 0) recDesc.textContent = 'No recurring rules yet';
      else recDesc.textContent = `${activeRuleCount} active • ${rules.length - activeRuleCount} paused`;
    }

    // v30: Old Apps Script detection (non-blocking notice when synced against schemaVersion < 30)
    const oldWarn = $('old-script-warning');
    if (oldWarn) {
      const hasUrl = !!(state.settings.sheetsUrl || '').trim();
      const hasSynced = !!state.settings.lastSync || (Number(state.settings.cloudVersion) || 0) > 0;
      const schemaVer = Number(state.settings.sheetSchemaVersion) || 0;
      oldWarn.classList.toggle('hidden', !(hasUrl && hasSynced && schemaVer < SYNC_SCHEMA_VERSION));
    }

    // Smart Pending Sync Banner (Upgrade 3: 48h delay for transient network/offline; immediate for critical)
    const pending = !!state.settings.pendingSync;
    const isCritical = !!state.settings.pendingSyncCritical;
    const since = Number(state.settings.syncPendingSince) || 0;
    const elapsedMs = since > 0 ? Math.max(0, Date.now() - since) : 0;
    const showHomeBanner = pending && (isCritical || elapsedMs >= SYNC_TRANSIENT_WARN_MS);
    $('pending-sync-pill').classList.toggle('hidden', !pending);
    const hdrSyncDot = $('header-sync-dot');
    if (hdrSyncDot) hdrSyncDot.classList.toggle('hidden', !pending);
    $('pending-sync-banner').classList.toggle('hidden', !showHomeBanner);
    if (showHomeBanner) {
      const hrs = Math.floor(elapsedMs / 3600000);
      $('pending-sync-text').textContent = isCritical
        ? `Sync blocked: ${state.settings.pendingSyncReason || 'Check Settings'} — tap to retry`
        : `Unsynced for ${hrs}h (${state.settings.pendingSyncReason || 'offline'}) — tap to retry`;
    }
  }

  // -------------------- Soft Delete (30-Day Recycle Bin + UNDO + Skip Recurring Date) --------------------
  async function softDeleteTransaction(id) {
    const tx = state.transactions.find((t) => t.id === id);
    if (!tx) return;
    tx.deletedAt = Date.now();
    await dbPut(STORE_TX, tx);
    if (tx.recurringRuleId && tx.recurringDate) {
      await markRecurringDateSkipped(tx.recurringRuleId, tx.recurringDate);
    }
    render();
    showToast('Moved to 30-day Recycle Bin', 'UNDO', async () => {
      tx.deletedAt = null;
      await dbPut(STORE_TX, tx);
      if (tx.recurringRuleId && tx.recurringDate) {
        await unskipRecurringDate(tx.recurringRuleId, tx.recurringDate);
      }
      render();
      showToast('Entry restored');
      queueSync();
    });
    queueSync();
  }

  function renderRecycleBinModal() {
    const list = $('recycle-bin-list');
    const deleted = getDeletedTransactions();
    if (deleted.length === 0) {
      list.innerHTML = `<div class="empty-state">Recycle Bin is empty.</div>`;
      return;
    }

    list.innerHTML = deleted.map((tx) => {
      const cat = getCategory(tx.type, tx.category);
      const ageDays = Math.floor((Date.now() - tx.deletedAt) / (24 * 60 * 60 * 1000));
      const daysLeft = Math.max(0, RECYCLE_DAYS - ageDays);
      return `
        <div class="recycle-item">
          <div class="recycle-item-top">
            <div>
              <strong>${escapeHTML(cat.name)}</strong>
              <div class="settings-row-desc">${formatReadableDate(tx.date, true)} &bull; ${escapeHTML(tx.note || 'No note')}</div>
              <div class="settings-row-desc">Auto-removes in ${daysLeft} day${daysLeft === 1 ? '' : 's'}</div>
            </div>
            <strong style="color:${tx.type === 'income' ? 'var(--green)' : 'var(--red)'}">${formatINR(tx.amount)}</strong>
          </div>
          <div class="recycle-item-actions">
            <button type="button" class="btn-secondary small" data-restore-id="${tx.id}">Restore</button>
            <button type="button" class="btn-danger small" data-purge-id="${tx.id}">Delete Forever</button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-restore-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tx = state.transactions.find((t) => t.id === btn.getAttribute('data-restore-id'));
        if (!tx) return;
        tx.deletedAt = null;
        await dbPut(STORE_TX, tx);
        renderRecycleBinModal();
        render();
        showToast('Entry restored from Recycle Bin');
        queueSync();
      });
    });

    list.querySelectorAll('[data-purge-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-purge-id');
        requirePasscode(() => {
          showConfirmModal(
            'Delete Forever?',
            'This entry will be permanently removed from this device and cannot be undone.',
            'Delete Forever',
            async () => {
              const victim = state.transactions.find((t) => t.id === id);
              if (victim && victim.recurringRuleId && victim.recurringDate) {
                await markRecurringDateSkipped(victim.recurringRuleId, victim.recurringDate);
              }
              await dbDelete(STORE_TX, id);
              state.transactions = state.transactions.filter((t) => t.id !== id);
              renderRecycleBinModal();
              render();
              showToast('Permanently deleted');
              queueSync();
            }
          );
        }, 'Enter PIN to delete permanently');
      });
    });
  }

  // -------------------- Safe Arithmetic Evaluator (ZERO eval / Function) --------------------
  function safeEvaluateExpression(raw) {
    const cleaned = String(raw || '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/[^0-9+\-*/.]/g, '');
    if (!cleaned) return 0;

    // Trim any trailing operators/dot so "120+" evaluates safely as 120
    const trimmed = cleaned.replace(/[+\-*/.]+$/, '');
    if (!trimmed) return 0;

    // Tokenize numbers and binary operators
    const tokens = [];
    let i = 0;
    while (i < trimmed.length) {
      const ch = trimmed[i];
      if ((ch === '+' || ch === '-') && (tokens.length === 0 || typeof tokens[tokens.length - 1] === 'string')) {
        // Chained unary signs (e.g., "--5" -> 5, "+-5" -> -5)
        let sign = 1;
        while (i < trimmed.length && (trimmed[i] === '+' || trimmed[i] === '-')) {
          if (trimmed[i] === '-') sign = -sign;
          i++;
        }
        let numStr = '';
        let dotSeen = false;
        while (i < trimmed.length && /[0-9.]/.test(trimmed[i])) {
          if (trimmed[i] === '.') {
            if (dotSeen) { i++; continue; }
            dotSeen = true;
          }
          numStr += trimmed[i++];
        }
        const n = parseFloat(numStr);
        tokens.push(Number.isFinite(n) ? sign * n : 0);
      } else if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let dotSeen = false;
        while (i < trimmed.length && /[0-9.]/.test(trimmed[i])) {
          if (trimmed[i] === '.') {
            if (dotSeen) { i++; continue; }
            dotSeen = true;
          }
          numStr += trimmed[i++];
        }
        const n = parseFloat(numStr);
        tokens.push(Number.isFinite(n) ? n : 0);
      } else if ('+-*/'.includes(ch)) {
        tokens.push(ch);
        i++;
      } else {
        i++;
      }
    }

    if (tokens.length === 0) return 0;
    if (typeof tokens[tokens.length - 1] === 'string') tokens.pop();

    // Pass 1: handle * and /
    const pass1 = [tokens[0]];
    for (let j = 1; j < tokens.length; j += 2) {
      const op = tokens[j];
      const rhs = Number(tokens[j + 1]) || 0;
      if (op === '*' || op === '/') {
        const lhs = Number(pass1.pop()) || 0;
        if (op === '*') pass1.push(lhs * rhs);
        else pass1.push(rhs === 0 ? 0 : lhs / rhs);
      } else {
        pass1.push(op, rhs);
      }
    }

    // Pass 2: handle + and -
    let result = Number(pass1[0]) || 0;
    for (let j = 1; j < pass1.length; j += 2) {
      const op = pass1[j];
      const rhs = Number(pass1[j + 1]) || 0;
      result = op === '+' ? result + rhs : result - rhs;
    }

    if (!Number.isFinite(result)) return 0;
    return Math.round(result * 100) / 100;
  }

  function formatExpressionForDisplay(expr) {
    return String(expr || '0')
      .replace(/\*/g, '×')
      .replace(/\//g, '÷')
      .replace(/-/g, '−');
  }

  function formatFullEntryDate(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return isoStr || '';
    const d = parseISODate(isoStr);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return `${days[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
  }

  // -------------------- v30: Bulletproof Recurring Entry Engine (Local Dates Only) --------------------
  const RECURRING_LABELS = {
    weekly: 'Every week',
    biweekly: 'Every two weeks',
    fourweekly: 'Every four weeks',
    monthly: 'Every month',
    bimonthly: 'Every two months',
    quarterly: 'Every three months',
    semiannual: 'Every six months'
  };

  function addDaysLocalISO(iso, days) {
    const [y, m, d] = String(iso).split('-').map(Number);
    return formatDateISO(new Date(y, m - 1, d + days));
  }

  function addMonthsClampedISO(startISO, monthsOffset, monthMode) {
    const [sy, sm, sd] = String(startISO).split('-').map(Number);
    const totalM = (sm - 1) + monthsOffset;
    const ty = sy + Math.floor(totalM / 12);
    const tm = ((totalM % 12) + 12) % 12;
    const lastDay = new Date(ty, tm + 1, 0).getDate();
    const day = monthMode === 'lastDay' ? lastDay : Math.min(sd, lastDay);
    return `${ty}-${String(tm + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function getRecurringOccurrenceISO(rule, stepIndex) {
    const start = rule.startOn;
    if (!start || !/^\d{4}-\d{2}-\d{2}$/.test(start)) return null;
    if (rule.frequency === 'weekly') return addDaysLocalISO(start, stepIndex * 7);
    if (rule.frequency === 'biweekly') return addDaysLocalISO(start, stepIndex * 14);
    if (rule.frequency === 'fourweekly') return addDaysLocalISO(start, stepIndex * 28);
    if (rule.frequency === 'monthly') return addMonthsClampedISO(start, stepIndex * 1, rule.monthMode);
    if (rule.frequency === 'bimonthly') return addMonthsClampedISO(start, stepIndex * 2, rule.monthMode);
    if (rule.frequency === 'quarterly') return addMonthsClampedISO(start, stepIndex * 3, rule.monthMode);
    if (rule.frequency === 'semiannual') return addMonthsClampedISO(start, stepIndex * 6, rule.monthMode);
    return null;
  }

  function formatRecHeaderDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 'NEVER';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTH_SHORT[m - 1].toUpperCase()} ${y}`;
  }

  function formatRecModeDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 'Same day';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTH_SHORT[m - 1]} ${y}`;
  }

  function getNextDueDateLabel(rule) {
    if (!rule || !rule.active) return 'Paused';
    const todayISO = getTodayISO();
    const skipped = new Set(Array.isArray(rule.skippedDates) ? rule.skippedDates : []);
    for (let step = 0; step < MAX_RECURRING_STEP; step++) {
      const d = getRecurringOccurrenceISO(rule, step);
      if (!d) return '—';
      if (rule.stopOn && d > rule.stopOn) return 'Ended';
      if (d <= todayISO) continue;
      if (rule.lastGeneratedDate && d <= rule.lastGeneratedDate) continue;
      if (skipped.has(d)) continue;
      return formatRecModeDate(d);
    }
    return '—';
  }

  async function markRecurringDateSkipped(ruleId, dateISO) {
    if (!ruleId || !dateISO) return;
    const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules.slice() : [];
    const idx = rules.findIndex((r) => r && r.id === ruleId);
    if (idx === -1) return;
    const rule = { ...rules[idx] };
    const skipped = new Set(Array.isArray(rule.skippedDates) ? rule.skippedDates : []);
    if (!skipped.has(dateISO)) {
      skipped.add(dateISO);
      rule.skippedDates = Array.from(skipped).sort();
      rule.updatedAt = Date.now();
      rules[idx] = rule;
      await saveSetting('recurringRules', rules);
    }
  }

  async function unskipRecurringDate(ruleId, dateISO) {
    if (!ruleId || !dateISO) return;
    const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules.slice() : [];
    const idx = rules.findIndex((r) => r && r.id === ruleId);
    if (idx === -1) return;
    const rule = { ...rules[idx] };
    if (!Array.isArray(rule.skippedDates) || !rule.skippedDates.includes(dateISO)) return;
    rule.skippedDates = rule.skippedDates.filter((d) => d !== dateISO);
    rule.updatedAt = Date.now();
    rules[idx] = rule;
    await saveSetting('recurringRules', rules);
  }

  async function materializeRecurringRules(targetRuleId = null) {
    const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules.slice() : [];
    if (rules.length === 0) return 0;

    const todayISO = getTodayISO();
    const existingKeys = new Set();
    for (const tx of state.transactions) {
      if (tx && tx.recurringRuleId && tx.recurringDate) {
        existingKeys.add(`${tx.recurringRuleId}::${tx.recurringDate}`);
      }
    }

    let createdCount = 0;
    let rulesChanged = false;

    for (let rIdx = 0; rIdx < rules.length; rIdx++) {
      const rule = rules[rIdx];
      if (!rule || !rule.active || !rule.id || !rule.startOn) continue;
      if (rule.type === 'income') continue;
      if (targetRuleId && rule.id !== targetRuleId) continue;

      const skippedSet = new Set(Array.isArray(rule.skippedDates) ? rule.skippedDates : []);
      const effectiveStop = (rule.stopOn && rule.stopOn < todayISO) ? rule.stopOn : todayISO;
      if (rule.startOn > effectiveStop) continue;

      let highWater = rule.lastGeneratedDate || null;
      let ruleUpdated = false;

      for (let step = 0; step < MAX_RECURRING_STEP; step++) {
        const occDate = getRecurringOccurrenceISO(rule, step);
        if (!occDate || occDate > effectiveStop) break;
        if (occDate > todayISO) break;
        if (rule.stopOn && occDate > rule.stopOn) break;

        if (rule.lastGeneratedDate && occDate <= rule.lastGeneratedDate) {
          continue;
        }
        const key = `${rule.id}::${occDate}`;
        if (!skippedSet.has(occDate) && !existingKeys.has(key)) {
          const newTx = {
            id: generateId() + '_r' + step,
            type: rule.type || 'expense',
            category: rule.category || 'others',
            amount: Number(rule.amount) || 0,
            account: rule.account || 'upi_bank',
            date: occDate,
            note: rule.note || '',
            recurringRuleId: rule.id,
            recurringDate: occDate,
            createdAt: Date.now() + step,
            deletedAt: null
          };
          if (newTx.amount > 0) {
            await dbPut(STORE_TX, newTx);
            state.transactions.push(newTx);
            existingKeys.add(key);
            createdCount++;
          }
        }
        if (!highWater || occDate > highWater) {
          highWater = occDate;
          ruleUpdated = true;
        }
      }

      if (ruleUpdated && highWater !== rule.lastGeneratedDate) {
        rules[rIdx] = { ...rule, lastGeneratedDate: highWater, updatedAt: Date.now() };
        rulesChanged = true;
      }
    }

    if (rulesChanged) {
      await saveSetting('recurringRules', rules);
    }
    return createdCount;
  }

  function renderRecurringBottomSheet() {
    const d = state.recDraft;
    if (!d) return;
    $('rec-start-label').textContent = formatRecHeaderDate(d.startOn);
    $('rec-start-input').value = d.startOn || getTodayISO();
    $('rec-stop-label').textContent = d.stopOn ? formatRecHeaderDate(d.stopOn) : 'NEVER';
    $('rec-stop-input').value = d.stopOn || '';
    $('rec-reminder-label').textContent = d.reminder === 'ON' ? 'ON' : 'NEVER';

    $('btn-rec-mode-same').textContent = formatRecModeDate(d.startOn);
    $('btn-rec-mode-same').classList.toggle('active', d.monthMode !== 'lastDay');
    $('btn-rec-mode-last').classList.toggle('active', d.monthMode === 'lastDay');

    document.querySelectorAll('#rec-freq-list .rec-freq-row').forEach((btn) => {
      const freq = btn.getAttribute('data-freq');
      const isAct = freq === d.frequency;
      btn.classList.toggle('active', isAct);
      if (freq === 'monthly') {
        const wrap = btn.closest('.rec-freq-month-wrap');
        if (wrap) wrap.classList.toggle('active', isAct);
      }
    });
    $('rec-month-modes').classList.toggle('hidden', d.frequency !== 'monthly');
    $('btn-rec-remove').classList.toggle('hidden', !d.hasExistingRule);
  }

  function openRecurringSheet(fromRule = null) {
    if (fromRule) {
      state.recEditingFromManager = true;
      state.recDraft = {
        ruleId: fromRule.id,
        hasExistingRule: true,
        startOn: fromRule.startOn,
        stopOn: fromRule.stopOn || null,
        reminder: fromRule.reminder || 'NEVER',
        frequency: fromRule.frequency || 'monthly',
        monthMode: fromRule.monthMode || 'sameDay'
      };
    } else {
      state.recEditingFromManager = false;
      const existing = state.entryRecurringRuleId
        ? (state.settings.recurringRules || []).find((r) => r && r.id === state.entryRecurringRuleId)
        : null;
      const cfg = state.entryRecurringConfig || existing;
      state.recDraft = {
        ruleId: existing ? existing.id : null,
        hasExistingRule: !!(existing && existing.active) || !!state.entryRecurringConfig,
        startOn: (cfg && cfg.startOn) || state.entryDate || getTodayISO(),
        stopOn: (cfg && cfg.stopOn) || null,
        reminder: (cfg && cfg.reminder) || 'NEVER',
        frequency: (cfg && cfg.frequency) || 'monthly',
        monthMode: (cfg && cfg.monthMode) || 'sameDay'
      };
    }
    renderRecurringBottomSheet();
    $('recurring-modal-backdrop').classList.remove('hidden');
    pushUiState('recurring-modal');
  }

  function closeRecurringSheet() {
    $('recurring-modal-backdrop').classList.add('hidden');
    state.recDraft = null;
    state.recEditingFromManager = false;
    popUiState('recurring-modal');
  }

  function renderRecurringRulesManager() {
    const list = $('recurring-rules-list');
    if (!list) return;
    const rules = (Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules : [])
      .filter((r) => r && r.type !== 'income')
      .slice()
      .sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0));

    if (rules.length === 0) {
      list.innerHTML = `<div class="empty-state">No recurring entries yet.<br/>Tap the loop icon on any New/Edit entry to set one up.</div>`;
      return;
    }

    list.innerHTML = rules.map((r) => {
      const cat = getCategory(r.type, r.category);
      const smartSvg = SMART_ICON_MAP[(cat.name || '').trim().toLowerCase()] || cat.svg;
      const freqLbl = RECURRING_LABELS[r.frequency] || r.frequency;
      const modeLbl = (r.frequency === 'monthly' && r.monthMode === 'lastDay') ? ' • Last day' : '';
      const stopLbl = r.stopOn ? ` • Stop: ${formatRecModeDate(r.stopOn)}` : '';
      const nextLbl = getNextDueDateLabel(r);
      const titleText = r.note ? `${cat.name} — ${r.note}` : cat.name;
      return `
        <div class="rec-rule-card${r.active ? '' : ' paused'}">
          <div class="rec-rule-top">
            <div class="rec-rule-left">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${cat.color}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">${smartSvg}</svg>
              <div class="rec-rule-info">
                <span class="rec-rule-name">${escapeHTML(titleText)}</span>
                <span class="rec-rule-meta">${escapeHTML(freqLbl + modeLbl + stopLbl)} • Next: ${escapeHTML(nextLbl)}</span>
              </div>
            </div>
            <span class="rec-rule-amt ${r.type}">${r.type === 'income' ? '+' : ''}${formatINR(r.amount)}</span>
          </div>
          <div class="rec-rule-btns">
            <button type="button" class="rec-rule-btn" data-rec-edit="${escapeHTML(r.id)}">Edit</button>
            ${r.active
              ? `<button type="button" class="rec-rule-btn danger" data-rec-toggle="${escapeHTML(r.id)}">Stop / Pause</button>`
              : `<button type="button" class="rec-rule-btn resume" data-rec-toggle="${escapeHTML(r.id)}">Resume</button>`}
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-rec-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rule = (state.settings.recurringRules || []).find((r) => r && r.id === btn.getAttribute('data-rec-edit'));
        if (rule) openRecurringSheet(rule);
      });
    });

    list.querySelectorAll('[data-rec-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-rec-toggle');
        const nextRules = (state.settings.recurringRules || []).map((r) => {
          if (r && r.id === id) {
            return { ...r, active: !r.active, updatedAt: Date.now() };
          }
          return r;
        });
        await saveSetting('recurringRules', nextRules);
        const toggled = nextRules.find((r) => r && r.id === id);
        if (toggled && toggled.active) {
          await materializeRecurringRules(id);
          showToast('Recurring rule resumed');
        } else {
          showToast('Recurring rule paused (past entries kept)');
        }
        renderRecurringRulesManager();
        syncSettingsUI();
        render();
        queueSync();
      });
    });
  }

  function openRecurringRulesManager() {
    renderRecurringRulesManager();
    $('recurring-list-modal-backdrop').classList.remove('hidden');
    pushUiState('recurring-list-modal');
  }

  // -------------------- Full-Screen Dark Entry & Calculator Screen (v14) --------------------
  function updateEntryUI() {
    const isEdit = !!state.editingTxId;
    const isIncome = state.entryType === 'income';
    $('entry-page-title').textContent = isEdit
      ? (isIncome ? 'Edit income' : 'Edit expense')
      : (isIncome ? 'New income' : 'New expense');

    $('btn-entry-delete').classList.toggle('hidden', !isEdit);
    // v30: Recurring loop icon highlight + schedule subtitle below date
    const recBtn = $('btn-entry-recurring');
    const recLbl = $('entry-recurring-label');
    const existingRule = state.entryRecurringRuleId
      ? (state.settings.recurringRules || []).find((r) => r && r.id === state.entryRecurringRuleId)
      : null;
    const activeRecCfg = state.entryRecurringConfig || (existingRule && existingRule.active ? existingRule : null);
    if (recBtn) recBtn.classList.toggle('active', !!activeRecCfg);
    if (recLbl) {
      if (activeRecCfg) {
        recLbl.textContent = RECURRING_LABELS[activeRecCfg.frequency] || 'Every month';
        recLbl.classList.remove('hidden');
      } else {
        recLbl.classList.add('hidden');
      }
    }
    $('entry-amount-bar').classList.toggle('income', isIncome);
    $('entry-amount-bar').classList.toggle('expense', !isIncome);
    $('entry-account-code').textContent = state.entryAccount === 'cash' ? 'CASH' : 'UPI';
    $('entry-date-input').value = state.entryDate;
    $('entry-date-label').textContent = formatFullEntryDate(state.entryDate);
    $('entry-amount-display').textContent = formatExpressionForDisplay(state.entryExpr);

    const notice = $('entry-future-warning');
    if (notice) {
      const isFuture = state.entryDate && state.entryDate > getTodayISO();
      notice.classList.toggle('hidden', !(isFuture && !state.settings.futureRecords));
    }

    const catBtn = $('btn-entry-change-cat');
    const catChangeLbl = $('entry-cat-change-label');
    const primaryBtn = $('btn-entry-primary-action');
    catBtn.classList.remove('hidden');
    if (state.entryCategory) {
      const cat = getCategory(state.entryType, state.entryCategory);
      $('entry-selected-cat-icon').innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${cat.color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">${cat.svg}</svg>`;
      $('entry-selected-cat-name').textContent = cat.name;
      catBtn.classList.remove('is-empty');
      if (catChangeLbl) catChangeLbl.classList.remove('hidden');
      primaryBtn.textContent = 'SAVE';
      primaryBtn.classList.add('save-mode');
    } else {
      $('entry-selected-cat-icon').innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;
      $('entry-selected-cat-name').textContent = '+ Choose Category';
      catBtn.classList.add('is-empty');
      if (catChangeLbl) catChangeLbl.classList.add('hidden');
      primaryBtn.textContent = 'CHOOSE CATEGORY';
      primaryBtn.classList.remove('save-mode');
    }

    const hintEl = $('entry-auto-cat-hint');
    const hintTxt = $('entry-auto-cat-text');
    const applyBtn = $('btn-apply-auto-cat');
    if (hintEl && hintTxt && applyBtn) {
      if (state.entryAutoCatHint) {
        hintTxt.textContent = state.entryAutoCatHint.applied
          ? `Auto-matched: ${state.entryAutoCatHint.name}`
          : `Suggested: ${state.entryAutoCatHint.name}`;
        applyBtn.classList.toggle('hidden', !!state.entryAutoCatHint.applied);
        hintEl.classList.remove('hidden');
      } else {
        hintEl.classList.add('hidden');
      }
    }
    renderEntryTemplatesBar();
  }

  // -------------------- v26: Quick Bookmarks / Templates on Entry Screen --------------------
  function renderEntryTemplatesBar() {
    const bar = $('entry-templates-bar');
    if (!bar) return;
    const all = Array.isArray(state.settings.templates) ? state.settings.templates : [];
    const matching = all.filter((t) => t && t.type === state.entryType);

    const pillsHtml = matching.map((tpl) => {
      const cat = tpl.categoryId ? getCategory(tpl.type, tpl.categoryId) : null;
      const smartSvg = cat ? (SMART_ICON_MAP[cat.name.trim().toLowerCase()] || cat.svg) : '';
      const label = (tpl.note && tpl.note.trim()) ? tpl.note.trim() : (cat ? cat.name : 'Entry');
      const iconHtml = cat
        ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="${cat.color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${smartSvg}</svg>`
        : '';
      return `
        <span class="tpl-pill-wrap">
          <button type="button" class="tpl-pill-btn" data-tpl-apply="${escapeHTML(tpl.id)}">
            ${iconHtml}
            <span>${escapeHTML(label)} &bull; ${formatINR(tpl.amount)}</span>
          </button>
          <button type="button" class="tpl-pill-del" data-tpl-del="${escapeHTML(tpl.id)}" aria-label="Delete template">&times;</button>
        </span>
      `;
    }).join('');

    bar.innerHTML = `${pillsHtml}<button type="button" id="btn-save-template" class="tpl-save-btn">+ Save Template</button>`;

    const saveBtn = $('btn-save-template');
    if (saveBtn) {
      saveBtn.addEventListener('click', saveCurrentAsTemplate);
    }

    bar.querySelectorAll('[data-tpl-apply]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-tpl-apply');
        const tpl = (state.settings.templates || []).find((t) => t.id === id);
        if (!tpl) return;
        state.entryExpr = String(tpl.amount);
        state.entryCategory = tpl.categoryId || null;
        state.entryCategoryAuto = false;
        state.entryCategoryManual = !!tpl.categoryId;
        state.entryAutoCatHint = null;
        $('entry-note-input').value = tpl.note || '';
        if (tpl.account === 'cash' || tpl.account === 'upi_bank') {
          state.entryAccount = tpl.account;
        }
        hideNoteSuggestions();
        updateEntryUI();
        showToast('Template filled');
      });
    });

    bar.querySelectorAll('[data-tpl-del]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-tpl-del');
        const tpl = (state.settings.templates || []).find((t) => t.id === id);
        if (!tpl) return;
        const name = (tpl.note && tpl.note.trim()) || (tpl.categoryId ? getCategory(tpl.type, tpl.categoryId).name : 'Template');
        showConfirmModal(
          'Delete Template?',
          `Remove quick template "${name} (${formatINR(tpl.amount)})"?`,
          'Delete',
          async () => {
            const next = (state.settings.templates || []).filter((t) => t.id !== id);
            await saveSetting('templates', next);
            renderEntryTemplatesBar();
            showToast('Template removed');
          }
        );
      });
    });
  }

  async function saveCurrentAsTemplate() {
    const amount = safeEvaluateExpression(state.entryExpr);
    const note = ($('entry-note-input').value || '').trim();
    if (!amount || amount <= 0) {
      showToast('Enter an amount greater than 0 first');
      return;
    }
    if (!state.entryCategory && !note) {
      showToast('Pick a category or enter a note first');
      return;
    }
    const existing = Array.isArray(state.settings.templates) ? state.settings.templates : [];
    const normNote = note.toLowerCase();
    const isDup = existing.some((t) =>
      t &&
      t.type === state.entryType &&
      Number(t.amount) === Number(amount) &&
      (t.categoryId || '') === (state.entryCategory || '') &&
      String(t.note || '').trim().toLowerCase() === normNote &&
      (t.account || '') === (state.entryAccount || '')
    );
    if (isDup) {
      showToast('This template already exists');
      return;
    }
    const tpl = {
      id: 'tpl_' + generateId(),
      type: state.entryType,
      amount: Number(amount),
      categoryId: state.entryCategory || '',
      note,
      account: state.entryAccount || 'upi_bank'
    };
    const next = [...existing, tpl];
    await saveSetting('templates', next);
    renderEntryTemplatesBar();
    showToast('Template saved');
  }

  function predictCategoryForNote(noteStr) {
    const q = String(noteStr || '').trim().toLowerCase();
    if (!q) return null;
    const byType = new Map();
    const anyType = new Map();

    for (const tx of getExpenseTransactions()) {
      if (String(tx.note || '').trim().toLowerCase() !== q) continue;
      const ts = (Date.parse(tx.date) || 0) + (Number(tx.createdAt) || 0) % 86400000;
      const key = `${tx.type}::${tx.category}`;
      const recordInto = (m) => {
        const cur = m.get(key);
        if (cur) {
          cur.count += 1;
          if (ts > cur.latestTs) cur.latestTs = ts;
        } else {
          m.set(key, { type: tx.type, catId: tx.category, count: 1, latestTs: ts });
        }
      };
      recordInto(anyType);
      if (tx.type === state.entryType) recordInto(byType);
    }

    const pool = byType.size > 0 ? byType : anyType;
    if (pool.size > 0) {
      const best = Array.from(pool.values()).sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return b.latestTs - a.latestTs;
      })[0];
      const cat = getCategory(best.type, best.catId);
      return { catId: best.catId, name: cat.name, type: best.type };
    }

    // Fallback: strict word-boundary keyword rules for newly added categories (never matches substrings like "Tea" in "Teacher")
    if (state.entryType === 'expense') {
      for (const rule of AUTO_CATEGORY_KEYWORDS) {
        for (const kw of rule.keywords) {
          const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp(`\\b${esc}\\b`, 'i').test(q)) {
            const matched = state.categories.find((c) => c.type === rule.type && c.id === rule.catId);
            if (matched) return { catId: matched.id, name: matched.name, type: matched.type };
          }
        }
      }
    }
    return null;
  }

  function renderCategoryBudgetsModal() {
    const container = $('cat-budgets-list');
    if (!container) return;
    const stats = computeCompletedMonthsStats();
    const customMap = state.settings.categoryBudgets || {};
    const expCats = getExpenseCategories().map((c) => {
      const smartSvg = SMART_ICON_MAP[c.name.trim().toLowerCase()];
      return smartSvg ? { ...c, svg: smartSvg } : c;
    });

    container.innerHTML = expCats.map((c) => {
      const autoAvg = stats.completedMonthCount > 0
        ? Math.round((stats.catCompletedTotals[c.id] || 0) / stats.completedMonthCount)
        : 0;
      const customVal = Number(customMap[c.id]) > 0 ? Number(customMap[c.id]) : '';
      const hasCustom = customVal !== '';
      return `
        <div class="cat-budget-item" data-cat-id="${escapeHTML(c.id)}">
          <span class="cat-budget-item-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${c.color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">${c.svg}</svg>
          </span>
          <div class="cat-budget-item-info">
            <span class="cat-budget-item-name">${escapeHTML(c.name)}</span>
            <span class="cat-budget-item-avg">${autoAvg > 0 ? `Auto avg: ${formatINR(autoAvg)}` : 'No past data'}</span>
          </div>
          <div class="cat-budget-item-controls">
            ${hasCustom ? `<button type="button" class="cat-budget-reset-btn" data-reset-cat-budget="${escapeHTML(c.id)}">Reset</button>` : ''}
            <input type="number" min="0" step="100" class="cat-budget-input" data-cat-budget-input="${escapeHTML(c.id)}" value="${customVal}" placeholder="${autoAvg > 0 ? autoAvg : 'Auto'}" aria-label="${escapeHTML(c.name)} monthly budget" />
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-cat-budget-input]').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const catId = inp.getAttribute('data-cat-budget-input');
        const nextMap = { ...(state.settings.categoryBudgets || {}) };
        const val = Math.max(0, Math.round(Number(inp.value) || 0));
        if (val > 0) nextMap[catId] = val;
        else delete nextMap[catId];
        await saveSetting('categoryBudgets', nextMap);
        renderCategoryBudgetsModal();
        render();
        showToast(val > 0 ? 'Category cap saved' : 'Reset to Auto Avg');
      });
    });

    container.querySelectorAll('[data-reset-cat-budget]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const catId = btn.getAttribute('data-reset-cat-budget');
        const nextMap = { ...(state.settings.categoryBudgets || {}) };
        delete nextMap[catId];
        await saveSetting('categoryBudgets', nextMap);
        renderCategoryBudgetsModal();
        render();
        showToast('Category reset to Auto Avg');
      });
    });
  }

  function maybeAutoSuggestCategory(noteStr) {
    const pred = predictCategoryForNote(noteStr);
    if (!pred) {
      let changed = false;
      // Bug 1 fix: if category was auto-filled from Note (NOT manually chosen) and note no longer matches, clear it!
      if (state.entryCategoryAuto) {
        state.entryCategory = null;
        state.entryCategoryAuto = false;
        changed = true;
      }
      if (state.entryAutoCatHint) {
        state.entryAutoCatHint = null;
        changed = true;
      }
      if (changed) updateEntryUI();
      return;
    }
    if (!state.entryCategoryManual && pred.type === state.entryType) {
      state.entryCategory = pred.catId;
      state.entryCategoryAuto = true;
      state.entryAutoCatHint = { ...pred, applied: true };
      updateEntryUI();
    } else if (pred.catId !== state.entryCategory || pred.type !== state.entryType) {
      if (state.entryCategoryAuto && !state.entryCategoryManual) {
        state.entryCategory = null;
        state.entryCategoryAuto = false;
      }
      state.entryAutoCatHint = { ...pred, applied: false };
      updateEntryUI();
    }
  }

  // -------------------- Monefy Pro-Style Note Auto-Suggest (3+ chars) --------------------
  function getMatchingNoteSuggestions(query) {
    const q = String(query || '').trim();
    if (q.length < 3) return [];
    const qLower = q.toLowerCase();
    const map = new Map();

    for (const tx of getExpenseTransactions()) {
      const note = String(tx.note || '').trim();
      if (!note) continue;
      const key = note.toLowerCase();
      if (!key.includes(qLower)) continue;
      if (key === qLower) continue; // already typed exact note
      const ts = (Date.parse(tx.date) || 0) + (Number(tx.createdAt) || 0) % 86400000;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (ts >= existing.latestTs) {
          existing.latestTs = ts;
          existing.text = note;
        }
        if (tx.type === state.entryType) existing.sameType = true;
      } else {
        map.set(key, {
          text: note,
          count: 1,
          latestTs: ts,
          sameType: tx.type === state.entryType
        });
      }
    }

    return Array.from(map.values())
      .sort((a, b) => {
        const aPrefix = a.text.toLowerCase().startsWith(qLower) ? 1 : 0;
        const bPrefix = b.text.toLowerCase().startsWith(qLower) ? 1 : 0;
        if (aPrefix !== bPrefix) return bPrefix - aPrefix;
        if (b.count !== a.count) return b.count - a.count;
        if (a.sameType !== b.sameType) return (b.sameType ? 1 : 0) - (a.sameType ? 1 : 0);
        return b.latestTs - a.latestTs;
      })
      .slice(0, 12);
  }

  function hideNoteSuggestions() {
    const box = $('entry-note-suggestions');
    if (box) {
      box.classList.add('hidden');
      box.innerHTML = '';
    }
    const topContent = document.querySelector('#entry-screen .entry-top-content');
    if (topContent) topContent.classList.remove('suggestions-open');
  }

  function renderNoteSuggestions() {
    const box = $('entry-note-suggestions');
    const noteInp = $('entry-note-input');
    if (!box || !noteInp) return;
    const matches = getMatchingNoteSuggestions(noteInp.value);
    if (matches.length === 0) {
      hideNoteSuggestions();
      return;
    }

    box.innerHTML = matches.map((m) =>
      `<button type="button" class="note-suggestion-item" role="option" data-note="${escapeHTML(m.text)}">${escapeHTML(m.text)}</button>`
    ).join('');

    box.querySelectorAll('.note-suggestion-item').forEach((btn) => {
      let sx = 0;
      let sy = 0;
      let moved = false;
      let startScroll = 0;
      let handledTouchAt = 0;

      const selectItem = () => {
        const pickedNote = btn.getAttribute('data-note') || '';
        noteInp.value = pickedNote;
        state.noteSuggestInteracting = false;
        hideNoteSuggestions();
        maybeAutoSuggestCategory(pickedNote);
      };

      // Do NOT prevent default on touchstart so native smooth vertical scrolling works!
      btn.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        startScroll = box.scrollTop;
        moved = false;
        state.noteSuggestInteracting = true;
      }, { passive: true });

      btn.addEventListener('touchmove', (e) => {
        if (e.touches.length !== 1) return;
        const dx = Math.abs(e.touches[0].clientX - sx);
        const dy = Math.abs(e.touches[0].clientY - sy);
        if (dx >= 10 || dy >= 10 || Math.abs(box.scrollTop - startScroll) > 3) {
          moved = true;
        }
      }, { passive: true });

      btn.addEventListener('touchend', (e) => {
        const scrolled = Math.abs(box.scrollTop - startScroll) > 3;
        if (!moved && !scrolled) {
          e.preventDefault();
          handledTouchAt = Date.now();
          selectItem();
        } else {
          setTimeout(() => { state.noteSuggestInteracting = false; }, 120);
        }
      });

      // Prevent desktop mouse click from blurring input before click fires, without selecting on mousedown
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (Date.now() - handledTouchAt < 500) return;
        if (Date.now() - (Number(box.dataset.lastScrollAt) || 0) < 220) return;
        selectItem();
      });
    });

    if (!box.dataset.scrollBound) {
      box.dataset.scrollBound = '1';
      box.addEventListener('scroll', () => {
        box.dataset.lastScrollAt = String(Date.now());
      }, { passive: true });
    }

    const topContent = document.querySelector('#entry-screen .entry-top-content');
    if (topContent) topContent.classList.add('suggestions-open');
    box.classList.remove('hidden');

    // Clamp max-height dynamically so upward popup never clips above entry topbar
    const topbar = $('entry-screen').querySelector('.topbar');
    const noteRow = $('entry-note-row');
    if (topbar && noteRow) {
      const availAbove = Math.max(80, Math.floor(noteRow.getBoundingClientRect().top - topbar.getBoundingClientRect().bottom - 12));
      box.style.maxHeight = `${Math.min(260, availAbove)}px`;
    }
  }

  function showEntryNumpad() {
    $('entry-numpad-wrap').classList.remove('collapsed');
  }

  function hideEntryNumpad() {
    $('entry-numpad-wrap').classList.add('collapsed');
  }

  function buildCategoryPickerSheet(onSelect) {
    const grid = $('entry-category-grid');
    // v41: Deduplicated via getExpenseCategories(), hide 'Others' from selectable picker (overflow bucket only)
    const rawList = state.entryType === 'income' ? getIncomeCategories() : getExpenseCategories();
    const list = rawList
      .filter((c) => !(state.entryType !== 'income' && (c.id === 'others' || canonicalCatKey(c.name) === 'others')))
      .map((c) => {
        const smartSvg = SMART_ICON_MAP[canonicalCatKey(c.name)] || SMART_ICON_MAP[c.name.trim().toLowerCase()];
        return smartSvg ? { ...c, svg: smartSvg } : c;
      });
    $('cat-picker-title').textContent = state.entryType === 'income' ? 'Choose Income Category' : 'Choose Expense Category';

    grid.innerHTML = list.map((c) => `
      <button type="button" class="cat-pick-btn ${c.id === state.entryCategory ? 'selected' : ''}" data-cat-id="${c.id}">
        <svg viewBox="0 0 24 24" width="38" height="38" style="filter:drop-shadow(0 0 4px ${c.color}55)" fill="none" stroke="${c.color}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">
          ${c.svg}
        </svg>
        <span>${escapeHTML(c.name)}</span>
      </button>
    `).join('');

    grid.querySelectorAll('.cat-pick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.getAttribute('data-cat-id');
        $('cat-picker-backdrop').classList.add('hidden');
        popUiState('cat-picker', () => onSelect(picked));
      });
    });
  }

  function openCategoryPickerSheet(saveImmediately) {
    buildCategoryPickerSheet(async (catId) => {
      state.entryCategory = catId;
      state.entryCategoryAuto = false;
      state.entryCategoryManual = true;
      state.entryAutoCatHint = null;
      updateEntryUI();
      if (saveImmediately) {
        await saveCurrentEntry();
      }
    });
    $('cat-picker-backdrop').classList.remove('hidden');
    pushUiState('cat-picker');
  }

  function handleCalcKey(key) {
    let expr = state.entryExpr || '0';
    if (key === '=') {
      const val = safeEvaluateExpression(expr);
      state.entryExpr = String(val);
      updateEntryUI();
      return;
    }
    if (key === 'backspace') {
      if (expr.length <= 1) state.entryExpr = '0';
      else state.entryExpr = expr.slice(0, -1);
      updateEntryUI();
      return;
    }
    if (key === 'clear') {
      state.entryExpr = '0';
      updateEntryUI();
      return;
    }
    if ('+-*/'.includes(key)) {
      if (/[+\-*/]$/.test(expr)) {
        state.entryExpr = expr.slice(0, -1) + key;
      } else {
        state.entryExpr = expr + key;
      }
      updateEntryUI();
      return;
    }
    if (key === '.') {
      const parts = expr.split(/[+\-*/]/);
      const currPart = parts[parts.length - 1];
      if (currPart.includes('.')) return;
      state.entryExpr = (currPart === '' ? expr + '0' : expr) + '.';
      updateEntryUI();
      return;
    }
    // Digit 0-9
    if (expr === '0') state.entryExpr = key;
    else if (expr.length < 24) state.entryExpr = expr + key;
    updateEntryUI();
  }

  function openTransactionModal(_type = 'expense', categoryId = null) {
    state.editingTxId = null;
    state.entryType = 'expense';
    state.entryAccount = state.account === 'all' ? 'upi_bank' : state.account;
    state.entryDate = getTodayISO();
    state.entryCategory = categoryId || null;
    state.entryCategoryAuto = false;
    state.entryCategoryManual = !!categoryId;
    state.entryAutoCatHint = null;
    state.entryExpr = '0';
    state.entryRecurringRuleId = null;
    state.entryRecurringConfig = null;
    $('entry-note-input').value = '';
    $('entry-note-input').blur();
    hideNoteSuggestions();
    showEntryNumpad();
    updateEntryUI();
    $('entry-screen').classList.add('active');
    pushUiState('entry-screen');
    syncBottomNav();
  }

  function openEditTransactionModal(tx) {
    state.editingTxId = tx.id;
    state.entryType = 'expense';
    state.entryAccount = tx.account || 'upi_bank';
    state.entryDate = tx.date;
    state.entryCategory = tx.category;
    state.entryCategoryAuto = false;
    state.entryCategoryManual = true;
    state.entryAutoCatHint = null;
    state.entryExpr = String(tx.amount);
    state.entryRecurringRuleId = tx.recurringRuleId || null;
    state.entryRecurringConfig = null;
    $('entry-note-input').value = tx.note || '';
    $('entry-note-input').blur();
    hideNoteSuggestions();
    showEntryNumpad();
    updateEntryUI();
    $('entry-screen').classList.add('active');
    pushUiState('entry-screen');
    syncBottomNav();
  }

  function closeTxModal() {
    hideNoteSuggestions();
    $('entry-note-input').blur();
    $('entry-screen').classList.remove('active');
    popUiState('entry-screen');
    syncBottomNav();
  }

    // v33: Monefy-Style Recurring Edit & Delete Scope Bottom Sheet
    function closeRecurringScopeSheet(onAfterPop = null) {
      const bd = $('rec-scope-modal-backdrop');
      if (bd) bd.classList.add('hidden');
      popUiState('rec-scope-modal', onAfterPop);
    }

    function openRecurringScopeSheet(title, subtitle, options) {
      const bd = $('rec-scope-modal-backdrop');
      const tEl = $('rec-scope-title');
      const sEl = $('rec-scope-sub');
      const listEl = $('rec-scope-options');
      if (!bd || !listEl) return;
      if (tEl) tEl.textContent = title;
      if (sEl) sEl.textContent = subtitle;
      listEl.innerHTML = options.map((opt, idx) => `
        <button type="button" class="rec-scope-btn${opt.variant ? ' ' + opt.variant : ''}" data-scope-idx="${idx}">
          ${escapeHTML(opt.label)}
        </button>
      `).join('');
      listEl.querySelectorAll('.rec-scope-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-scope-idx'));
          const chosen = options[idx];
          hapticTap(10);
          closeRecurringScopeSheet(() => {
            if (chosen && typeof chosen.onSelect === 'function') chosen.onSelect();
          });
        });
      });
      bd.classList.remove('hidden');
      pushUiState('rec-scope-modal');
    }

    async function applyRecurringEditScope(scope, tx, prevTx, attachedRuleId) {
      const ruleId = prevTx.recurringRuleId;
      const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules.slice() : [];
      const rIdx = rules.findIndex((r) => r && r.id === ruleId);

      if (scope === 'single') {
        await dbPut(STORE_TX, tx);
        state.transactions = state.transactions.map((t) => (t.id === tx.id ? tx : t));
        showToast('Updated this record only');
      } else if (scope === 'future') {
        if (rIdx !== -1) {
          rules[rIdx] = {
            ...rules[rIdx],
            type: 'expense',
            amount: tx.amount,
            category: tx.category,
            account: tx.account,
            note: tx.note,
            updatedAt: Date.now()
          };
          await saveSetting('recurringRules', rules);
        }
        const updatedList = [];
        for (const t of state.transactions) {
          if (t.id === tx.id) {
            await dbPut(STORE_TX, tx);
            updatedList.push(tx);
          } else if (!t.deletedAt && t.recurringRuleId === ruleId && t.date >= prevTx.date) {
            const nt = { ...t, type: 'expense', amount: tx.amount, category: tx.category, account: tx.account, note: tx.note };
            await dbPut(STORE_TX, nt);
            updatedList.push(nt);
          } else {
            updatedList.push(t);
          }
        }
        state.transactions = updatedList;
        showToast('Updated this & future recurring records');
      } else if (scope === 'all') {
        if (rIdx !== -1) {
          rules[rIdx] = {
            ...rules[rIdx],
            type: 'expense',
            amount: tx.amount,
            category: tx.category,
            account: tx.account,
            note: tx.note,
            updatedAt: Date.now()
          };
          await saveSetting('recurringRules', rules);
        }
        const updatedList = [];
        for (const t of state.transactions) {
          if (t.id === tx.id) {
            await dbPut(STORE_TX, tx);
            updatedList.push(tx);
          } else if (!t.deletedAt && t.recurringRuleId === ruleId) {
            const nt = { ...t, type: 'expense', amount: tx.amount, category: tx.category, account: tx.account, note: tx.note };
            await dbPut(STORE_TX, nt);
            updatedList.push(nt);
          } else {
            updatedList.push(t);
          }
        }
        state.transactions = updatedList;
        showToast('Updated all linked recurring records');
      }
      if (attachedRuleId) {
        await materializeRecurringRules(attachedRuleId);
      }
      closeTxModal();
      render();
      queueSync();
    }

    async function applyRecurringDeleteScope(scope, tx) {
      const ruleId = tx.recurringRuleId;
      const nowTs = Date.now();
      if (scope === 'single') {
        closeTxModal();
        await softDeleteTransaction(tx.id);
        return;
      }
      if (scope === 'future') {
        const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules.slice() : [];
        const rIdx = rules.findIndex((r) => r && r.id === ruleId);
        const skipped = new Set(rIdx !== -1 && Array.isArray(rules[rIdx].skippedDates) ? rules[rIdx].skippedDates : []);
        for (const t of state.transactions) {
          if (!t.deletedAt && t.recurringRuleId === ruleId && t.date >= tx.date) {
            t.deletedAt = nowTs;
            if (t.recurringDate) skipped.add(t.recurringDate);
            else if (t.date) skipped.add(t.date);
            await dbPut(STORE_TX, t);
          }
        }
        if (rIdx !== -1) {
          const prevDay = addDaysLocalISO(tx.date, -1);
          const shouldPause = !rules[rIdx].startOn || prevDay < rules[rIdx].startOn;
          rules[rIdx] = {
            ...rules[rIdx],
            stopOn: prevDay,
            active: shouldPause ? false : rules[rIdx].active,
            skippedDates: Array.from(skipped).sort(),
            updatedAt: nowTs
          };
          await saveSetting('recurringRules', rules);
        }
        closeTxModal();
        render();
        showToast('Deleted this & future recurring records');
        queueSync();
        return;
      }
      if (scope === 'all') {
        for (const t of state.transactions) {
          if (!t.deletedAt && t.recurringRuleId === ruleId) {
            t.deletedAt = nowTs;
            await dbPut(STORE_TX, t);
          }
        }
        const nextRules = (Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules : [])
          .filter((r) => r && r.id !== ruleId);
        await saveSetting('recurringRules', nextRules);
        closeTxModal();
        render();
        showToast('Deleted all linked recurring records & rule');
        queueSync();
      }
    }

  async function saveCurrentEntry() {
    const amount = safeEvaluateExpression(state.entryExpr);
    state.entryExpr = String(amount);
    if (!amount || amount <= 0) {
      updateEntryUI();
      showToast('Enter an amount greater than 0');
      return;
    }
    if (!state.entryCategory) {
      openCategoryPickerSheet(true);
      return;
    }

    const note = $('entry-note-input').value.trim();
    const prevTx = state.editingTxId ? state.transactions.find((t) => t.id === state.editingTxId) : null;
    const tx = {
      id: state.editingTxId || generateId(),
      type: 'expense',
      category: state.entryCategory,
      amount,
      account: state.entryAccount,
      date: state.entryDate,
      note,
      recurringRuleId: (prevTx && prevTx.recurringRuleId) || state.entryRecurringRuleId || '',
      recurringDate: (prevTx && prevTx.recurringDate) || '',
      createdAt: prevTx ? (prevTx.createdAt || Date.now()) : Date.now(),
      deletedAt: null
    };

    // v33: If editing an existing recurring expense, ask scope BEFORE saving!
    if (prevTx && prevTx.recurringRuleId && !state.entryRecurringConfig) {
      openRecurringScopeSheet(
        'Save recurring changes',
        'Choose which entries should be updated',
        [
          { label: 'THIS RECORD ONLY', variant: 'primary', onSelect: () => applyRecurringEditScope('single', tx, prevTx, null) },
          { label: 'THIS AND FUTURE RECORDS', onSelect: () => applyRecurringEditScope('future', tx, prevTx, null) },
          { label: 'ALL RECORDS', onSelect: () => applyRecurringEditScope('all', tx, prevTx, null) },
          { label: 'DO NOT SAVE CHANGES', variant: 'muted', onSelect: () => {} }
        ]
      );
      return;
    }

    // v30: Save / attach recurring rule (with deterministic startOn tagging + safe backfill up to TODAY!)
    let attachedRuleId = null;
    if (state.entryRecurringConfig) {
      const cfg = state.entryRecurringConfig;
      const rules = Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules.slice() : [];
      const existingIdx = state.entryRecurringRuleId ? rules.findIndex((r) => r && r.id === state.entryRecurringRuleId) : -1;
      const ruleId = existingIdx !== -1 ? rules[existingIdx].id : ('rec_' + generateId());
      const todayISO = getTodayISO();
      const baseStart = cfg.startOn || tx.date;
      tx.recurringRuleId = ruleId;
      tx.recurringDate = tx.recurringDate || tx.date;

      const updatedRule = {
        ...(existingIdx !== -1 ? rules[existingIdx] : { createdAt: Date.now(), skippedDates: [], lastGeneratedDate: null }),
        id: ruleId,
        active: true,
        updatedAt: Date.now(),
        type: 'expense',
        amount: tx.amount,
        category: tx.category,
        account: tx.account,
        note: tx.note,
        startOn: baseStart,
        stopOn: cfg.stopOn || null,
        frequency: cfg.frequency || 'monthly',
        monthMode: cfg.monthMode || 'sameDay',
        reminder: cfg.reminder || 'NEVER'
      };
      if (existingIdx === -1 && baseStart <= todayISO) {
        updatedRule.lastGeneratedDate = null;
      }
      if (existingIdx !== -1) rules[existingIdx] = updatedRule;
      else rules.push(updatedRule);
      await saveSetting('recurringRules', rules);
      attachedRuleId = ruleId;
    }

    await dbPut(STORE_TX, tx);
    const isFutureHidden = tx.date > getTodayISO() && !state.settings.futureRecords;
    if (state.editingTxId) {
      state.transactions = state.transactions.map((t) => (t.id === tx.id ? tx : t));
      showToast(isFutureHidden ? 'Updated (hidden until Future records is ON)' : 'Expense updated');
    } else {
      state.transactions.push(tx);
      showToast(isFutureHidden ? 'Saved future expense (hidden until enabled)' : 'Expense added');
    }
    if (attachedRuleId) {
      const gen = await materializeRecurringRules(attachedRuleId);
      if (gen > 0) showToast(`Recurring saved (+${gen} due entr${gen === 1 ? 'y' : 'ies'} added up to today)`);
    }
    closeTxModal();
    render();
    queueSync();
  }

  // -------------------- Monefy Pro CSV Importer (supports ; and , delimiters) --------------------
  function splitCsvLine(line, delimiter) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function detectCsvDelimiter(headerLine) {
    const semi = (headerLine.match(/;/g) || []).length;
    const comma = (headerLine.match(/,/g) || []).length;
    return semi >= comma ? ';' : ',';
  }

  function parseMonefyDate(ddmmyyyy) {
    const clean = String(ddmmyyyy || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
    const parts = clean.split(/[\/\-\.]/);
    if (parts.length !== 3) return null;
    let [d, m, y] = parts.map((p) => p.trim());
    if (y.length === 2) y = '20' + y;
    if (!/^\d{4}$/.test(y)) return null;
    const mo = Number(m);
    const da = Number(d);
    if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
    return `${y}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
  }

  function parseMonefyAmount(raw) {
    let s = String(raw || '').replace(/\s+/g, '').replace(/[₹$€£]/g, '');
    if (!s) return 0;
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');

    if (lastComma !== -1 && lastDot !== -1) {
      if (lastComma > lastDot) {
        // European format: 1.234,56 -> 1234.56
        s = s.replace(/\./g, '').replace(',', '.');
      } else {
        // Indian/US format: 1,234.56 -> 1234.56
        s = s.replace(/,/g, '');
      }
    } else if (lastComma !== -1) {
      const decimals = s.length - lastComma - 1;
      const commaCount = (s.match(/,/g) || []).length;
      if (commaCount === 1 && (decimals === 1 || decimals === 2)) {
        // European decimal comma: -12,5 -> -12.5, -12,50 -> -12.50
        s = s.replace(',', '.');
      } else {
        // Thousands separator: 26,500 or 1,25,000
        s = s.replace(/,/g, '');
      }
    }
    const val = parseFloat(s);
    return Number.isFinite(val) ? val : 0;
  }

  function handleMonefyCsvFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').replace(/^\uFEFF/, '');
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          showToast('CSV appears empty');
          return;
        }

        const delimiter = detectCsvDelimiter(lines[0]);
        const workingCats = [...state.categories];
        const newCats = [];
        const parsedTxs = [];
        const skippedRows = [];
        let totalIncome = 0;
        let totalExpense = 0;

        for (let i = 1; i < lines.length; i++) {
          const cols = splitCsvLine(lines[i], delimiter);
          if (cols.length < 4) {
            skippedRows.push(`Row ${i + 1}: too few columns`);
            continue;
          }

          const isoDate = parseMonefyDate(cols[0]);
          if (!isoDate) {
            skippedRows.push(`Row ${i + 1}: invalid date "${(cols[0] || '').trim()}"`);
            continue;
          }

          const rawAccount = (cols[1] || '').trim();
          const rawCategory = (cols[2] || '').trim();
          const rawAmount = parseMonefyAmount(cols[3]);
          if (rawAmount === 0) {
            skippedRows.push(`Row ${i + 1}: zero/invalid amount "${(cols[3] || '').trim()}"`);
            continue;
          }

          const description = (cols[7] || '').trim();
          const type = rawAmount > 0 ? 'income' : 'expense';
          const absAmount = Math.abs(rawAmount);
          const account = rawAccount.toLowerCase().includes('cash') ? 'cash' : 'upi_bank';

          const { cat, created } = findOrCreateCategoryObject(rawCategory || 'Others', type, workingCats);
          if (created) {
            workingCats.push(cat);
            newCats.push(cat);
          }

          if (type === 'income') totalIncome += absAmount;
          else totalExpense += absAmount;

          parsedTxs.push({
            id: generateId() + '_' + i,
            type,
            category: cat.id,
            amount: absAmount,
            account,
            date: isoDate,
            note: description,
            createdAt: Date.now() - i,
            deletedAt: null
          });
        }

        if (parsedTxs.length === 0) {
          showToast('No valid Monefy Pro entries found');
          return;
        }

        state.pendingCsvImport = { transactions: parsedTxs, newCats, totalIncome, totalExpense, skippedRows };

        const net = totalIncome - totalExpense;
        $('csv-preview-stats').innerHTML = `
          <div class="summary-card"><span>Total Entries</span><strong>${parsedTxs.length}</strong></div>
          <div class="summary-card"><span>Net Balance</span><strong>${formatINR(net)}</strong></div>
          <div class="summary-card"><span>Total Income</span><strong class="income">${formatINR(totalIncome)}</strong></div>
          <div class="summary-card"><span>Total Expense</span><strong class="expense">${formatINR(totalExpense)}</strong></div>
        `;

        const newWrap = $('csv-new-cats-wrap');
        if (newCats.length > 0) {
          newWrap.textContent = `Auto-creating ${newCats.length} new categories: ${newCats.map((c) => c.name).join(', ')}`;
          newWrap.classList.remove('hidden');
        } else {
          newWrap.classList.add('hidden');
        }

        const skipWrap = $('csv-skipped-wrap');
        if (skippedRows.length > 0) {
          const sample = skippedRows.slice(0, 3).join('; ');
          skipWrap.textContent = `Skipped ${skippedRows.length} row(s): ${sample}${skippedRows.length > 3 ? ' ...' : ''}`;
          skipWrap.classList.remove('hidden');
        } else {
          skipWrap.classList.add('hidden');
        }

        $('csv-preview-backdrop').classList.remove('hidden');
        pushUiState('csv-preview');
      } catch (err) {
        console.error(err);
        showToast('Failed to parse CSV file');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  async function commitCsvImport() {
    if (!state.pendingCsvImport) return;
    const { transactions, newCats } = state.pendingCsvImport;

    for (const c of newCats) {
      await dbPut(STORE_CATS, c);
      if (!state.categories.some((ec) => ec.id === c.id)) {
        state.categories.push(c);
      }
    }

    const keepDeleted = getDeletedTransactions();
    await dbClear(STORE_TX);
    for (const tx of transactions) await dbPut(STORE_TX, tx);
    for (const del of keepDeleted) await dbPut(STORE_TX, del);
    await saveSetting('seeded', true);

    state.transactions = [...transactions, ...keepDeleted];
    state.pendingCsvImport = null;
    $('csv-preview-backdrop').classList.add('hidden');
    popUiState('csv-preview');
    state.periodType = 'all';
    render();
    showToast(`Imported ${transactions.length} entries (guarded sync queued)`);
    // NEVER force overwrite cloud automatically after CSV import
    queueSync(false);
  }

  // -------------------- Passcode with 5-Attempt 1-Min Lockout --------------------
  function getLockRemainingMs() {
    const until = Number(localStorage.getItem('mkh_pin_lock_until') || 0);
    return Math.max(0, until - Date.now());
  }

  function startLockCountdown() {
    clearInterval(state.lockTimer);
    const tick = () => {
      const rem = getLockRemainingMs();
      if (rem <= 0) {
        clearInterval(state.lockTimer);
        $('passcode-error').textContent = '';
        localStorage.removeItem('mkh_pin_fails');
        localStorage.removeItem('mkh_pin_lock_until');
        return;
      }
      const sec = Math.ceil(rem / 1000);
      $('passcode-error').textContent = `Locked! Try again in ${sec}s`;
    };
    tick();
    state.lockTimer = setInterval(tick, 1000);
  }

  function requirePasscode(callback, subtitle = 'Enter 4-digit Edit Passcode') {
    state.passcodeMode = 'verify';
    state.passcodeInput = '';
    state.passcodeCallback = callback;
    $('passcode-modal-title').textContent = 'Enter 4-digit PIN';
    $('passcode-modal-subtitle').textContent = subtitle;
    $('passcode-error').textContent = '';
    updatePasscodeDots();
    $('passcode-modal-backdrop').classList.remove('hidden');
    pushUiState('passcode-modal');
    if (getLockRemainingMs() > 0) startLockCountdown();
  }

  function openPasscodeChanger() {
    requirePasscode(() => {
      state.passcodeMode = 'set_new';
      state.passcodeInput = '';
      state.passcodeTemp = '';
      $('passcode-modal-title').textContent = 'New 4-digit PIN';
      $('passcode-modal-subtitle').textContent = 'Enter your new 4-digit Edit Passcode';
      $('passcode-error').textContent = '';
      updatePasscodeDots();
      $('passcode-modal-backdrop').classList.remove('hidden');
      pushUiState('passcode-modal');
    }, 'Enter current PIN to change');
  }

  function updatePasscodeDots() {
    const dots = document.querySelectorAll('#passcode-dots span');
    dots.forEach((d, idx) => d.classList.toggle('filled', idx < state.passcodeInput.length));
  }

  async function handlePasscodeKey(key) {
    if (getLockRemainingMs() > 0) {
      startLockCountdown();
      return;
    }
    if (key === 'clear') {
      state.passcodeInput = '';
      $('passcode-error').textContent = '';
      updatePasscodeDots();
      return;
    }
    if (key === 'back') {
      state.passcodeInput = state.passcodeInput.slice(0, -1);
      updatePasscodeDots();
      return;
    }
    if (state.passcodeInput.length >= 4) return;
    state.passcodeInput += key;
    updatePasscodeDots();

    if (state.passcodeInput.length === 4) {
      if (state.passcodeMode === 'verify') {
        if (state.passcodeInput === state.settings.passcode) {
          localStorage.removeItem('mkh_pin_fails');
          localStorage.removeItem('mkh_pin_lock_until');
          const cb = state.passcodeCallback;
          state.passcodeCallback = null;
          $('passcode-modal-backdrop').classList.add('hidden');
          popUiState('passcode-modal', cb);
        } else {
          const fails = Number(localStorage.getItem('mkh_pin_fails') || 0) + 1;
          localStorage.setItem('mkh_pin_fails', String(fails));
          if (fails >= MAX_PIN_ATTEMPTS) {
            localStorage.setItem('mkh_pin_lock_until', String(Date.now() + PIN_LOCK_MS));
            startLockCountdown();
          } else {
            $('passcode-error').textContent = `Wrong PIN (${MAX_PIN_ATTEMPTS - fails} tries left)`;
          }
          const dotsWrap = $('passcode-dots');
          dotsWrap.classList.remove('shake');
          void dotsWrap.offsetWidth;
          dotsWrap.classList.add('shake');
          state.passcodeInput = '';
          setTimeout(updatePasscodeDots, 240);
        }
      } else if (state.passcodeMode === 'set_new') {
        state.passcodeTemp = state.passcodeInput;
        state.passcodeInput = '';
        state.passcodeMode = 'confirm_new';
        $('passcode-modal-title').textContent = 'Confirm 4-digit PIN';
        $('passcode-modal-subtitle').textContent = 'Re-enter your new PIN';
        updatePasscodeDots();
      } else if (state.passcodeMode === 'confirm_new') {
        if (state.passcodeInput === state.passcodeTemp) {
          await saveSetting('passcode', state.passcodeInput);
          $('passcode-modal-backdrop').classList.add('hidden');
          popUiState('passcode-modal');
          showToast('Passcode updated');
        } else {
          $('passcode-error').textContent = 'PINs do not match';
          state.passcodeMode = 'set_new';
          state.passcodeInput = '';
          state.passcodeTemp = '';
          $('passcode-modal-title').textContent = 'New 4-digit PIN';
          updatePasscodeDots();
        }
      }
    }
  }

  // -------------------- Single-Flight Google Sheets Sync Queue --------------------
  async function markPendingSync(reason, isCritical = false) {
    await saveSetting('pendingSync', true);
    await saveSetting('pendingSyncReason', reason || 'Sync pending');
    await saveSetting('pendingSyncCritical', !!isCritical);
    if (!Number(state.settings.syncPendingSince)) {
      await saveSetting('syncPendingSince', Date.now());
    }
    syncSettingsUI();
  }

  async function clearPendingSync() {
    await saveSetting('pendingSync', false);
    await saveSetting('pendingSyncReason', '');
    await saveSetting('pendingSyncCritical', false);
    await saveSetting('syncPendingSince', 0);
    syncSettingsUI();
  }

  function queueSync(force = false) {
    if (!state.settings.sheetsUrl) return;
    if (!force && !state.settings.autoSync) return;
    if (state.syncInFlight) {
      state.syncQueued = true;
      return;
    }
    runSync(force, true);
  }

  function promptForceOverwrite(reasonMessage) {
    showConfirmModal(
      'Force Cloud Overwrite?',
      `${reasonMessage} Only force overwrite if you are 100% sure your Phone has the latest accurate data.`,
      'Force Overwrite',
      () => requirePasscode(() => runSync(true, false), 'Enter PIN to force cloud overwrite')
    );
  }

  function getAppMetaPayload() {
    return {
      schemaVersion: SYNC_SCHEMA_VERSION,
      updatedAt: Date.now(),
      recurringRules: Array.isArray(state.settings.recurringRules) ? state.settings.recurringRules : [],
      templates: Array.isArray(state.settings.templates) ? state.settings.templates : [],
      budgets: {
        budgetMode: !!state.settings.budgetMode,
        budgetAmount: Number(state.settings.budgetAmount) || 0,
        autoMonthlyBudget: state.settings.autoMonthlyBudget === undefined ? true : !!state.settings.autoMonthlyBudget,
        categoryBudgets: (state.settings.categoryBudgets && typeof state.settings.categoryBudgets === 'object') ? state.settings.categoryBudgets : {}
      }
    };
  }

  async function runSync(forceOverwrite = false, silent = false) {
    const url = (state.settings.sheetsUrl || '').trim();
    if (!url) {
      if (!silent) showToast('Add Google Apps Script URL first');
      return;
    }
    if (!navigator.onLine) {
      await markPendingSync('Offline', false);
      if (!silent) showToast('Saved locally — will retry automatically when online');
      return;
    }

    state.syncInFlight = true;
    if (!silent) $('sync-status-text').textContent = 'Syncing to Google Sheet...';
    let responseReceived = false;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'sync',
          secret: state.settings.syncSecret || '',
          deviceId: state.deviceId,
          baseVersion: Number(state.settings.cloudVersion) || 0,
          forceOverwrite,
          transactions: state.transactions,
          categories: state.categories,
          appMeta: getAppMetaPayload()
        })
      });
      responseReceived = true;

      const data = await res.json();
      if (data.status === 'OK' && data.meta) {
        const schemaVer = Number(data.schemaVersion || data.meta.SchemaVersion || 0);
        await saveSetting('sheetSchemaVersion', schemaVer);
        await saveSetting('cloudVersion', Number(data.meta.CloudVersion) || 0);
        await saveSetting('lastSync', data.meta.LastSyncedIST || new Date().toLocaleString('en-IN'));
        await saveSetting('mirrorStatus', data.meta.MirrorStatus || 'Not configured');
        await clearPendingSync();
        const activeLocal = getActiveTransactions();
        const localExpSum = activeLocal.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
        const existingSnap = loadHealthSnapshot() || {};
        saveHealthSnapshot({
          ...existingSnap,
          lastSyncedIST: data.meta.LastSyncedIST || state.settings.lastSync || '',
          cloudVersion: Number(data.meta.CloudVersion) || 0,
          activeCount: Number(data.meta.ActiveCount) || activeLocal.length,
          totalExpense: localExpSum,
          mirrorStatus: data.meta.MirrorStatus || existingSnap.mirrorStatus || 'Not configured',
          snapshotSupport: data.snapshotSupport === true ? true : !!existingSnap.snapshotSupport,
          snap7d: data.snap7d || (data.snapshots && data.snapshots.d7) || existingSnap.snap7d || null,
          snap30d: data.snap30d || (data.snapshots && data.snapshots.d30) || existingSnap.snap30d || null,
          checkedAt: Date.now()
        });
        renderLiveSheetStatusCard(false);
        if (!silent) {
          showToast(schemaVer < SYNC_SCHEMA_VERSION
            ? `Synced v${data.meta.CloudVersion} (redeploy v30 Apps Script to back up Recurring & Meta)`
            : `Synced v${data.meta.CloudVersion} to Sheet & Mirror`);
        }
      } else if (data.status === 'CLOUD_NEWER') {
        await markPendingSync('Another device is newer', true);
        showToast('Sync blocked: another device is newer');
        if (!silent) promptForceOverwrite('Another device synced a newer version to Google Sheet.');
      } else if (data.status === 'OVERWRITE_BLOCKED') {
        await markPendingSync('>50% drop blocked', true);
        showToast('Sync blocked: >50% entry drop detected');
        if (!silent) promptForceOverwrite('Cloud blocked a sudden >50% drop in entries.');
      } else if (data.status === 'UNAUTHORIZED') {
        await markPendingSync('Invalid SYNC_SECRET', true);
        showToast('Sync failed: check SYNC_SECRET');
      } else {
        await markPendingSync(data.message || 'Invalid Apps Script response', true);
        showToast(`Sync failed: ${data.message || 'invalid response'}`);
      }
    } catch (err) {
      console.warn('Sync error:', err);
      if (responseReceived) {
        await markPendingSync('Invalid Apps Script response', true);
        showToast('Sync failed: invalid Apps Script response');
      } else {
        await markPendingSync('Network/URL error', false);
        if (!silent) showToast('Network error — will retry in background');
      }
    } finally {
      state.syncInFlight = false;
      if (state.syncQueued) {
        state.syncQueued = false;
        runSync(false, true);
      }
    }
  }

  // -------------------- Backup Health Check (Phone vs Sheet) --------------------
  async function openHealthCheck() {
    const url = (state.settings.sheetsUrl || '').trim();
    if (!url) {
      showToast('Add your Apps Script URL first');
      return;
    }

    const active = getActiveTransactions();
    const phoneIncome = active.filter((t) => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const phoneExpense = active.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const phoneNet = phoneIncome - phoneExpense;

    $('health-body').innerHTML = `<div class="empty-state" style="padding:20px 0">Checking Google Sheet...</div>`;
    $('health-warning').classList.add('hidden');
    $('health-actions').innerHTML = '';
    $('health-modal-backdrop').classList.remove('hidden');
    pushUiState('health-modal');

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'health', secret: state.settings.syncSecret || '' })
      });
      const cloud = await res.json();
      if (cloud.status !== 'OK') {
        $('health-body').innerHTML = `<div class="warning-callout">${escapeHTML(cloud.message || cloud.status)}</div>`;
        return;
      }

      const cloudSchemaVer = Number(cloud.schemaVersion || (cloud.meta && cloud.meta.SchemaVersion) || 0);
      await saveSetting('sheetSchemaVersion', cloudSchemaVer);
      saveHealthSnapshot({
        lastSyncedIST: (cloud.meta && cloud.meta.LastSyncedIST) || state.settings.lastSync || '',
        cloudVersion: Number(cloud.meta && cloud.meta.CloudVersion) || 0,
        activeCount: Number(cloud.activeCount) || 0,
        totalIncome: Number(cloud.totalIncome) || 0,
        totalExpense: Number(cloud.totalExpense) || 0,
        mirrorStatus: (cloud.meta && cloud.meta.MirrorStatus) || 'Not configured',
        snapshotSupport: cloud.snapshotSupport === true,
        snap7d: cloud.snap7d || (cloud.snapshots && cloud.snapshots.d7) || null,
        snap30d: cloud.snap30d || (cloud.snapshots && cloud.snapshots.d30) || null,
        checkedAt: Date.now()
      });
      syncSettingsUI();

      const cloudVer = Number(cloud.meta && cloud.meta.CloudVersion) || 0;
      const localVer = Number(state.settings.cloudVersion) || 0;
      const cloudCount = Number(cloud.activeCount) || 0;
      const cloudIncome = Number(cloud.totalIncome) || 0;
      const cloudExpense = Number(cloud.totalExpense) || 0;
      const cloudNet = cloudIncome - cloudExpense;
      const mirrorStatus = (cloud.meta && cloud.meta.MirrorStatus) || 'Not configured';
      const hasSnapSupport = cloud.snapshotSupport === true;
      const formatHealthSnapText = (entry) => {
        const parsed = formatSnapEntry(entry);
        if (parsed.exists) {
          const parts = [];
          if (parsed.date) parts.push(parsed.date);
          if (parsed.count !== null) parts.push(`${parsed.count.toLocaleString('en-IN')} entries`);
          if (parsed.expense !== null) parts.push(formatINR(parsed.expense));
          return parts.join(' • ') || 'Saved';
        }
        return hasSnapSupport ? 'Pending next sync' : 'Redeploy Apps Script to enable';
      };

      $('health-body').innerHTML = `
        <table class="health-table">
          <thead>
            <tr><th>Metric</th><th>Phone</th><th>Google Sheet</th></tr>
          </thead>
          <tbody>
            <tr><td>Active Entries</td><td>${active.length}</td><td>${cloudCount}</td></tr>
            <tr><td>Income</td><td>${formatINR(phoneIncome)}</td><td>${formatINR(cloudIncome)}</td></tr>
            <tr><td>Expense</td><td>${formatINR(phoneExpense)}</td><td>${formatINR(cloudExpense)}</td></tr>
            <tr><td>Net Balance</td><td>${formatINR(phoneNet)}</td><td>${formatINR(cloudNet)}</td></tr>
            <tr><td>Sync Version</td><td>v${localVer}</td><td>v${cloudVer}</td></tr>
            <tr><td>2nd Mirror Sheet</td><td colspan="2">${escapeHTML(mirrorStatus)}</td></tr>
            <tr><td>7-Day Snapshot (7d)</td><td colspan="2">${escapeHTML(formatHealthSnapText(cloud.snap7d || (cloud.snapshots && cloud.snapshots.d7)))}</td></tr>
            <tr><td>30-Day Snapshot (30d)</td><td colspan="2">${escapeHTML(formatHealthSnapText(cloud.snap30d || (cloud.snapshots && cloud.snapshots.d30)))}</td></tr>
          </tbody>
        </table>
      `;

      const warn = $('health-warning');
      const actions = $('health-actions');

      if (cloudVer > localVer && active.length > cloudCount) {
        warn.textContent = 'Warning: Sheet version is newer, but your Phone has MORE entries. Choose carefully before overwriting either side.';
        warn.classList.remove('hidden');
      }

      actions.innerHTML = `
        <button type="button" id="hc-sync-now" class="btn-primary">Sync Now</button>
        <button type="button" id="hc-restore-sheet" class="btn-secondary">Restore Sheet</button>
      `;

      // SAFE: default Sync Now is NON-FORCED (runSync(false)) and waits for popstate
      $('hc-sync-now').onclick = () => {
        $('health-modal-backdrop').classList.add('hidden');
        popUiState('health-modal', () => runSync(false, false));
      };
      $('hc-restore-sheet').onclick = () => {
        $('health-modal-backdrop').classList.add('hidden');
        popUiState('health-modal', () => restoreFromGoogleSheet());
      };
    } catch (err) {
      $('health-body').innerHTML = `<div class="warning-callout">Could not reach Google Sheet. Check internet &amp; Web App URL.</div>`;
    }
  }

  async function restoreFromGoogleSheet() {
    const url = (state.settings.sheetsUrl || '').trim();
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'restore', secret: state.settings.syncSecret || '' })
      });
      const data = await res.json();

      // STRICT: reject empty, missing, or invalid restore responses (never wipe phone to 0!)
      if (data.status !== 'OK' || !Array.isArray(data.transactions) || data.transactions.length === 0) {
        showToast('Restore rejected: Sheet returned empty or invalid data');
        return;
      }

      const activeSheet = data.transactions.filter((t) => t && !t.deletedAt);
      if (activeSheet.length === 0) {
        showToast('Restore rejected: Sheet has no active entries');
        return;
      }
      const sheetIncome = activeSheet.filter((t) => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const sheetExpense = activeSheet.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const sheetNet = sheetIncome - sheetExpense;

      showConfirmModal(
        'Confirm Restore from Sheet',
        `Overwrite phone data with ${activeSheet.length} active entries from Google Sheet?\nIncome: ${formatINR(sheetIncome)} • Expense: ${formatINR(sheetExpense)} • Net: ${formatINR(sheetNet)}`,
        'Restore Sheet',
        () => requirePasscode(async () => {
          await dbClear(STORE_TX);
          for (const tx of data.transactions) await dbPut(STORE_TX, tx);
          if (Array.isArray(data.categories) && data.categories.length > 0) {
            await dbClear(STORE_CATS);
            for (const c of data.categories) await dbPut(STORE_CATS, c);
            state.categories = data.categories;
          }
          state.transactions = data.transactions;
          if (data.meta) {
            await saveSetting('cloudVersion', Number(data.meta.CloudVersion) || 0);
            await saveSetting('lastSync', data.meta.LastSyncedIST || '');
            await saveSetting('mirrorStatus', data.meta.MirrorStatus || 'Unknown');
          }
          const schemaVer = Number(data.schemaVersion || (data.meta && data.meta.SchemaVersion) || 0);
          await saveSetting('sheetSchemaVersion', schemaVer);

          // v30: Restore appMeta safely (ONLY overwrite local metadata when cloud actually returned it!)
          if (data.appMeta && typeof data.appMeta === 'object') {
            if (Array.isArray(data.appMeta.recurringRules)) {
              await saveSetting('recurringRules', data.appMeta.recurringRules);
            }
            if (Array.isArray(data.appMeta.templates)) {
              await saveSetting('templates', data.appMeta.templates);
            }
            if (data.appMeta.budgets && typeof data.appMeta.budgets === 'object') {
              if (data.appMeta.budgets.budgetMode !== undefined) await saveSetting('budgetMode', !!data.appMeta.budgets.budgetMode);
              if (data.appMeta.budgets.budgetAmount !== undefined) await saveSetting('budgetAmount', Number(data.appMeta.budgets.budgetAmount) || 0);
              if (data.appMeta.budgets.autoMonthlyBudget !== undefined) await saveSetting('autoMonthlyBudget', !!data.appMeta.budgets.autoMonthlyBudget);
              if (data.appMeta.budgets.categoryBudgets && typeof data.appMeta.budgets.categoryBudgets === 'object') {
                await saveSetting('categoryBudgets', data.appMeta.budgets.categoryBudgets);
              }
            }
          }
          await clearPendingSync();
          await materializeRecurringRules();
          render();
          showToast(schemaVer < SYNC_SCHEMA_VERSION
            ? `Restored ${activeSheet.length} entries (old Sheet — local rules preserved)`
            : `Restored ${activeSheet.length} entries & meta from Google Sheet`);
        }, 'Enter PIN to overwrite phone data')
      );
    } catch (err) {
      showToast('Restore failed — check connection');
    }
  }

  // -------------------- Export / Import JSON & CSV --------------------
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    const headers = ['Date', 'Type', 'Category', 'Amount (INR)', 'Account', 'Note'];
    const rows = getActiveTransactions()
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((tx) => {
        const cat = getCategory(tx.type, tx.category).name;
        const acc = tx.type === 'transfer'
          ? `${ACCOUNT_LABELS[tx.fromAccount]} -> ${ACCOUNT_LABELS[tx.toAccount]}`
          : (ACCOUNT_LABELS[tx.account] || tx.account);
        const note = `"${String(tx.note || '').replace(/"/g, '""')}"`;
        return [tx.date, tx.type, `"${cat}"`, tx.amount, `"${acc}"`, note].join(',');
      });
    downloadFile(`my-kharcha-${formatDateISO(new Date())}.csv`, [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
    showToast('CSV exported');
  }

  function exportJSON() {
    // STRICT: strip sensitive credentials before exporting JSON backup
    const sanitizedSettings = { ...state.settings };
    delete sanitizedSettings.passcode;
    delete sanitizedSettings.syncSecret;
    delete sanitizedSettings.sheetsUrl;

    const payload = {
      app: 'My Kharcha',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: sanitizedSettings,
      categories: state.categories,
      transactions: state.transactions
    };
    downloadFile(`my-kharcha-backup-${formatDateISO(new Date())}.json`, JSON.stringify(payload, null, 2), 'application/json');
    showToast('Sanitized JSON backup exported');
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || !Array.isArray(parsed.transactions)) {
          showToast('Invalid JSON backup file');
          return;
        }
        const validTxs = parsed.transactions.filter((tx) => tx && tx.id && tx.date && tx.amount !== undefined);
        if (parsed.transactions.length === 0 || validTxs.length === 0) {
          showToast('Import rejected: JSON backup is empty or invalid');
          return;
        }
        const activeImport = validTxs.filter((t) => !t.deletedAt);
        if (activeImport.length === 0) {
          showToast('Import rejected: JSON backup has no active entries');
          return;
        }
        requirePasscode(() => {
          showConfirmModal(
            'Restore JSON Backup?',
            `Replace current entries with ${activeImport.length} active entries (${validTxs.length} total) from backup?`,
            'Restore',
            async () => {
              await dbClear(STORE_TX);
              for (const tx of validTxs) {
                await dbPut(STORE_TX, tx);
              }
              if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
                await dbClear(STORE_CATS);
                for (const c of parsed.categories) await dbPut(STORE_CATS, c);
                state.categories = parsed.categories;
              }
              if (parsed.settings && typeof parsed.settings === 'object') {
                const blockedKeys = new Set(['passcode', 'syncSecret', 'sheetsUrl']);
                for (const [k, v] of Object.entries(parsed.settings)) {
                  if (blockedKeys.has(k)) continue;
                  // Keep local recurringRules/templates if missing in older JSON backups
                  if ((k === 'recurringRules' || k === 'templates') && !Array.isArray(v)) continue;
                  await saveSetting(k, v);
                }
              }
              await saveSetting('seeded', true);
              state.transactions = await dbGetAll(STORE_TX);
              await materializeRecurringRules();
              render();
              showToast('Backup restored (local PIN & sync keys preserved)');
            }
          );
        }, 'Enter PIN to restore backup');
      } catch (err) {
        showToast('Invalid JSON file');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  // -------------------- Safe Cache-Only Update Check --------------------
  async function checkAndReloadUpdate() {
    showToast('Checking for latest update...');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        // STRICT: only delete caches containing 'kharcha' — NEVER khata or ledger
        await Promise.all(
          keys.filter((k) => k.toLowerCase().includes('kharcha')).map((k) => caches.delete(k))
        );
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
    } catch (err) {
      console.warn('Cache refresh skipped:', err);
    }
    try {
      await fetch(location.href, { cache: 'reload' });
    } catch (_) {}
    setTimeout(() => location.reload(), 450);
  }

  // -------------------- History / Back Button Navigation (Android PWA) --------------------
  function pushUiState(tag) {
    try {
      state.uiStack.push(tag);
      history.pushState({ mkh: tag, ts: Date.now() }, '');
    } catch (_) {}
  }

  function popUiState(tag, onAfterPop = null) {
    try {
      const idx = state.uiStack.lastIndexOf(tag);
      if (idx === -1) {
        if (onAfterPop) onAfterPop();
        return;
      }
      state.uiStack.splice(idx, 1);
      if (history.state && history.state.mkh === tag) {
        let ran = false;
        const finish = () => {
          if (ran) return;
          ran = true;
          if (onAfterPop) onAfterPop();
        };
        state.ignorePopCount += 1;
        state.afterPopCallbacks.push(finish);
        history.back();
        setTimeout(() => {
          if (!ran) {
            if (state.ignorePopCount > 0) state.ignorePopCount -= 1;
            const cbIdx = state.afterPopCallbacks.indexOf(finish);
            if (cbIdx !== -1) state.afterPopCallbacks.splice(cbIdx, 1);
            finish();
          }
        }, 250);
      } else {
        if (onAfterPop) onAfterPop();
      }
    } catch (_) {
      if (onAfterPop) onAfterPop();
    }
  }

  function handlePopState() {
    if (state.ignorePopCount > 0) {
      state.ignorePopCount -= 1;
      const finish = state.afterPopCallbacks.shift();
      if (finish) finish();
      return;
    }
    if (state.uiStack.length > 0) {
      state.uiStack.pop();
    }
    // Cancel active Date-wise drag cleanly WITHOUT closing list view
    if (state.draggingTx) {
      cancelActiveDrag(true);
      return;
    }
    // Priority order: close topmost modal -> drawer -> settings -> list -> home
    const modals = [
      'rec-scope-modal-backdrop',
      'recurring-modal-backdrop',
      'recurring-list-modal-backdrop',
      'cat-budgets-modal-backdrop',
      'cat-picker-backdrop',
      'help-modal-backdrop',
      'passcode-modal-backdrop',
      'confirm-modal-backdrop',
      'script-modal-backdrop',
      'health-modal-backdrop',
      'recycle-modal-backdrop',
      'csv-preview-backdrop',
      'date-modal-backdrop',
      'transfer-modal-backdrop'
    ];
    for (const id of modals) {
      const el = $(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        if (id === 'passcode-modal-backdrop') {
          state.passcodeCallback = null;
          clearInterval(state.lockTimer);
        }
        return;
      }
    }
    if ($('entry-screen').classList.contains('active')) {
      $('entry-note-input').blur();
      $('entry-screen').classList.remove('active');
      return;
    }
    if ($('filter-drawer').classList.contains('open')) {
      closeDrawer(true);
      return;
    }
    if ($('trends-screen').classList.contains('active')) {
      closeTrendsScreen(true);
      return;
    }
    if ($('cloud-backup-screen')?.classList.contains('active')) {
      closeCloudBackupPage(true);
      return;
    }
    if ($('settings-screen').classList.contains('active')) {
      closeSettingsPage(true);
      return;
    }
    if (!$('search-bar').classList.contains('hidden')) {
      $('search-input').blur();
      $('search-bar').classList.add('hidden');
      state.searchQuery = '';
      $('search-input').value = '';
      render();
      return;
    }
    if (state.view === 'list' && state.showCalendar) {
      state.showCalendar = false;
      render();
      return;
    }
    if (state.view === 'list' && state.activeDateFilter) {
      state.activeDateFilter = null;
      render();
      return;
    }
    if (state.view === 'list') {
      state.view = 'chart';
      render();
    }
  }

  // -------------------- Drawer & Screen Navigation --------------------
  const MENU_ICON_HAMBURGER = '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="7" x2="21" y2="7" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="10" y1="17" x2="14" y2="17" /></svg>';
  const MENU_ICON_ARROW = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>';

  function setMenuButtonIcon(isOpen) {
    const btn = $('btn-filter-drawer');
    if (!btn) return;
    btn.innerHTML = isOpen ? MENU_ICON_ARROW : MENU_ICON_HAMBURGER;
    btn.setAttribute('aria-label', isOpen ? 'Close filter drawer' : 'Open filter drawer');
  }

  function openDrawer() {
    $('filter-drawer').classList.add('open');
    $('filter-drawer-backdrop').classList.remove('hidden');
    $('filter-drawer').setAttribute('aria-hidden', 'false');
    setMenuButtonIcon(true);
    pushUiState('drawer');
  }
  function closeDrawer(fromPop = false, onAfterPop = null) {
    const wasOpen = $('filter-drawer').classList.contains('open');
    $('filter-drawer').classList.remove('open');
    $('filter-drawer-backdrop').classList.add('hidden');
    $('filter-drawer').setAttribute('aria-hidden', 'true');
    setMenuButtonIcon(false);
    if (wasOpen && !fromPop) popUiState('drawer', onAfterPop);
    else if (onAfterPop) onAfterPop();
  }
  // -------------------- v39: Live Sheet Status Card & Cloud Sync Sub-Page --------------------
  function loadHealthSnapshot() {
    try {
      const raw = localStorage.getItem(HEALTH_SNAPSHOT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveHealthSnapshot(snap) {
    try {
      localStorage.setItem(HEALTH_SNAPSHOT_STORAGE_KEY, JSON.stringify(snap));
    } catch {}
  }

  function formatSnapEntry(entry) {
    if (!entry || typeof entry !== 'object') {
      return { exists: false, date: '', count: null, expense: null };
    }
    const date = String(entry.updatedAtIST || entry.date || entry.lastSyncedIST || entry.dateIST || entry.updatedAt || '').trim();
    const rawCount = entry.entries !== undefined ? entry.entries : (entry.activeCount !== undefined ? entry.activeCount : entry.count);
    const count = rawCount !== undefined && rawCount !== null && Number.isFinite(Number(rawCount))
      ? Number(rawCount)
      : null;
    const rawExp = entry.expense !== undefined ? entry.expense : entry.totalExpense;
    const expense = rawExp !== undefined && rawExp !== null && Number.isFinite(Number(rawExp))
      ? Number(rawExp)
      : null;
    const exists = entry.exists === true || (entry.exists === undefined && !!(date || count !== null));
    return { exists, date, count, expense };
  }

  function renderLiveSheetStatusCard(isUpdating = false) {
    const rowsEl = $('live-sheet-rows');
    const badgeEl = $('live-sheet-badge');
    const footerEl = $('live-sheet-footer');
    if (!rowsEl || !badgeEl) return;

    const snap = loadHealthSnapshot();
    const activeLocal = getActiveTransactions();
    const localCount = activeLocal.length;
    const localExpense = activeLocal
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + (Number(t.amount) || 0), 0);

    const hasMain = !!(snap && (snap.lastSyncedIST || snap.activeCount !== undefined));
    const mainCount = hasMain && Number.isFinite(Number(snap.activeCount)) ? Number(snap.activeCount) : 0;
    const mainExpense = hasMain && Number.isFinite(Number(snap.totalExpense)) ? Number(snap.totalExpense) : 0;
    const mainDate = hasMain ? String(snap.lastSyncedIST || state.settings.lastSync || 'Date unknown') : 'Not synced yet';
    const isSyncedMatch = hasMain && !state.settings.pendingSync && mainCount === localCount && Math.round(mainExpense) === Math.round(localExpense);
    const mirrorRaw = String((snap && snap.mirrorStatus) || state.settings.mirrorStatus || 'Not configured').trim();
    const mirrorOk = /^ok/i.test(mirrorRaw) || /synced/i.test(mirrorRaw);
    const hasSnapSupport = !!(snap && snap.snapshotSupport === true);

    if (isUpdating) {
      badgeEl.className = 'snap-status-pill updating';
      badgeEl.textContent = 'Updating...';
    } else if (!hasMain) {
      badgeEl.className = 'snap-status-pill muted';
      badgeEl.textContent = 'Not synced';
    } else if (isSyncedMatch) {
      badgeEl.className = 'snap-status-pill ok';
      badgeEl.textContent = 'OK';
    } else {
      badgeEl.className = 'snap-status-pill warn';
      badgeEl.textContent = 'Needs Sync';
    }

    const s7 = formatSnapEntry(snap && snap.snap7d);
    const s30 = formatSnapEntry(snap && snap.snap30d);

    const mainRight = hasMain
      ? `<div class="snap-row-val expense">${formatINR(mainExpense)}</div><div class="snap-row-meta">${mainCount.toLocaleString('en-IN')} entries</div>`
      : `<div class="snap-row-val muted-val">No backup yet</div>`;

    const mirrorRight = mirrorOk
      ? `<div class="snap-row-val" style="color:var(--green)">OK</div><div class="snap-row-meta">${escapeHTML(mirrorRaw.replace(/^OK\s*\(?|\)?$/g, '').trim() || 'Synced')}</div>`
      : `<div class="snap-row-val muted-val">${escapeHTML(mirrorRaw || 'Pending')}</div>`;

    const buildRollingLeftSub = (parsed, fallbackText) => {
      if (parsed.exists && parsed.date) return escapeHTML(parsed.date.replace(/:\d{2}(\s*IST)?$/i, '$1'));
      return escapeHTML(fallbackText);
    };

    const buildRollingRight = (parsed) => {
      if (parsed.exists) {
        if (parsed.expense !== null) {
          return `<div class="snap-row-val expense">${formatINR(parsed.expense)}</div><div class="snap-row-meta">${parsed.count !== null ? `${parsed.count.toLocaleString('en-IN')} entries` : 'Saved'}</div>`;
        }
        return `<div class="snap-row-val">${parsed.count !== null ? `${parsed.count.toLocaleString('en-IN')} entries` : 'Saved'}</div>`;
      }
      if (hasSnapSupport) {
        return `<div class="snap-row-val muted-val">Pending next sync</div>`;
      }
      return `<div class="snap-row-val muted-val">Redeploy Apps Script to enable</div>`;
    };

    rowsEl.innerHTML = `
      <div class="snap-row">
        <div class="snap-row-left">
          <div class="snap-row-title">Main Sheet</div>
          <div class="snap-row-sub">${escapeHTML(mainDate.replace(/:\d{2}(\s*IST)?$/i, '$1'))}</div>
        </div>
        <div class="snap-row-right">${mainRight}</div>
      </div>
      <div class="snap-row">
        <div class="snap-row-left">
          <div class="snap-row-title">2nd Mirror Sheet</div>
          <div class="snap-row-sub">Secondary Google Sheet copy</div>
        </div>
        <div class="snap-row-right">${mirrorRight}</div>
      </div>
      <div class="snap-row">
        <div class="snap-row-left">
          <div class="snap-row-title">7-Day Snapshot (7d)</div>
          <div class="snap-row-sub">${buildRollingLeftSub(s7, 'Rolling weekly restore point')}</div>
        </div>
        <div class="snap-row-right">${buildRollingRight(s7)}</div>
      </div>
      <div class="snap-row">
        <div class="snap-row-left">
          <div class="snap-row-title">30-Day Snapshot (30d)</div>
          <div class="snap-row-sub">${buildRollingLeftSub(s30, 'Monthly restore point')}</div>
        </div>
        <div class="snap-row-right">${buildRollingRight(s30)}</div>
      </div>
      <div class="snap-row">
        <div class="snap-row-left">
          <div class="snap-row-title">This Device (Local)</div>
          <div class="snap-row-sub">IndexedDB active records (all types)</div>
        </div>
        <div class="snap-row-right">
          <div class="snap-row-val expense">${formatINR(localExpense)}</div>
          <div class="snap-row-meta">${localCount.toLocaleString('en-IN')} entries</div>
        </div>
      </div>
    `;

    if (footerEl) {
      if (snap && Number(snap.checkedAt) > 0) {
        const dt = new Date(Number(snap.checkedAt));
        footerEl.textContent = `Cached check: ${dt.toLocaleDateString('en-IN')} ${dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} • Instant offline view`;
      } else {
        footerEl.textContent = 'Instant cache • Updates automatically on Sync or Health Check';
      }
    }
  }

  async function refreshHealthSnapshotSilent() {
    const url = (state.settings.sheetsUrl || '').trim();
    if (!url || !/^https?:\/\//i.test(url) || !navigator.onLine) return;
    renderLiveSheetStatusCard(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'health', secret: state.settings.syncSecret || '' })
      });
      const cloud = await res.json();
      if (cloud && cloud.status === 'OK') {
        const cloudSchemaVer = Number(cloud.schemaVersion || (cloud.meta && cloud.meta.SchemaVersion) || 0);
        if (cloudSchemaVer) await saveSetting('sheetSchemaVersion', cloudSchemaVer);
        saveHealthSnapshot({
          lastSyncedIST: (cloud.meta && cloud.meta.LastSyncedIST) || state.settings.lastSync || '',
          cloudVersion: Number(cloud.meta && cloud.meta.CloudVersion) || 0,
          activeCount: Number(cloud.activeCount) || 0,
          totalIncome: Number(cloud.totalIncome) || 0,
          totalExpense: Number(cloud.totalExpense) || 0,
          mirrorStatus: (cloud.meta && cloud.meta.MirrorStatus) || 'Not configured',
          snapshotSupport: cloud.snapshotSupport === true,
          snap7d: cloud.snap7d || (cloud.snapshots && cloud.snapshots.d7) || null,
          snap30d: cloud.snap30d || (cloud.snapshots && cloud.snapshots.d30) || null,
          checkedAt: Date.now()
        });
      }
    } catch {
      // Fail silently in background (offline / CORS / unreachable)
    } finally {
      renderLiveSheetStatusCard(false);
    }
  }

  function openCloudBackupPage() {
    const el = $('cloud-backup-screen');
    if (!el) return;
    el.classList.add('active');
    el.setAttribute('aria-hidden', 'false');
    syncSettingsUI();
    renderLiveSheetStatusCard(false);
    pushUiState('cloud-backup');
    syncBottomNav();
    refreshHealthSnapshotSilent();
  }

  function closeCloudBackupPage(fromPop = false) {
    const el = $('cloud-backup-screen');
    if (!el) return;
    const wasActive = el.classList.contains('active');
    el.classList.remove('active');
    el.setAttribute('aria-hidden', 'true');
    if (wasActive && !fromPop) popUiState('cloud-backup');
    syncSettingsUI();
    syncBottomNav();
  }

  function openSettingsPage() {
    $('settings-screen').classList.add('active');
    syncSettingsUI();
    pushUiState('settings');
    syncBottomNav();
  }
  function closeSettingsPage(fromPop = false) {
    const wasActive = $('settings-screen').classList.contains('active');
    $('settings-screen').classList.remove('active');
    if (wasActive && !fromPop) popUiState('settings');
    render();
  }

  // -------------------- v26: Full-Screen 6/12-Month Trends & MoM Insights --------------------
  function buildSmoothPath(pts) {
    if (!pts || pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }

  function renderSpendPaceCard(isDark, axisText, gridColor, cardBg) {
    const card = $('trends-pace-card');
    const svg = $('trends-pace-svg');
    const badge = $('trends-pace-badge');
    const legend = $('trends-pace-legend');
    if (!card || !svg) return;

    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth();
    const curYM = `${y}-${String(m + 1).padStart(2, '0')}`;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayDay = Math.min(daysInMonth, Math.max(1, today.getDate()));
    const allowFuture = !!state.settings.futureRecords;
    const todayISO = getTodayISO();

    const curDaily = new Array(daysInMonth + 1).fill(0);
    const pastMonths = {};
    for (const tx of getActiveTransactions()) {
      if (tx.type !== 'expense' || !tx.date) continue;
      if (!allowFuture && tx.date > todayISO) continue;
      const amt = Number(tx.amount) || 0;
      if (amt <= 0) continue;
      const ym = tx.date.slice(0, 7);
      const day = Math.min(daysInMonth, Math.max(1, Number(tx.date.slice(8, 10)) || 1));
      if (ym === curYM) {
        if (day <= todayDay || allowFuture) curDaily[day] += amt;
      } else if (ym < curYM) {
        if (!pastMonths[ym]) pastMonths[ym] = new Array(daysInMonth + 1).fill(0);
        pastMonths[ym][day] += amt;
      }
    }

    const pastKeys = Object.keys(pastMonths);
    const curCum = [];
    const avgCum = [];
    let cSum = 0;
    let aSum = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      cSum += curDaily[d];
      curCum.push(cSum);
      if (pastKeys.length > 0) {
        const dayAvg = pastKeys.reduce((s, k) => s + (pastMonths[k][d] || 0), 0) / pastKeys.length;
        aSum += dayAvg;
        avgCum.push(aSum);
      } else {
        avgCum.push(0);
      }
    }

    const curTodayVal = curCum[todayDay - 1] || 0;
    const avgTodayVal = pastKeys.length > 0 ? Math.round(avgCum[todayDay - 1] || 0) : 0;
    const isBelowPace = pastKeys.length === 0 ? true : curTodayVal <= avgTodayVal;
    const lineColor = isBelowPace ? '#69C988' : '#E87D84';
    const areaFill = isBelowPace ? 'rgba(105,201,136,0.22)' : 'rgba(232,125,132,0.22)';
    const avgStroke = isDark ? '#FBBF24' : '#D97706';

    if (badge) {
      badge.textContent = pastKeys.length > 0
        ? `Day ${todayDay} • ${formatCompactINR(curTodayVal)} vs Avg ${formatCompactINR(avgTodayVal)}`
        : `Day ${todayDay} • ${formatCompactINR(curTodayVal)}`;
      badge.className = `trends-header-pill ${isBelowPace ? 'good' : 'warn'}`;
    }

    const W = 360, H = 165;
    const padL = 42, padR = 12, padT = 16, padB = 26;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const maxVal = Math.max(curCum[todayDay - 1] || 0, ...avgCum, 100);
    const yMax = Math.ceil((maxVal * 1.15) / 100) * 100 || 100;
    const xAt = (day) => padL + ((day - 1) / Math.max(1, daysInMonth - 1)) * cw;
    const yAt = (val) => padT + ch - (val / yMax) * ch;

    const parts = [];
    [0, 0.5, 1].forEach((f) => {
      const yPos = padT + ch - f * ch;
      parts.push(`<line x1="${padL}" y1="${yPos.toFixed(1)}" x2="${W - padR}" y2="${yPos.toFixed(1)}" stroke="${gridColor}" stroke-width="${f === 0 ? '1' : '0.8'}" />`);
      parts.push(`<text x="${padL - 5}" y="${(yPos + 3.5).toFixed(1)}" text-anchor="end" font-size="8.5" fill="${axisText}">${formatCompactINR(yMax * f)}</text>`);
    });

    // X-axis ticks: 1, 10, 20, lastDay
    const xTicks = Array.from(new Set([1, 10, 20, daysInMonth]));
    xTicks.forEach((d) => {
      parts.push(`<text x="${xAt(d).toFixed(1)}" y="${H - 8}" text-anchor="${d === 1 ? 'start' : (d === daysInMonth ? 'end' : 'middle')}" font-size="9" fill="${axisText}">${d}</text>`);
    });

    if (pastKeys.length > 0) {
      const avgPts = avgCum.map((v, i) => ({ x: xAt(i + 1), y: yAt(v) }));
      parts.push(`<path d="${buildSmoothPath(avgPts)}" fill="none" stroke="${avgStroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.88" />`);
    }

    const curPts = curCum.slice(0, todayDay).map((v, i) => ({ x: xAt(i + 1), y: yAt(v) }));
    if (curPts.length > 0) {
      const curLinePath = buildSmoothPath(curPts);
      const lastPt = curPts[curPts.length - 1];
      const baseY = (padT + ch).toFixed(1);
      const areaPath = `${curLinePath} L ${lastPt.x.toFixed(1)} ${baseY} L ${curPts[0].x.toFixed(1)} ${baseY} Z`;
      parts.push(`<path d="${areaPath}" fill="${areaFill}" />`);
      parts.push(`<path d="${curLinePath}" fill="none" stroke="${lineColor}" stroke-width="2.2" stroke-linecap="round" />`);
      parts.push(`<circle cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="7" fill="${lineColor}" opacity="0.26" />`);
      parts.push(`<circle cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="3.8" fill="${lineColor}" stroke="${cardBg}" stroke-width="1.5" />`);
    }

    svg.innerHTML = parts.join('');
    if (legend) {
      legend.innerHTML = `<span><i style="background:${lineColor}"></i>This Month</span>${pastKeys.length > 0 ? `<span><i style="background:${avgStroke}"></i>Avg Pace (${pastKeys.length}m)</span>` : `<span>Add more months for avg pace</span>`}`;
    }
  }

  function renderTop5SpendsCard(yearStr, allowFuture, todayISO) {
    const card = $('trends-top5-card');
    const titleEl = $('trends-top5-title');
    const badgeEl = $('trends-top5-badge');
    const listEl = $('trends-top5-list');
    if (!card || !listEl) return;

    if (titleEl) titleEl.textContent = `Top 5 Biggest Spends (${yearStr})`;
    const expenses = getActiveTransactions()
      .filter((tx) => tx.type === 'expense' && tx.date && tx.date.slice(0, 4) === String(yearStr) && (allowFuture || tx.date <= todayISO) && (Number(tx.amount) || 0) > 0)
      .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
      .slice(0, 5);

    if (badgeEl) {
      const sumTop5 = expenses.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      badgeEl.textContent = expenses.length > 0 ? formatCompactINR(sumTop5) : '—';
      badgeEl.className = 'trends-header-pill';
    }

    if (expenses.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="padding:14px 8px;">No expenses recorded in ${escapeHTML(String(yearStr))}.</div>`;
      return;
    }

    listEl.innerHTML = expenses.map((tx, idx) => {
      const cat = getCategory('expense', tx.category);
      const smartSvg = SMART_ICON_MAP[(cat.name || '').trim().toLowerCase()] || cat.svg;
      const title = tx.note ? tx.note : cat.name;
      return `
        <div class="trends-top5-row" style="animation-delay:${idx * 35}ms">
          <div class="trends-top5-left">
            <span class="trends-top5-rank">${idx + 1}</span>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="${cat.color}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">${smartSvg}</svg>
            <div class="trends-top5-info">
              <span class="trends-top5-name">${escapeHTML(title)}</span>
              <span class="trends-top5-sub">${escapeHTML(cat.name)} • ${escapeHTML(formatReadableDate(tx.date, true))}</span>
            </div>
          </div>
          <span class="trends-top5-amt">${formatINR(tx.amount)}</span>
        </div>
      `;
    }).join('');
  }

  function buildCategorySparklineMarkup(series, months, color, isDark, axisText) {
    const vals = series.map((v) => Number(v) || 0);
    const maxV = Math.max(...vals, 1);
    const minV = Math.min(...vals);
    const avgV = Math.round(vals.reduce((s, v) => s + v, 0) / Math.max(1, vals.length));
    const W = 316, H = 68;
    const padL = 8, padR = 8, padT = 10, padB = 18;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const pts = vals.map((v, i) => ({
      x: padL + (i / Math.max(1, vals.length - 1)) * cw,
      y: padT + ch - (v / maxV) * ch
    }));
    const lineD = buildSmoothPath(pts);
    const last = pts[pts.length - 1];
    const baseY = (padT + ch).toFixed(1);
    const areaD = `${lineD} L ${last.x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
    const gridC = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    return `
      <div class="trends-spark-box">
        <div class="trends-spark-stats">
          <span>Min <strong>${formatCompactINR(minV)}</strong></span>
          <span>Avg <strong>${formatCompactINR(avgV)}/mo</strong></span>
          <span>Max <strong>${formatCompactINR(maxV)}</strong></span>
        </div>
        <svg class="trends-spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
          <line x1="${padL}" y1="${baseY}" x2="${W - padR}" y2="${baseY}" stroke="${gridC}" stroke-width="1" />
          <path d="${areaD}" fill="${color}" fill-opacity="0.18" />
          <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" />
          ${pts.map((pt, i) => `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${i === pts.length - 1 ? 3 : 1.7}" fill="${color}" />`).join('')}
          <text x="${padL}" y="${H - 4}" font-size="8.2" fill="${axisText}">${escapeHTML(months[0].label)}</text>
          <text x="${W - padR}" y="${H - 4}" text-anchor="end" font-size="8.2" fill="${axisText}">${escapeHTML(months[months.length - 1].label)}</text>
        </svg>
      </div>
    `;
  }

  function openTrendsScreen() {
    state.trendsChartMode = 'yearly';
    state.trendsSelectedIdx = null;
    state.trendsMomShowAll = false;
    state.trendsCatsShowAll = false;
    state.trendsExpandedCatId = null;
    $('trends-screen').classList.add('active');
    renderTrendsScreen();
    pushUiState('trends');
    syncBottomNav();
  }

  function closeTrendsScreen(fromPop = false) {
    const wasActive = $('trends-screen').classList.contains('active');
    $('trends-screen').classList.remove('active');
    if (wasActive && !fromPop) popUiState('trends');
    syncBottomNav();
  }

  function getTrendMonthKeys(range) {
    const today = new Date();
    const keys = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${MONTH_SHORT[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
      keys.push({ ym, shortMonth: MONTH_SHORT[d.getMonth()], label });
    }
    return keys;
  }

  function formatCompactINR(num) {
    const val = Number(num) || 0;
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    const trimZero = (s) => s.replace(/\.0$/, '');
    if (abs >= 10000000) return `${sign}₹${trimZero((abs / 10000000).toFixed(1))}Cr`;
    if (abs >= 100000) return `${sign}₹${trimZero((abs / 100000).toFixed(1))}L`;
    if (abs >= 1000) return `${sign}₹${trimZero((abs / 1000).toFixed(1))}k`;
    return `${sign}₹${Math.round(abs)}`;
  }

  function renderTrendsScreen() {
    state.account = 'all';
    const subEl = $('trends-account-subtitle');
    if (subEl) subEl.textContent = ACCOUNT_LABELS[state.account] || 'All accounts';

    const mode = ['yearly', 'categories', 'expense', 'mom'].includes(state.trendsChartMode)
      ? state.trendsChartMode
      : 'yearly';
    state.trendsChartMode = mode;
    // v30: Fixed 12M rolling window for Top Cats & Expense (6M/12M toggle removed)
    state.trendsRange = 12;

    document.querySelectorAll('#trends-chart-tabs .trends-tab-btn').forEach((tb) => {
      const active = tb.getAttribute('data-chart') === mode;
      tb.classList.toggle('active', active);
      tb.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const chartCard = $('trends-chart-card');
    const overallSparkEl = $('trends-overall-spark-card');
    const sumGridEl = $('trends-summary-grid');
    const paceCardEl = $('trends-pace-card');
    const top5CardEl = $('trends-top5-card');
    const momPanelEl = $('trends-mom-panel');
    const isMomTab = mode === 'mom';
    if (chartCard) chartCard.classList.toggle('hidden', isMomTab);
    if (overallSparkEl) overallSparkEl.classList.toggle('hidden', mode !== 'categories');
    if (sumGridEl) sumGridEl.classList.toggle('hidden', isMomTab);
    if (paceCardEl) paceCardEl.classList.toggle('hidden', mode !== 'expense');
    if (top5CardEl) top5CardEl.classList.toggle('hidden', mode !== 'yearly');
    if (momPanelEl) momPanelEl.classList.toggle('hidden', !isMomTab);

    const allowFuture = !!state.settings.futureRecords;
    const months = getTrendMonthKeys(12);
    const monthSet = new Set(months.map((m) => m.ym));
    const buckets = {};
    months.forEach((m) => { buckets[m.ym] = { income: 0, expense: 0 }; });

    const catWindowTotals = {};
    const catMonthlySeries = {};
    const yearMap = {};

    const todayISO = getTodayISO();
    const curYM = todayISO.slice(0, 7);
    const todayDate = new Date();
    const prevDate = new Date(todayDate.getFullYear(), todayDate.getMonth() - 1, 1);
    const prevYM = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    const prevMonthShort = MONTH_SHORT[prevDate.getMonth()];

    const curCatTotals = {};
    const prevCatTotals = {};

    for (const tx of getExpenseTransactions()) {
      if (!tx.date || (!allowFuture && tx.date > todayISO)) continue;
      const ym = tx.date.slice(0, 7);
      const yr = tx.date.slice(0, 4);
      const amt = Number(tx.amount) || 0;
      if (/^\d{4}$/.test(yr)) {
        if (!yearMap[yr]) yearMap[yr] = { year: yr, income: 0, expense: 0 };
        yearMap[yr].expense += amt;
      }
      if (monthSet.has(ym)) {
        buckets[ym].expense += amt;
        catWindowTotals[tx.category] = (catWindowTotals[tx.category] || 0) + amt;
        if (!catMonthlySeries[tx.category]) catMonthlySeries[tx.category] = {};
        catMonthlySeries[tx.category][ym] = (catMonthlySeries[tx.category][ym] || 0) + amt;
      }
      if (ym === curYM) curCatTotals[tx.category] = (curCatTotals[tx.category] || 0) + amt;
      else if (ym === prevYM) prevCatTotals[tx.category] = (prevCatTotals[tx.category] || 0) + amt;
    }

    const years = Object.values(yearMap).sort((a, b) => a.year.localeCompare(b.year));

    // v33 Pure Expense Mode: 2 clean Expense-only KPI cards (zero Income / Net Savings)
    const sumIncome = 0;
    const sumExpense = mode === 'yearly'
      ? years.reduce((s, y) => s + y.expense, 0)
      : months.reduce((s, m) => s + buckets[m.ym].expense, 0);
    const divisor = mode === 'yearly' ? Math.max(1, years.length) : Math.max(1, months.length);
    const avgExpense = Math.round(sumExpense / divisor);
    const sumGrid = $('trends-summary-grid');
    if (sumGrid) {
      const avgLabelSuffix = mode === 'yearly' ? '/yr' : '/mo';
      const totalLabel = mode === 'yearly' ? 'All-Time Expense' : '12M Total Expense';
      sumGrid.classList.add('two-cols');
      sumGrid.innerHTML = `
        <div class="trends-sum-box">
          <span class="trends-sum-label">Avg Expense${avgLabelSuffix}</span>
          <span class="trends-sum-val expense">${formatINR(avgExpense)}</span>
        </div>
        <div class="trends-sum-box">
          <span class="trends-sum-label">${totalLabel}</span>
          <span class="trends-sum-val expense">${formatINR(sumExpense)}</span>
        </div>
      `;
    }

    const svg = $('trends-chart-svg');
    const catsPanel = $('trends-cats-panel');
    const emptyEl = $('trends-empty-state');
    const legend = $('trends-chart-legend');
    const banner = $('trends-selected-banner');

    const isDark = !!state.settings.darkTheme;
    const axisText = isDark ? '#9CA3AF' : '#64748B';
    const gridColor = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.22)';
    const zeroLineColor = isDark ? 'rgba(226,232,240,0.48)' : 'rgba(51,65,85,0.45)';
    const avgStroke = isDark ? '#FBBF24' : '#D97706';
    const cardBg = isDark ? '#2D2D2D' : '#FFFFFF';
    const labelMain = isDark ? '#E5E7EB' : '#1E293B';
    const greenBar = '#69C988';
    const redBar = '#E87D84';

    const showEmpty = (msg) => {
      if (svg) { svg.classList.add('hidden'); svg.innerHTML = ''; }
      if (catsPanel) { catsPanel.classList.add('hidden'); catsPanel.innerHTML = ''; }
      if (emptyEl) { emptyEl.classList.remove('hidden'); emptyEl.textContent = msg; }
      if (banner) banner.textContent = 'No data in this view yet';
      if (legend) legend.innerHTML = '';
    };

    const windowHasAny = sumIncome > 0 || sumExpense > 0;

    if (!isMomTab && mode === 'categories') {
      const catList = Object.entries(catWindowTotals)
        .filter(([, amt]) => amt > 0)
        .map(([catId, amt]) => ({ catId, amt, cat: getCategory('expense', catId) }))
        .sort((a, b) => b.amt - a.amt);
      if (catList.length === 0) {
        if (overallSparkEl) { overallSparkEl.classList.add('hidden'); overallSparkEl.innerHTML = ''; }
        showEmpty('No expenses found in this window yet. Add an expense to see top categories.');
      } else {
        if (overallSparkEl) {
          const totalSeries = months.map((m) => buckets[m.ym].expense || 0);
          overallSparkEl.classList.remove('hidden');
          overallSparkEl.innerHTML = `
            <div class="trends-card-header trends-card-header-split">
              <span>Overall (All Categories) • 12M Trend</span>
            </div>
            ${buildCategorySparklineMarkup(totalSeries, months, '#E87D84', isDark, axisText)}
          `;
        }
        if (svg) svg.classList.add('hidden');
        if (emptyEl) emptyEl.classList.add('hidden');
        if (catsPanel) catsPanel.classList.remove('hidden');

        const grandTotal = catList.reduce((s, c) => s + c.amt, 0) || 1;
        const maxCatAmt = catList[0].amt || 1;
        const hasOverflow = catList.length > 8;
        const displayRows = (state.trendsCatsShowAll || !hasOverflow)
          ? catList
          : [
              ...catList.slice(0, 8),
              {
                catId: '__others_rem__',
                amt: catList.slice(8).reduce((s, c) => s + c.amt, 0),
                cat: { name: `Others (${catList.length - 8} more)`, color: '#94A3B8', svg: SMART_ICON_MAP['others'] },
                isRemainder: true
              }
            ];

        if (state.trendsSelectedIdx === null || state.trendsSelectedIdx >= displayRows.length) {
          state.trendsSelectedIdx = 0;
        }
        const selRow = displayRows[state.trendsSelectedIdx];
        if (banner) {
          const pct = Math.round((selRow.amt / grandTotal) * 100);
          const monthlyAvg = Math.round(selRow.amt / months.length);
          banner.textContent = `${selRow.cat.name} • ${formatINR(selRow.amt)} (${pct}%) • Avg ${formatINR(monthlyAvg)}/mo`;
        }
        if (catsPanel) {
          catsPanel.innerHTML = displayRows.map((row, idx) => {
            const pct = Math.round((row.amt / grandTotal) * 100);
            const pctLbl = pct === 0 ? '<1%' : `${pct}%`;
            const barW = Math.max(3, Math.round((row.amt / maxCatAmt) * 100));
            const smartSvg = SMART_ICON_MAP[(row.cat.name || '').trim().toLowerCase()] || row.cat.svg;
            const isExpanded = !row.isRemainder && state.trendsExpandedCatId === row.catId;
            let sparkHtml = '';
            if (isExpanded) {
              const sMap = catMonthlySeries[row.catId] || {};
              const series = months.map((m) => sMap[m.ym] || 0);
              sparkHtml = buildCategorySparklineMarkup(series, months, row.cat.color, isDark, axisText);
            }
            return `
              <div class="trends-cat-item${isExpanded ? ' expanded' : ''}">
                <button type="button" class="trends-cat-row${idx === state.trendsSelectedIdx ? ' active' : ''}" data-trend-cat-idx="${idx}" data-trend-cat-id="${escapeHTML(row.catId)}">
                  <div class="trends-cat-row-top">
                    <div class="trends-cat-row-left">
                      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="${row.cat.color}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">${smartSvg}</svg>
                      <span class="trends-cat-row-name">${escapeHTML(row.cat.name)}</span>
                    </div>
                    <span class="trends-cat-row-val">${formatINR(row.amt)} • ${pctLbl}</span>
                  </div>
                  <div class="trends-cat-bar-track">
                    <div class="trends-cat-bar-fill" style="width:${barW}%;background-color:${row.cat.color};"></div>
                  </div>
                </button>
                ${row.isRemainder ? '' : `<div class="trends-spark-collapse${isExpanded ? ' open' : ''}"><div class="trends-spark-inner">${sparkHtml}</div></div>`}
              </div>
            `;
          }).join('') + (hasOverflow
            ? `<button type="button" id="btn-trends-cats-more" class="trends-more-btn">${state.trendsCatsShowAll ? 'Show top 8' : `Show all (${catList.length})`}</button>`
            : '');

          catsPanel.querySelectorAll('.trends-cat-row').forEach((btn) => {
            btn.addEventListener('click', () => {
              hapticTap(8);
              const idx = Number(btn.getAttribute('data-trend-cat-idx'));
              const cId = btn.getAttribute('data-trend-cat-id');
              state.trendsSelectedIdx = idx;
              if (cId && cId !== '__others_rem__') {
                state.trendsExpandedCatId = state.trendsExpandedCatId === cId ? null : cId;
              } else {
                state.trendsExpandedCatId = null;
              }
              renderTrendsScreen();
            });
          });
          const moreCatsBtn = $('btn-trends-cats-more');
          if (moreCatsBtn) {
            moreCatsBtn.addEventListener('click', () => {
              state.trendsCatsShowAll = !state.trendsCatsShowAll;
              state.trendsSelectedIdx = 0;
              state.trendsExpandedCatId = null;
              renderTrendsScreen();
            });
          }
        }
        if (legend) {
          legend.innerHTML = `<span>Total 12M Expense: ${formatINR(grandTotal)}</span>`;
        }
      }
    } else if (!isMomTab && !windowHasAny) {
      showEmpty(mode === 'yearly'
        ? 'No transactions found yet. Add entries to compare years.'
        : 'No income or expenses in the last 12 months yet.');
    } else if (!isMomTab) {
      if (svg) svg.classList.remove('hidden');
      if (catsPanel) catsPanel.classList.add('hidden');
      if (emptyEl) emptyEl.classList.add('hidden');

      const W = 360, H = 286;
      const padL = 44, padR = 10, padT = 32, padB = 34;
      const chartW = W - padL - padR;
      const chartH = H - padT - padB;
      const parts = [];

      if (mode === 'expense') {
        const count = months.length;
        if (state.trendsSelectedIdx === null || state.trendsSelectedIdx >= count) {
          state.trendsSelectedIdx = count - 1;
        }
        const slotW = chartW / count;
        const maxExp = Math.max(...months.map((m) => buckets[m.ym].expense), avgExpense, 100);
        const yMax = Math.ceil((maxExp * 1.15) / 100) * 100 || 100;

        // Y-axis gridlines (0, mid, max)
        [0, 0.5, 1].forEach((frac) => {
          const y = padT + chartH - frac * chartH;
          const val = yMax * frac;
          parts.push(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${frac === 0 ? zeroLineColor : gridColor}" stroke-width="${frac === 0 ? '1.1' : '0.8'}" />`);
          parts.push(`<text x="${padL - 5}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="9" fill="${axisText}">${formatCompactINR(val)}</text>`);
        });

        // Dotted Average Expense line (drawn BEFORE bar labels so labels always read crisply on top!)
        const avgLineSvg = [];
        if (avgExpense > 0) {
          const avgY = padT + chartH - (avgExpense / yMax) * chartH;
          avgLineSvg.push(`<line x1="${padL}" y1="${avgY.toFixed(1)}" x2="${W - padR}" y2="${avgY.toFixed(1)}" stroke="${avgStroke}" stroke-width="1.25" stroke-dasharray="4 3" stroke-opacity="0.82" />`);
          const pillText = `Avg ${formatCompactINR(avgExpense)}`;
          const pillW = Math.max(58, pillText.length * 5.8 + 12);
          const pillY = 6;
          avgLineSvg.push(`<rect x="${(W - padR - pillW).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="14" rx="7" fill="${isDark ? '#3A3220' : '#FEF3C7'}" stroke="${avgStroke}" stroke-width="0.9" />`);
          avgLineSvg.push(`<text x="${(W - padR - pillW / 2).toFixed(1)}" y="${(pillY + 10).toFixed(1)}" text-anchor="middle" font-size="8.2" font-weight="700" fill="${avgStroke}">${pillText}</text>`);
        }

        const barLabelsSvg = [];
        months.forEach((m, idx) => {
          const exp = buckets[m.ym].expense;
          const isSel = idx === state.trendsSelectedIdx;
          const x0 = padL + idx * slotW;
          const cx = x0 + slotW / 2;
          const bw = Math.min(28, slotW * 0.62);
          const bh = exp > 0 ? Math.max(3, (exp / yMax) * chartH) : 0;
          const by = padT + chartH - bh;
          if (isSel) {
            parts.push(`<rect x="${(x0 + 1).toFixed(1)}" y="${padT - 8}" width="${(slotW - 2).toFixed(1)}" height="${chartH + 10}" rx="4" fill="rgba(105,201,136,0.12)" />`);
          }
          parts.push(`<rect class="tbar-pos" x="${(cx - bw / 2).toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${redBar}" opacity="${isSel ? '1' : '0.82'}" />`);

          // Compact ₹ label above every bar with subtle card-color halo (staggered in 12M mode so zero overlap on 360px)
          const valFont = count === 12 ? '7.2' : '9.5';
          const dy = count === 12 ? (idx % 2 === 0 ? -4 : -13) : -5;
          barLabelsSvg.push(`<text class="trends-bar-val" x="${cx.toFixed(1)}" y="${Math.max(9, by + dy).toFixed(1)}" text-anchor="middle" font-size="${valFont}" font-weight="${isSel ? '700' : '500'}" fill="${isSel ? '#69C988' : labelMain}" style="paint-order:stroke;stroke:${cardBg};stroke-width:3px;stroke-linejoin:round;">${formatCompactINR(exp)}</text>`);

          const xLbl = count === 12 ? m.shortMonth.slice(0, 1) : m.shortMonth;
          barLabelsSvg.push(`<text x="${cx.toFixed(1)}" y="${H - 11}" text-anchor="middle" font-size="${count === 12 ? '9.2' : '11'}" font-weight="${isSel ? '700' : '500'}" fill="${isSel ? '#69C988' : axisText}">${xLbl}</text>`);
          barLabelsSvg.push(`<rect class="trends-bar-hit" data-trend-idx="${idx}" x="${x0.toFixed(1)}" y="0" width="${slotW.toFixed(1)}" height="${H}" fill="transparent" />`);
        });
        parts.push(...avgLineSvg, ...barLabelsSvg);

        const sm = months[state.trendsSelectedIdx];
        const sb = buckets[sm.ym];
        const diffAvg = sb.expense - avgExpense;
        const diffTxt = diffAvg === 0 ? 'at Avg' : (diffAvg > 0 ? `+\u2060${formatINR(diffAvg)} vs Avg` : `-\u2060${formatINR(Math.abs(diffAvg))} vs Avg`);
        if (banner) banner.textContent = `${sm.label} • Spent ${formatINR(sb.expense)} • ${diffTxt}`;
        if (legend) legend.innerHTML = `<span><i style="background:${redBar}"></i>Monthly Expense</span><span><i style="background:${avgStroke}"></i>Avg ${formatCompactINR(avgExpense)}/mo</span>`;
        renderSpendPaceCard(isDark, axisText, gridColor, cardBg);
      } else if (mode === 'yearly') {
        const count = years.length;
        if (state.trendsSelectedIdx === null || state.trendsSelectedIdx >= count) {
          state.trendsSelectedIdx = count - 1;
        }
        const slotW = chartW / count;
        const maxExp = Math.max(...years.map((y) => y.expense), 100);
        const yMax = Math.ceil((maxExp * 1.18) / 100) * 100 || 100;

        [yMax, yMax / 2, 0].forEach((val) => {
          const y = padT + chartH - (val / yMax) * chartH;
          parts.push(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${val === 0 ? zeroLineColor : gridColor}" stroke-width="${val === 0 ? '1.15' : '0.8'}" />`);
          parts.push(`<text x="${padL - 5}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="8.6" fill="${axisText}">${formatCompactINR(val)}</text>`);
        });

        years.forEach((yr, idx) => {
          const isSel = idx === state.trendsSelectedIdx;
          const x0 = padL + idx * slotW;
          const cx = x0 + slotW / 2;
          const bw = Math.min(38, slotW * 0.56);

          if (isSel) {
            parts.push(`<rect x="${(x0 + 1).toFixed(1)}" y="${padT - 8}" width="${(slotW - 2).toFixed(1)}" height="${chartH + 10}" rx="4" fill="rgba(232,125,132,0.12)" />`);
          }

          const eh = yr.expense > 0 ? Math.max(3, (yr.expense / yMax) * chartH) : 0;
          const ey = padT + chartH - eh;
          parts.push(`<rect class="tbar-pos" x="${(cx - bw / 2).toFixed(1)}" y="${ey.toFixed(1)}" width="${bw.toFixed(1)}" height="${eh.toFixed(1)}" rx="3" fill="${redBar}" opacity="${isSel ? '1' : '0.84'}" />`);

          const lblSize = count > 5 ? '7.8' : '9.2';
          parts.push(`<text class="trends-bar-val" x="${cx.toFixed(1)}" y="${Math.max(11, ey - 5).toFixed(1)}" text-anchor="middle" font-size="${lblSize}" font-weight="${isSel ? '700' : '500'}" fill="${isSel ? redBar : labelMain}">${formatCompactINR(yr.expense)}</text>`);
          parts.push(`<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="${count > 5 ? '9.5' : '11'}" font-weight="${isSel ? '700' : '600'}" fill="${isSel ? '#69C988' : axisText}">${yr.year}</text>`);
          parts.push(`<rect class="trends-bar-hit" data-trend-idx="${idx}" x="${x0.toFixed(1)}" y="0" width="${slotW.toFixed(1)}" height="${H}" fill="transparent" />`);
        });

        const sy = years[state.trendsSelectedIdx];
        const avgYrMo = Math.round(sy.expense / 12);
        if (banner) banner.textContent = `${sy.year} • Total Expense ${formatINR(sy.expense)} • Avg ${formatINR(avgYrMo)}/mo`;
        if (legend) legend.innerHTML = `<span><i style="background:${redBar}"></i>Yearly Expense</span>`;
        renderTop5SpendsCard(sy.year, allowFuture, todayISO);
      }

      if (svg) {
        svg.innerHTML = parts.join('');
        svg.querySelectorAll('.trends-bar-hit').forEach((hit) => {
          hit.addEventListener('click', () => {
            state.trendsSelectedIdx = Number(hit.getAttribute('data-trend-idx'));
            renderTrendsScreen();
          });
        });
      }
    }

    // Keep Spend Pace & Top 5 cards hidden cleanly when window has 0 data
    if (!windowHasAny && paceCardEl) paceCardEl.classList.add('hidden');
    if (!windowHasAny && top5CardEl) top5CardEl.classList.add('hidden');

    // Upgrade 2: Clean Rupee-Based MoM Insights (NO confusing extreme % badges!)
    const momTitle = $('trends-mom-title');
    if (momTitle) momTitle.textContent = `MoM Insights (${MONTH_SHORT[todayDate.getMonth()]} vs ${prevMonthShort})`;

    const allCatIds = new Set([...Object.keys(curCatTotals), ...Object.keys(prevCatTotals)]);
    const movers = Array.from(allCatIds).map((catId) => {
      const curSpend = curCatTotals[catId] || 0;
      const prevSpend = prevCatTotals[catId] || 0;
      const diff = curSpend - prevSpend;
      const cat = getCategory('expense', catId);
      let badgeText = formatINR(0);
      let badgeCls = 'flat';
      if (diff > 0) {
        badgeText = `+\u2060${formatINR(diff)}`;
        badgeCls = 'up';
      } else if (diff < 0) {
        badgeText = `-\u2060${formatINR(Math.abs(diff))}`;
        badgeCls = 'down';
      }
      return { catId, cat, curSpend, prevSpend, diff, badgeText, badgeCls };
    }).filter((m) => m.curSpend > 0 || m.prevSpend > 0)
      .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

    const momList = $('trends-mom-list');
    const moreBtn = $('btn-trends-mom-more');
    if (momList) {
      if (movers.length === 0) {
        momList.innerHTML = `<div class="empty-state" style="padding:20px 10px;">Add expenses across two months to see rupee insights.</div>`;
        if (moreBtn) moreBtn.classList.add('hidden');
      } else {
        const shown = state.trendsMomShowAll ? movers : movers.slice(0, 8);
        momList.innerHTML = shown.map((m) => {
          const smartSvg = SMART_ICON_MAP[m.cat.name.trim().toLowerCase()] || m.cat.svg;
          return `
          <div class="trends-mom-row">
            <div class="trends-mom-left">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${m.cat.color}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">${smartSvg}</svg>
              <div class="trends-mom-info">
                <span class="trends-mom-name">${escapeHTML(m.cat.name)}</span>
                <span class="trends-mom-sub">${formatINR(m.curSpend)} vs ${formatINR(m.prevSpend)}</span>
              </div>
            </div>
            <span class="trends-mom-pill ${m.badgeCls}">${escapeHTML(m.badgeText)}</span>
          </div>
        `;
        }).join('');
        if (moreBtn) {
          moreBtn.classList.toggle('hidden', movers.length <= 8);
          moreBtn.textContent = state.trendsMomShowAll ? 'Show top 8' : `Show all (${movers.length})`;
        }
      }
    }
  }
  function openListMode(mode) {
    if (state.showCalendar) {
      state.showCalendar = false;
      popUiState('calendar');
    }
    state.listMode = mode;
    localStorage.setItem('mkh_list_mode', mode);
    if (state.view !== 'list') {
      state.view = 'list';
      pushUiState('list');
    }
    render();
  }

  function toggleView() {
    state.view = state.view === 'chart' ? 'list' : 'chart';
    if (state.view === 'list') pushUiState('list');
    else popUiState('list');
    render();
  }

  // -------------------- Wire Events --------------------
  function bindEvents() {
    $('btn-filter-drawer').addEventListener('click', () => {
      if ($('filter-drawer').classList.contains('open')) closeDrawer(false);
      else openDrawer();
    });
    const closeBtn = $('btn-close-drawer');
    if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer(false));
    $('filter-drawer-backdrop').addEventListener('click', () => closeDrawer(false));
    const btnSettings = $('btn-settings');
    if (btnSettings) btnSettings.addEventListener('click', openSettingsPage);
    $('btn-settings-back').addEventListener('click', () => closeSettingsPage(false));
    const btnOpenCloud = $('btn-open-cloud-backup');
    if (btnOpenCloud) btnOpenCloud.addEventListener('click', openCloudBackupPage);
    const btnCloudBack = $('btn-cloud-backup-back');
    if (btnCloudBack) btnCloudBack.addEventListener('click', () => closeCloudBackupPage(false));
    const btnTrends = $('btn-trends');
    if (btnTrends) btnTrends.addEventListener('click', openTrendsScreen);
    $('btn-drawer-trends').addEventListener('click', () => {
      closeDrawer(false, openTrendsScreen);
    });
    $('btn-trends-back').addEventListener('click', () => closeTrendsScreen(false));

    // v34: Header Sync button
    const hdrSyncBtn = $('btn-header-sync');
    if (hdrSyncBtn) {
      hdrSyncBtn.addEventListener('click', async () => {
        hapticTap(10);
        if (!(state.settings.sheetsUrl || '').trim()) {
          showToast('Add Google Sheet URL in Cloud Sync & Backup');
          openCloudBackupPage();
          return;
        }
        hdrSyncBtn.classList.add('spinning');
        try {
          await runSync(false, false);
        } finally {
          setTimeout(() => hdrSyncBtn.classList.remove('spinning'), 450);
        }
      });
    }

    // v34: 5-Slot Bottom Navigation Bar routing
    const navHome = $('nav-home');
    const navRecords = $('nav-records');
    const navAdd = $('nav-add');
    const navTrends = $('nav-trends');
    const navSettings = $('nav-settings');
    const closeTopPages = () => {
      if ($('cloud-backup-screen')?.classList.contains('active')) closeCloudBackupPage(false);
      if ($('settings-screen')?.classList.contains('active')) closeSettingsPage(false);
      if ($('trends-screen')?.classList.contains('active')) closeTrendsScreen(false);
    };
    if (navHome) {
      navHome.addEventListener('click', () => {
        hapticTap(10);
        closeTopPages();
        if (state.view !== 'chart') {
          state.view = 'chart';
          popUiState('list');
        }
        render();
      });
    }
    if (navRecords) {
      navRecords.addEventListener('click', () => {
        hapticTap(10);
        closeTopPages();
        if (state.view !== 'list') {
          state.view = 'list';
          pushUiState('list');
        }
        render();
      });
    }
    if (navAdd) {
      navAdd.addEventListener('click', () => {
        hapticTap(12);
        openTransactionModal('expense');
      });
    }
    if (navTrends) {
      navTrends.addEventListener('click', () => {
        hapticTap(10);
        if ($('settings-screen')?.classList.contains('active')) closeSettingsPage(false);
        if (!$('trends-screen')?.classList.contains('active')) openTrendsScreen();
        syncBottomNav();
      });
    }
    if (navSettings) {
      navSettings.addEventListener('click', () => {
        hapticTap(10);
        if ($('trends-screen')?.classList.contains('active')) closeTrendsScreen(false);
        if (!$('settings-screen')?.classList.contains('active')) openSettingsPage();
        syncBottomNav();
      });
    }
    $('trends-chart-tabs').querySelectorAll('.trends-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.trendsChartMode = btn.getAttribute('data-chart');
        state.trendsSelectedIdx = null;
        state.trendsCatsShowAll = false;
        renderTrendsScreen();
      });
    });
    $('btn-trends-mom-more').addEventListener('click', () => { state.trendsMomShowAll = !state.trendsMomShowAll; renderTrendsScreen(); });

    // Search
    $('btn-search').addEventListener('click', () => {
      const bar = $('search-bar');
      const willOpen = bar.classList.contains('hidden');
      if (willOpen) {
        // Bug 3 fix: push 'list' before 'search' when opened from Chart so Back #1 -> List, Back #2 -> Chart
        if (state.view !== 'list') {
          state.view = 'list';
          pushUiState('list');
        }
        bar.classList.remove('hidden');
        pushUiState('search');
        render();
        $('search-input').focus();
      } else {
        $('search-input').blur();
        bar.classList.add('hidden');
        state.searchQuery = '';
        $('search-input').value = '';
        popUiState('search');
        render();
      }
    });
    $('search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      if (state.view !== 'list') state.view = 'list';
      render();
    });
    $('btn-search-clear').addEventListener('click', () => {
      $('search-input').blur();
      state.searchQuery = '';
      $('search-input').value = '';
      const wasVisible = !$('search-bar').classList.contains('hidden');
      $('search-bar').classList.add('hidden');
      if (wasVisible) popUiState('search');
      render();
    });
    $('btn-clear-cat-filter').addEventListener('click', () => {
      const hadDateFilter = !!state.activeDateFilter;
      state.categoryFilter = null;
      state.activeDateFilter = null;
      if (hadDateFilter) popUiState('date-filter');
      render();
    });

    // Period & View switches
    $('btn-prev-period').addEventListener('click', () => shiftPeriod(-1));
    $('btn-next-period').addEventListener('click', () => shiftPeriod(1));
    const balBtn = $('btn-balance');
    if (balBtn) balBtn.addEventListener('click', () => { hapticTap(10); toggleView(); });
    const balTopBtn = $('btn-balance-top');
    if (balTopBtn) balTopBtn.addEventListener('click', () => { hapticTap(10); toggleView(); });
    const sideLeftBtn = $('btn-side-list-left');
    if (sideLeftBtn) sideLeftBtn.addEventListener('click', () => { hapticTap(10); openListMode('category'); });
    const sideRightBtn = $('btn-side-list-right');
    if (sideRightBtn) sideRightBtn.addEventListener('click', () => { hapticTap(10); openListMode('date'); });
    const toggleListBtn = $('btn-toggle-from-list');
    if (toggleListBtn) toggleListBtn.addEventListener('click', () => { hapticTap(10); toggleView(); });
    $('btn-calendar-toggle').addEventListener('click', () => {
      state.showCalendar = !state.showCalendar;
      if (state.showCalendar) pushUiState('calendar');
      else popUiState('calendar');
      render();
    });
    $('btn-sort-toggle').addEventListener('click', () => {
      if (state.showCalendar) {
        state.showCalendar = false;
        popUiState('calendar');
      }
      state.listMode = state.listMode === 'date'
        ? 'category'
        : (state.listMode === 'category' ? 'amount' : 'date');
      localStorage.setItem('mkh_list_mode', state.listMode);
      render();
      const msg = state.listMode === 'category'
        ? 'Sorted: Category-wise (Highest → Lowest)'
        : (state.listMode === 'amount'
          ? 'Sorted: Top Spends (Highest first)'
          : 'Sorted: Date-wise (Newest first)');
      showToast(msg);
    });

    // Add button (single centered + Expense button in v33)
    const addExpBtn = $('btn-add-expense');
    if (addExpBtn) addExpBtn.addEventListener('click', () => { hapticTap(10); openTransactionModal('expense'); });
    const addIncBtn = $('btn-add-income');
    if (addIncBtn) addIncBtn.addEventListener('click', () => { hapticTap(10); openTransactionModal('expense'); });

    // Drawer account & period buttons
    // v30: account-selector removed (locked silently to single combined 'all' view)
    const accSel = $('account-selector');
    if (accSel) {
      accSel.addEventListener('change', (e) => {
        state.account = e.target.value;
        closeDrawer();
        render();
      });
    }
    document.querySelectorAll('.period-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-period');
        if (p === 'interval') {
          closeDrawer();
          $('date-modal-title').textContent = 'Custom Interval';
          $('date-start-label').textContent = 'Start date';
          $('date-end-wrap').classList.remove('hidden');
          $('filter-start-date').value = state.customStart || formatDateISO(new Date(state.anchorDate.getFullYear(), state.anchorDate.getMonth(), 1));
          $('filter-end-date').value = state.customEnd || getTodayISO();
          $('date-modal-backdrop').dataset.mode = 'interval';
          $('date-modal-backdrop').classList.remove('hidden');
          pushUiState('date-modal');
          return;
        }
        if (p === 'date') {
          closeDrawer();
          $('date-modal-title').textContent = 'Choose Date';
          $('date-start-label').textContent = 'Select date';
          $('date-end-wrap').classList.add('hidden');
          $('filter-start-date').value = formatDateISO(state.anchorDate);
          $('date-modal-backdrop').dataset.mode = 'date';
          $('date-modal-backdrop').classList.remove('hidden');
          pushUiState('date-modal');
          return;
        }
        state.periodType = p;
        clampAnchorToCurrentIfNeeded();
        closeDrawer();
        render();
      });
    });

    $('btn-close-date-modal').addEventListener('click', () => {
      $('date-modal-backdrop').classList.add('hidden');
      popUiState('date-modal');
    });
    $('date-filter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const todayISO = getTodayISO();
      const rawStart = $('filter-start-date').value;
      if (!rawStart) return;
      const startVal = rawStart > todayISO ? todayISO : rawStart;
      if ($('date-modal-backdrop').dataset.mode === 'interval') {
        const rawEnd = $('filter-end-date').value || startVal;
        const endVal = rawEnd > todayISO ? todayISO : rawEnd;
        state.periodType = 'interval';
        state.customStart = startVal <= endVal ? startVal : endVal;
        state.customEnd = startVal <= endVal ? endVal : startVal;
      } else {
        state.periodType = 'date';
        state.anchorDate = parseISODate(startVal);
      }
      clampAnchorToCurrentIfNeeded();
      $('date-modal-backdrop').classList.add('hidden');
      popUiState('date-modal');
      render();
    });

    // v30: Recurring Entry Button, Bottom Sheet & Settings Manager
    $('btn-entry-recurring').addEventListener('click', () => openRecurringSheet(null));
    $('btn-open-recurring-list').addEventListener('click', openRecurringRulesManager);
    $('btn-close-recurring-list').addEventListener('click', () => {
      $('recurring-list-modal-backdrop').classList.add('hidden');
      popUiState('recurring-list-modal');
    });
    $('rec-start-input').addEventListener('change', (e) => {
      if (!state.recDraft || !e.target.value) return;
      state.recDraft.startOn = e.target.value;
      if (state.recDraft.stopOn && state.recDraft.stopOn < state.recDraft.startOn) {
        state.recDraft.stopOn = state.recDraft.startOn;
      }
      renderRecurringBottomSheet();
    });
    $('rec-stop-input').addEventListener('change', (e) => {
      if (!state.recDraft) return;
      const val = e.target.value;
      if (!val) state.recDraft.stopOn = null;
      else state.recDraft.stopOn = val < state.recDraft.startOn ? state.recDraft.startOn : val;
      renderRecurringBottomSheet();
    });
    $('btn-rec-reminder').addEventListener('click', () => {
      if (!state.recDraft) return;
      state.recDraft.reminder = state.recDraft.reminder === 'ON' ? 'NEVER' : 'ON';
      renderRecurringBottomSheet();
    });
    document.querySelectorAll('#rec-freq-list .rec-freq-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.recDraft) return;
        state.recDraft.frequency = btn.getAttribute('data-freq');
        renderRecurringBottomSheet();
      });
    });
    $('btn-rec-mode-same').addEventListener('click', () => {
      if (!state.recDraft) return;
      state.recDraft.monthMode = 'sameDay';
      renderRecurringBottomSheet();
    });
    $('btn-rec-mode-last').addEventListener('click', () => {
      if (!state.recDraft) return;
      state.recDraft.monthMode = 'lastDay';
      renderRecurringBottomSheet();
    });
    $('btn-rec-cancel').addEventListener('click', closeRecurringSheet);
    const recScopeBd = $('rec-scope-modal-backdrop');
    if (recScopeBd) {
      recScopeBd.addEventListener('click', (e) => {
        if (e.target === recScopeBd) closeRecurringScopeSheet();
      });
    }
    $('btn-rec-remove').addEventListener('click', async () => {
      if (!state.recDraft) return;
      const targetId = state.recDraft.ruleId;
      if (targetId) {
        const nextRules = (state.settings.recurringRules || []).map((r) =>
          r && r.id === targetId ? { ...r, active: false, updatedAt: Date.now() } : r
        );
        await saveSetting('recurringRules', nextRules);
        queueSync();
      }
      if (state.recEditingFromManager) {
        renderRecurringRulesManager();
      } else {
        state.entryRecurringConfig = null;
        if (!state.editingTxId) state.entryRecurringRuleId = null;
        updateEntryUI();
      }
      syncSettingsUI();
      closeRecurringSheet();
      showToast('Recurring stopped (past entries kept)');
    });
    $('btn-rec-ok').addEventListener('click', async () => {
      if (!state.recDraft) return;
      const d = { ...state.recDraft };
      if (state.recEditingFromManager && d.ruleId) {
        const nextRules = (state.settings.recurringRules || []).map((r) => {
          if (r && r.id === d.ruleId) {
            return {
              ...r,
              startOn: d.startOn,
              stopOn: d.stopOn || null,
              reminder: d.reminder || 'NEVER',
              frequency: d.frequency || 'monthly',
              monthMode: d.monthMode || 'sameDay',
              updatedAt: Date.now()
            };
          }
          return r;
        });
        await saveSetting('recurringRules', nextRules);
        await materializeRecurringRules(d.ruleId);
        renderRecurringRulesManager();
        syncSettingsUI();
        render();
        queueSync();
        closeRecurringSheet();
        showToast('Recurring rule updated');
      } else {
        state.entryRecurringConfig = {
          startOn: d.startOn,
          stopOn: d.stopOn || null,
          reminder: d.reminder || 'NEVER',
          frequency: d.frequency || 'monthly',
          monthMode: d.monthMode || 'sameDay'
        };
        if (d.startOn && d.startOn !== state.entryDate && !state.editingTxId) {
          state.entryDate = d.startOn;
        }
        updateEntryUI();
        closeRecurringSheet();
      }
    });

    // Full-Screen Entry & Calculator Screen Events (v14)
    $('btn-entry-back').addEventListener('click', closeTxModal);
    $('btn-entry-delete').addEventListener('click', () => {
      if (!state.editingTxId) return;
      const id = state.editingTxId;
      const tx = state.transactions.find((t) => t.id === id);
      if (!tx) return;
      // Upgrade 2: ALWAYS require PIN for deleting any entry regardless of date
      requirePasscode(() => {
        if (tx.recurringRuleId) {
          openRecurringScopeSheet(
            'Delete recurring record',
            'Choose which entries to move to Recycle Bin',
            [
              { label: 'THIS RECORD ONLY', variant: 'danger', onSelect: () => applyRecurringDeleteScope('single', tx) },
              { label: 'THIS AND FUTURE RECORDS', variant: 'danger', onSelect: () => applyRecurringDeleteScope('future', tx) },
              { label: 'ALL RECORDS', variant: 'danger', onSelect: () => applyRecurringDeleteScope('all', tx) },
              { label: 'CANCEL', variant: 'muted', onSelect: () => {} }
            ]
          );
        } else {
          closeTxModal();
          softDeleteTransaction(id);
        }
      }, 'Enter PIN to delete entry');
    });
    const swTypeBtn = $('btn-entry-switch-type');
    if (swTypeBtn) {
      swTypeBtn.addEventListener('click', () => {
        state.entryType = 'expense';
        updateEntryUI();
      });
    }
    $('btn-entry-account').addEventListener('click', () => {
      state.entryAccount = state.entryAccount === 'cash' ? 'upi_bank' : 'cash';
      updateEntryUI();
      showToast(`Account: ${ACCOUNT_LABELS[state.entryAccount]}`);
    });
    $('entry-date-input').addEventListener('change', (e) => {
      if (e.target.value) {
        state.entryDate = e.target.value;
        updateEntryUI();
      }
    });

    // Backspace tap removes 1 char; long-press clears to 0
    let bsTimer = null;
    let bsCleared = false;
    const bsBtn = $('btn-entry-backspace');
    bsBtn.addEventListener('pointerdown', () => {
      bsCleared = false;
      bsTimer = setTimeout(() => {
        bsCleared = true;
        handleCalcKey('clear');
      }, 500);
    });
    const endBs = () => { clearTimeout(bsTimer); };
    bsBtn.addEventListener('pointerup', endBs);
    bsBtn.addEventListener('pointerleave', endBs);
    bsBtn.addEventListener('click', () => {
      if (!bsCleared) handleCalcKey('backspace');
    });

    // 4x4 Calculator Numpad keys
    document.querySelectorAll('#entry-calc-grid button').forEach((btn) => {
      btn.addEventListener('click', () => handleCalcKey(btn.getAttribute('data-calc')));
    });

    // Strict No-Overlap Keyboard Rule: focusing Note collapses inbuilt numpad; tapping Amount restores it
    const noteInp = $('entry-note-input');
    noteInp.addEventListener('focus', () => {
      hideEntryNumpad();
      if (noteInp.value.trim().length >= 3) renderNoteSuggestions();
    });
    noteInp.addEventListener('input', () => {
      renderNoteSuggestions();
      maybeAutoSuggestCategory(noteInp.value);
    });
    $('btn-apply-auto-cat').addEventListener('click', () => {
      if (!state.entryAutoCatHint) return;
      state.entryType = state.entryAutoCatHint.type;
      state.entryCategory = state.entryAutoCatHint.catId;
      state.entryCategoryAuto = true;
      state.entryCategoryManual = false;
      state.entryAutoCatHint = { ...state.entryAutoCatHint, applied: true };
      updateEntryUI();
    });
    noteInp.addEventListener('blur', () => {
      // Do not close suggestions while actively scrolling/tapping inside the dropdown
      setTimeout(() => {
        if (state.noteSuggestInteracting) return;
        const box = $('entry-note-suggestions');
        if (box && Date.now() - (Number(box.dataset.lastScrollAt) || 0) < 250) return;
        hideNoteSuggestions();
      }, 90);
      setTimeout(() => {
        if (document.activeElement === noteInp) return;
        if (state.noteSuggestInteracting || state.openingCatPicker) return;
        if (!$('cat-picker-backdrop').classList.contains('hidden')) return;
        if ($('entry-screen').classList.contains('active')) showEntryNumpad();
      }, 110);
    });
    noteInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        hideNoteSuggestions();
        noteInp.blur();
        const amt = safeEvaluateExpression(state.entryExpr);
        state.entryExpr = amt > 0 ? String(amt) : state.entryExpr;
        if (amt > 0) {
          if (!state.entryCategory && state.entryAutoCatHint && state.entryAutoCatHint.catId) {
            state.entryType = state.entryAutoCatHint.type;
            state.entryCategory = state.entryAutoCatHint.catId;
            state.entryCategoryAuto = true;
            state.entryCategoryManual = false;
            state.entryAutoCatHint = { ...state.entryAutoCatHint, applied: true };
            updateEntryUI();
          }
          if (state.entryCategory) {
            saveCurrentEntry();
          } else {
            openCategoryPickerSheet(true);
          }
        } else {
          showEntryNumpad();
        }
      } else if (e.key === 'Escape') {
        hideNoteSuggestions();
      }
    });
    $('entry-amount-display').addEventListener('click', () => {
      noteInp.blur();
      showEntryNumpad();
    });

    // Always-visible Category Pill & 1-tap open without dismissing Android keyboard first (v42)
    const entryCatBtn = $('btn-entry-change-cat');
    let lastCatBtnOpenAt = 0;
    const triggerCatPickerFromPill = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (Date.now() - lastCatBtnOpenAt < 350) return;
      lastCatBtnOpenAt = Date.now();
      state.openingCatPicker = true;
      hideNoteSuggestions();
      noteInp.blur();
      openCategoryPickerSheet(false);
      setTimeout(() => { state.openingCatPicker = false; }, 220);
    };
    entryCatBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      state.openingCatPicker = true;
    });
    entryCatBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      state.openingCatPicker = true;
    });
    entryCatBtn.addEventListener('click', triggerCatPickerFromPill);
    $('btn-entry-primary-action').addEventListener('click', () => {
      if (state.entryCategory) saveCurrentEntry();
      else {
        const amt = safeEvaluateExpression(state.entryExpr);
        state.entryExpr = String(amt);
        if (!amt || amt <= 0) {
          updateEntryUI();
          showToast('Enter an amount greater than 0');
          return;
        }
        openCategoryPickerSheet(true);
      }
    });
    $('btn-close-cat-picker').addEventListener('click', () => {
      $('cat-picker-backdrop').classList.add('hidden');
      popUiState('cat-picker');
    });
    $('cat-picker-backdrop').addEventListener('click', (e) => {
      if (e.target === $('cat-picker-backdrop')) {
        $('cat-picker-backdrop').classList.add('hidden');
        popUiState('cat-picker');
      }
    });

    // PC Physical Keyboard support for Calculator Entry screen
    window.addEventListener('keydown', (e) => {
      if (!$('entry-screen').classList.contains('active')) return;
      if (!$('cat-picker-backdrop').classList.contains('hidden')) return;
      if (document.activeElement === $('entry-note-input')) return;
      if (/^[0-9]$/.test(e.key) || ['.', '+', '-', '*', '/'].includes(e.key)) {
        e.preventDefault();
        handleCalcKey(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleCalcKey('=');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleCalcKey('backspace');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeTxModal();
      }
    });

    // Transfer Modal
    const updateTransferFutureWarning = () => {
      const warn = $('transfer-future-warning');
      if (!warn) return;
      const d = $('transfer-date').value;
      const isFuture = !!d && d > getTodayISO() && !state.settings.futureRecords;
      warn.classList.toggle('hidden', !isFuture);
    };
    const transferBtn = $('btn-transfer');
    if (transferBtn) {
      transferBtn.addEventListener('click', () => {
        $('transfer-amount').value = '';
        $('transfer-note').value = '';
        $('transfer-date').value = getTodayISO();
        updateTransferFutureWarning();
        $('transfer-modal-backdrop').classList.remove('hidden');
        pushUiState('transfer-modal');
        setTimeout(() => $('transfer-amount').focus(), 80);
      });
    }
    $('transfer-date').addEventListener('change', updateTransferFutureWarning);
    $('transfer-date').addEventListener('input', updateTransferFutureWarning);
    $('btn-close-transfer').addEventListener('click', () => {
      $('transfer-modal-backdrop').classList.add('hidden');
      popUiState('transfer-modal');
    });
    $('transfer-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fromAccount = $('transfer-from').value;
      const toAccount = $('transfer-to').value;
      if (fromAccount === toAccount) {
        showToast('Choose two different accounts');
        return;
      }
      const amount = parseFloat($('transfer-amount').value);
      if (!amount || amount <= 0) {
        showToast('Enter a valid amount');
        return;
      }
      const tx = {
        id: generateId(),
        type: 'transfer',
        category: 'transfer',
        fromAccount,
        toAccount,
        amount,
        date: $('transfer-date').value,
        note: $('transfer-note').value.trim(),
        createdAt: Date.now(),
        deletedAt: null
      };
      await dbPut(STORE_TX, tx);
      state.transactions.push(tx);
      $('transfer-modal-backdrop').classList.add('hidden');
      popUiState('transfer-modal');
      render();
      showToast('Transfer saved');
      queueSync();
    });

    // Settings Controls
    $('btn-check-update').addEventListener('click', checkAndReloadUpdate);
    $('btn-reload-pill').addEventListener('click', checkAndReloadUpdate);
    $('passcode-badge').addEventListener('click', openPasscodeChanger);
    const carryBind = $('setting-carry-over');
    if (carryBind) carryBind.addEventListener('change', async (e) => saveSetting('carryOver', e.target.checked));
    $('setting-budget-mode').addEventListener('change', async (e) => { await saveSetting('budgetMode', e.target.checked); render(); });
    $('setting-budget-amount').addEventListener('change', async (e) => {
      const val = Math.max(0, Number(e.target.value) || 0);
      await saveSetting('budgetAmount', val);
      await saveSetting('autoMonthlyBudget', false);
      render();
      showToast('Custom budget saved');
    });
    $('btn-use-auto-budget').addEventListener('click', async () => {
      await saveSetting('autoMonthlyBudget', true);
      render();
      const stats = computeCompletedMonthsStats();
      showToast(stats.completedMonthCount > 0 ? `Auto budget: ${formatINR(stats.autoMonthlyBudget)}/mo` : 'Auto Avg enabled');
    });
    $('btn-open-cat-budgets').addEventListener('click', () => {
      renderCategoryBudgetsModal();
      $('cat-budgets-modal-backdrop').classList.remove('hidden');
      pushUiState('cat-budgets-modal');
    });
    $('btn-close-cat-budgets').addEventListener('click', () => {
      $('cat-budgets-modal-backdrop').classList.add('hidden');
      popUiState('cat-budgets-modal');
    });
    $('cat-budgets-modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('cat-budgets-modal-backdrop')) {
        $('cat-budgets-modal-backdrop').classList.add('hidden');
        popUiState('cat-budgets-modal');
      }
    });
    $('setting-future-records').addEventListener('change', async (e) => {
      await saveSetting('futureRecords', e.target.checked);
      clampAnchorToCurrentIfNeeded();
      render();
      showToast(e.target.checked ? 'Future entries included in Balance' : 'Future entries hidden from Balance');
    });
    $('setting-dark-theme').addEventListener('change', async (e) => { await saveSetting('darkTheme', e.target.checked); applyTheme(); });
    $('btn-passcode-setting').addEventListener('click', openPasscodeChanger);

    // Import / Export / Recycle Bin
    $('input-import-monefy').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (f) handleMonefyCsvFile(f);
      e.target.value = '';
    });
    $('btn-close-csv-preview').addEventListener('click', () => {
      $('csv-preview-backdrop').classList.add('hidden');
      popUiState('csv-preview');
    });
    $('btn-cancel-csv-import').addEventListener('click', () => {
      $('csv-preview-backdrop').classList.add('hidden');
      popUiState('csv-preview');
    });
    $('btn-confirm-csv-import').addEventListener('click', () => {
      requirePasscode(() => commitCsvImport(), 'Enter PIN to replace & import CSV');
    });

    const openRecycleBin = () => {
      renderRecycleBinModal();
      $('recycle-modal-backdrop').classList.remove('hidden');
      pushUiState('recycle-modal');
    };
    $('btn-open-recycle-bin').addEventListener('click', openRecycleBin);
    $('recycle-count-badge').addEventListener('click', openRecycleBin);
    $('btn-close-recycle').addEventListener('click', () => {
      $('recycle-modal-backdrop').classList.add('hidden');
      popUiState('recycle-modal');
    });

    $('btn-export-csv').addEventListener('click', exportCSV);
    $('btn-export-json').addEventListener('click', exportJSON);
    $('input-import-json').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (f) importJSON(f);
      e.target.value = '';
    });

    // Google Sheets Sync & Secrets (Passcode protected)
    $('btn-unlock-url').addEventListener('click', () => {
      requirePasscode(() => {
        $('setting-sheets-url').removeAttribute('readonly');
        $('setting-sync-secret').removeAttribute('readonly');
        $('setting-sheets-url').focus();
        showToast('URL & Secret unlocked for editing');
      }, 'Enter PIN to unlock URL & Secret');
    });
    $('btn-copy-url').addEventListener('click', () => {
      requirePasscode(async () => {
        const val = $('setting-sheets-url').value.trim();
        if (!val) { showToast('No URL to copy'); return; }
        await navigator.clipboard.writeText(val);
        showToast('URL copied');
      }, 'Enter PIN to copy Sheet URL');
    });
    $('btn-toggle-secret-eye').addEventListener('click', () => {
      const inp = $('setting-sync-secret');
      if (inp.type === 'text') {
        inp.type = 'password';
        return;
      }
      requirePasscode(() => {
        inp.type = 'text';
      }, 'Enter PIN to reveal SYNC_SECRET');
    });

    $('setting-sheets-url').addEventListener('change', async (e) => {
      await saveSetting('sheetsUrl', e.target.value.trim());
      e.target.setAttribute('readonly', 'true');
      showToast('Apps Script URL saved');
    });
    $('setting-sync-secret').addEventListener('change', async (e) => {
      await saveSetting('syncSecret', e.target.value.trim());
      e.target.setAttribute('readonly', 'true');
      showToast('SYNC_SECRET saved');
    });
    $('setting-auto-sync').addEventListener('change', async (e) => saveSetting('autoSync', e.target.checked));
    $('btn-sync-now').addEventListener('click', () => runSync(false, false));
    $('btn-health-check').addEventListener('click', openHealthCheck);
    $('btn-close-health').addEventListener('click', () => {
      $('health-modal-backdrop').classList.add('hidden');
      popUiState('health-modal');
    });

    // Apps Script Modal
    $('btn-open-script-guide').addEventListener('click', () => {
      $('apps-script-code').textContent = APPS_SCRIPT_TEMPLATE;
      $('script-modal-backdrop').classList.remove('hidden');
      pushUiState('script-modal');
    });
    $('btn-close-script').addEventListener('click', () => {
      $('script-modal-backdrop').classList.add('hidden');
      popUiState('script-modal');
    });
    $('btn-copy-script').addEventListener('click', async () => {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      showToast('Google Apps Script copied');
    });

    // ? Help Info Modal buttons in Settings
    function closeHelpModal() {
      $('help-modal-backdrop').classList.add('hidden');
      popUiState('help-modal');
    }
    document.querySelectorAll('.help-q-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-help');
        const info = HELP_GUIDES[key];
        if (!info) return;
        $('help-modal-title').textContent = info.title;
        $('help-modal-body').textContent = info.body;
        $('help-modal-backdrop').classList.remove('hidden');
        pushUiState('help-modal');
      });
    });
    $('btn-close-help').addEventListener('click', closeHelpModal);
    $('btn-help-ok').addEventListener('click', closeHelpModal);
    $('help-modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('help-modal-backdrop')) closeHelpModal();
    });

    // In-App Confirm Modal (runs callback strictly AFTER popstate completes!)
    $('btn-close-confirm').addEventListener('click', () => closeConfirmModal());
    $('btn-confirm-cancel').addEventListener('click', () => closeConfirmModal());
    $('btn-confirm-ok').addEventListener('click', () => {
      const cb = state.confirmCallback;
      closeConfirmModal(cb);
    });

    // Pending sync banner tap-to-retry & auto-retry on network reconnect
    $('pending-sync-banner').addEventListener('click', () => runSync(false, false));
    window.addEventListener('online', () => {
      if (state.settings.pendingSync && state.settings.sheetsUrl) {
        showToast('Back online — retrying pending sync...');
        runSync(false, false);
      }
    });

    // Browser / Android Back button navigation
    window.addEventListener('popstate', handlePopState);

    // Passcode keypad
    $('btn-close-passcode').addEventListener('click', () => {
      $('passcode-modal-backdrop').classList.add('hidden');
      state.passcodeCallback = null;
      clearInterval(state.lockTimer);
      popUiState('passcode-modal');
    });
    document.querySelectorAll('.keypad-grid button').forEach((btn) => {
      btn.addEventListener('click', () => handlePasscodeKey(btn.getAttribute('data-key')));
    });
  }

  function attachSwipeCarousel(stage, track) {
    if (!stage || !track) return;

    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dragging = false;
    let lockedAxis = null;

    stage.addEventListener('touchstart', (e) => {
      if (!['day', 'week', 'month', 'year', 'date'].includes(state.periodType)) return;
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0;
      dragging = true;
      lockedAxis = null;
      track.classList.remove('animating');
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (!dragging) return;
      const curX = e.touches[0].clientX;
      const curY = e.touches[0].clientY;
      const deltaX = curX - startX;
      const deltaY = curY - startY;

      if (!lockedAxis && (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8)) {
        lockedAxis = Math.abs(deltaX) >= Math.abs(deltaY) ? 'x' : 'y';
      }
      if (lockedAxis !== 'x') return;
      dx = deltaX;
      // Block forward drag beyond current period & backward drag before oldest non-empty month
      const width = stage.clientWidth || 360;
      const blocked = (dx < 0 && !canShiftForward()) || (dx > 0 && !canShiftBackward());
      const effectiveDx = blocked ? (dx < 0 ? Math.max(-24, dx * 0.14) : Math.min(24, dx * 0.14)) : dx;
      const pct = -33.3333 + (effectiveDx / width) * 33.3333;
      track.style.transform = `translate3d(${pct}%, 0, 0)`;
    }, { passive: true });

    stage.addEventListener('touchend', () => {
      if (!dragging) return;
      dragging = false;
      const width = stage.clientWidth || 360;
      track.classList.add('animating');
      if (lockedAxis === 'x' && Math.abs(dx) > width * 0.2) {
        const dir = dx < 0 ? 1 : -1;
        if ((dir === 1 && !canShiftForward()) || (dir === -1 && !canShiftBackward())) {
          track.style.transform = 'translate3d(-33.3333%, 0, 0)';
          return;
        }
        track.style.transform = dir === 1 ? 'translate3d(-66.6666%, 0, 0)' : 'translate3d(0%, 0, 0)';
        setTimeout(() => {
          track.classList.remove('animating');
          track.style.transform = 'translate3d(-33.3333%, 0, 0)';
          state.selectedCategory = null;
          shiftPeriod(dir);
        }, 290);
      } else {
        track.style.transform = 'translate3d(-33.3333%, 0, 0)';
      }
    }, { passive: true });
  }

  function bindSwipeCarousel() {
    // 1. Swipe on Donut Chart View (horizontal = prev/next period)
    attachSwipeCarousel($('donut-stage'), $('donut-track'));
    // 1b. v40: Home Screen vertical swipe-up -> open current period's Records list
    const chartView = $('chart-view');
    if (chartView) {
      let vsx = 0;
      let vsy = 0;
      let vdx = 0;
      let vdy = 0;
      let vTracking = false;
      chartView.addEventListener('touchstart', (e) => {
        if (state.view !== 'chart' || e.touches.length !== 1) return;
        if (e.target && e.target.closest && e.target.closest('#bottom-nav')) return;
        if ($('filter-drawer')?.classList.contains('open')) return;
        if ($('settings-screen')?.classList.contains('active')) return;
        if ($('cloud-backup-screen')?.classList.contains('active')) return;
        if ($('trends-screen')?.classList.contains('active')) return;
        if ($('entry-screen')?.classList.contains('active')) return;
        const anyModal = Array.from(document.querySelectorAll('.modal-backdrop')).some((el) => !el.classList.contains('hidden'));
        if (anyModal) return;
        vsx = e.touches[0].clientX;
        vsy = e.touches[0].clientY;
        vdx = 0;
        vdy = 0;
        vTracking = true;
      }, { passive: true });
      chartView.addEventListener('touchmove', (e) => {
        if (!vTracking || e.touches.length !== 1) return;
        vdx = e.touches[0].clientX - vsx;
        vdy = e.touches[0].clientY - vsy;
      }, { passive: true });
      chartView.addEventListener('touchend', () => {
        if (!vTracking) return;
        vTracking = false;
        if (vdy <= -65 && Math.abs(vdy) > Math.abs(vdx) * 1.5 && state.view === 'chart') {
          state.selectedCategory = null;
          state.view = 'list';
          pushUiState('list');
          render();
          syncBottomNav();
        }
      }, { passive: true });
    }
    // 2. Swipe on Transaction List View (January / February / etc.)
    attachSwipeCarousel($('list-swipe-stage'), $('list-track'));
    // 2b. Smooth Horizontal Swipe directly on Calendar View (hard-cap at current month)
    const calView = $('calendar-view');
    if (calView) {
      let csx = 0;
      let csy = 0;
      let cdx = 0;
      let cDragging = false;
      let cAxis = null;
      calView.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        csx = e.touches[0].clientX;
        csy = e.touches[0].clientY;
        cdx = 0;
        cDragging = true;
        cAxis = null;
      }, { passive: true });
      calView.addEventListener('touchmove', (e) => {
        if (!cDragging || e.touches.length !== 1) return;
        const deltaX = e.touches[0].clientX - csx;
        const deltaY = e.touches[0].clientY - csy;
        if (!cAxis && (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8)) {
          cAxis = Math.abs(deltaX) > Math.abs(deltaY) ? 'x' : 'y';
        }
        if (cAxis === 'x') cdx = deltaX;
      }, { passive: true });
      calView.addEventListener('touchend', () => {
        if (!cDragging) return;
        cDragging = false;
        if (cAxis !== 'x' || Math.abs(cdx) < 45) return;
        const dir = cdx > 0 ? -1 : 1; // right swipe = prev month, left swipe = next month
        if (dir === 1) {
          const today = new Date();
          const a = state.anchorDate;
          if (a.getFullYear() > today.getFullYear() ||
            (a.getFullYear() === today.getFullYear() && a.getMonth() >= today.getMonth())) {
            return; // hard-cap at current month
          }
        }
        if (state.periodType === 'month') {
          shiftPeriod(dir);
        } else {
          const a = state.anchorDate;
          const next = new Date(a.getFullYear(), a.getMonth() + dir, 1);
          const today = new Date();
          if (next.getFullYear() > today.getFullYear() ||
            (next.getFullYear() === today.getFullYear() && next.getMonth() > today.getMonth())) {
            state.anchorDate = new Date(today.getFullYear(), today.getMonth(), 1);
          } else {
            state.anchorDate = next;
          }
          render();
        }
      }, { passive: true });
    }
    // 3. Swipe directly on the Month/Year strip header
    const strip = $('period-strip');
    if (strip) {
      let sx = 0;
      strip.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) sx = e.touches[0].clientX;
      }, { passive: true });
      strip.addEventListener('touchend', (e) => {
        if (!['day', 'week', 'month', 'year', 'date'].includes(state.periodType)) return;
        if (!e.changedTouches.length) return;
        const delta = e.changedTouches[0].clientX - sx;
        if (Math.abs(delta) > 40) {
          const dir = delta < 0 ? 1 : -1;
          if (dir === 1 && !canShiftForward()) return;
          state.selectedCategory = null;
          shiftPeriod(dir);
        }
      }, { passive: true });
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch((err) => console.warn('SW skipped:', err));
    }
  }

  async function init() {
    try {
      state.db = await openDB();
      await loadAllData();
      const recAdded = await materializeRecurringRules();
      bindEvents();
      bindGlobalTxDragListeners();
      bindSwipeCarousel();
      setupBottomNavObserver();
      render();
      registerServiceWorker();
      if (recAdded > 0) {
        showToast(`Added ${recAdded} due recurring entr${recAdded === 1 ? 'y' : 'ies'}`);
        queueSync();
      }
      // Auto-retry pending sync on app open when online
      if (state.settings.pendingSync && state.settings.sheetsUrl && navigator.onLine) {
        runSync(false, true);
      }
    } catch (err) {
      console.error('Init failed:', err);
      showToast(state.db ? 'App failed to start — tap Reload in Settings' : 'Error opening local database');
    }
  }

  init();
})();
