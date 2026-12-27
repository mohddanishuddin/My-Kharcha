/* ==========================================================================
   My Kharcha - Offline-First Personal Expense Tracker PWA
   Pure vanilla JS + IndexedDB + SVG Donut Chart + Service Worker
   ========================================================================== */

(() => {
  'use strict';

  // -------------------- Constants & Categories --------------------
  const DB_NAME = 'my_kharcha_db';
  const DB_VERSION = 1;
  const STORE_TX = 'transactions';
  const STORE_SETTINGS = 'settings';

  const ACCOUNT_LABELS = {
    all: 'All accounts',
    cash: 'Cash',
    upi_bank: 'UPI / Bank'
  };

  // 16 Expense Categories around the Donut Chart (arranged clockwise from top-left)
  const EXPENSE_CATEGORIES = [
    {
      id: 'food', name: 'Food', color: '#F59E0B',
      svg: '<path d="M12 3a6 6 0 0 0-5 2.7A3 3 0 0 0 6 11h12a3 3 0 0 0-1-5.3A6 6 0 0 0 12 3z"/><path d="M7 11v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8"/>'
    },
    {
      id: 'eating-out', name: 'Eating out', color: '#9BD6B0',
      svg: '<path d="M6 3v7a2 2 0 0 0 2 2v9"/><path d="M4 3v5a2 2 0 0 0 4 0V3"/><path d="M16 3v18"/><path d="M16 3c2.5 1 3 4 3 7h-3"/>'
    },
    {
      id: 'bills', name: 'Bills', color: '#EAB308',
      svg: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>'
    },
    {
      id: 'shopping', name: 'Shopping', color: '#D2BC95',
      svg: '<path d="M6 8h12l1 13H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'
    },
    {
      id: 'personal-care', name: 'Personal Care', color: '#9B7EDE',
      svg: '<circle cx="7" cy="6" r="2.2"/><circle cx="7" cy="18" r="2.2"/><path d="M8.8 7.5L19 17"/><path d="M8.8 16.5L19 7"/>'
    },
    {
      id: 'bike-transport', name: 'Bike/Transport', color: '#FF6B1A',
      svg: '<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M5.5 17L9 11h5l2 3h2.5"/><path d="M14 11l-1-4h3"/>'
    },
    {
      id: 'others', name: 'Others', color: '#FB7185',
      svg: '<circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/>'
    },
    {
      id: 'kids', name: 'Kids', color: '#F48FB1',
      svg: '<circle cx="12" cy="13" r="7"/><circle cx="9.5" cy="12.5" r=".7" fill="currentColor"/><circle cx="14.5" cy="12.5" r=".7" fill="currentColor"/><path d="M9.5 15.8a3.5 3.5 0 0 0 5 0"/><path d="M12 6c0-2 2-2.5 2.5-1"/>'
    },
    {
      id: 'pets', name: 'Pets', color: '#64DF9D',
      svg: '<circle cx="7.5" cy="9" r="1.7"/><circle cx="12" cy="7" r="1.7"/><circle cx="16.5" cy="9" r="1.7"/><path d="M7.5 15.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4c0 2-1.8 3.5-4.5 3.5s-4.5-1.5-4.5-3.5z"/>'
    },
    {
      id: 'gifts', name: 'Gifts', color: '#C8B6BC',
      svg: '<rect x="3" y="8" width="18" height="4" rx="1"/><rect x="5" y="12" width="14" height="9" rx="1"/><path d="M12 8v13"/><path d="M12 8C10 4 6 4.5 6 7c0 1 2 1 6 1z"/><path d="M12 8c2-4 6-3.5 6-1 0 1-2 1-6 1z"/>'
    },
    {
      id: 'home-rent', name: 'Home/Rent', color: '#5D7CE8',
      svg: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><rect x="10" y="14" width="4" height="6"/>'
    },
    {
      id: 'groceries', name: 'Groceries', color: '#A5B4FC',
      svg: '<path d="M4 10h16l-1.5 10h-13L4 10z"/><path d="M8 10l4-6 4 6"/><path d="M9 14v3M12 14v3M15 14v3"/>'
    },
    {
      id: 'milk-dairy', name: 'Milk & dairy', color: '#F06CA5',
      svg: '<path d="M8 4h8l-1 4 2 3v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9l2-3-1-4z"/><path d="M7 13h10"/>'
    },
    {
      id: 'fruits', name: 'Fruits', color: '#B557D5',
      svg: '<circle cx="9.5" cy="11" r="2.2"/><circle cx="14.5" cy="11" r="2.2"/><circle cx="12" cy="15.2" r="2.2"/><circle cx="12" cy="7.5" r="1.8"/><path d="M12 5.7c.5-2 2-2.7 3.5-2.7"/>'
    },
    {
      id: 'vegetables', name: 'Vegetables', color: '#78C657',
      svg: '<path d="M14 5c2.5 0 5 2.5 5 5 0 4-6 10-9 10s-4-2-4-4c0-3 5.5-11 8-11z"/><path d="M14 5c0-2 1-3 2.5-3"/><path d="M10 12l2 2M12.5 9.5l2 2"/>'
    },
    {
      id: 'meat-fish', name: 'Meat & Fish', color: '#2ED3B7',
      svg: '<path d="M3 12c2.5-4.5 7-6 11-5 2 .5 3.5 1.8 4.5 3l2.5-2v8l-2.5-2c-1 1.2-2.5 2.5-4.5 3-4 1-8.5-.5-11-5z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>'
    }
  ];

  const INCOME_CATEGORIES = [
    { id: 'salary', name: 'Salary', color: '#66CC8A', svg: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>' },
    { id: 'freelance', name: 'Freelance', color: '#38BDF8', svg: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>' },
    { id: 'business', name: 'Business', color: '#FBBF24', svg: '<path d="M3 20h18M5 20V8l7-4 7 4v12"/>' },
    { id: 'bonus', name: 'Bonus', color: '#A78BFA', svg: '<polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9 12 2"/>' },
    { id: 'investments', name: 'Investments', color: '#34D399', svg: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>' },
    { id: 'refund', name: 'Refund', color: '#60A5FA', svg: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>' },
    { id: 'other-income', name: 'Other Income', color: '#86EFAC', svg: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' }
  ];

  // Exact 4-per-side symmetric coordinates inside viewBox="0 0 400 456"
  // Donut center: (200, 228), radius 82
  const SLOT_COORDS = [
    // Top row (4)
    { x: 48,  y: 40 },
    { x: 149, y: 40 },
    { x: 251, y: 40 },
    { x: 352, y: 40 },
    // Right column (4)
    { x: 358, y: 122 },
    { x: 358, y: 194 },
    { x: 358, y: 266 },
    { x: 358, y: 338 },
    // Bottom row (4, right -> left)
    { x: 352, y: 416 },
    { x: 251, y: 416 },
    { x: 149, y: 416 },
    { x: 48,  y: 416 },
    // Left column (4, bottom -> top)
    { x: 42,  y: 338 },
    { x: 42,  y: 266 },
    { x: 42,  y: 194 },
    { x: 42,  y: 122 }
  ];

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // -------------------- Default State --------------------
  const state = {
    db: null,
    transactions: [],
    settings: {
      carryOver: true,
      budgetMode: false,
      budgetAmount: 25000,
      darkTheme: true,
      passcode: '',
      sheetsUrl: '',
      autoSync: false,
      lastSync: ''
    },
    account: 'all',        // 'all' | 'cash' | 'upi_bank'
    periodType: 'month',   // 'day' | 'week' | 'month' | 'year' | 'all' | 'interval' | 'date'
    anchorDate: new Date(),
    customStart: '',
    customEnd: '',
    view: 'chart',         // 'chart' | 'list'
    sortDesc: true,
    searchQuery: '',
    categoryFilter: null,
    collapsedDates: new Set(),
    editingTxId: null,
    passcodeCallback: null,
    passcodeMode: 'verify', // 'verify' | 'set_new' | 'confirm_new'
    passcodeTemp: '',
    passcodeInput: ''
  };

  // -------------------- Helpers --------------------
  const $ = (id) => document.getElementById(id);

  function formatINR(num) {
    const val = Math.round(Number(num) || 0);
    const abs = Math.abs(val);
    const formatted = new Intl.NumberFormat('en-IN').format(abs);
    return (val < 0 ? '-' : '') + '₹' + formatted;
  }

  function formatDateISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISODate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatReadableDate(isoStr, includeYear = false) {
    const d = parseISODate(isoStr);
    const base = `${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
    return includeYear ? `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}` : base;
  }

  function getCategory(type, id) {
    if (type === 'income') {
      return INCOME_CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1];
    }
    if (type === 'transfer') {
      return {
        id: 'transfer',
        name: 'Transfer',
        color: '#60A5FA',
        svg: '<polyline points="17 2 21 6 17 10"/><line x1="3" y1="6" x2="21" y2="6"/><polyline points="7 22 3 18 7 14"/><line x1="21" y1="18" x2="3" y2="18"/>'
      };
    }
    return EXPENSE_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
  }

  function generateId() {
    return 'tx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // -------------------- IndexedDB --------------------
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

  async function loadAllData() {
    const rawSettings = await dbGetAll(STORE_SETTINGS);
    const map = {};
    rawSettings.forEach((row) => { map[row.key] = row.value; });

    state.settings = {
      ...state.settings,
      ...map
    };

    state.transactions = await dbGetAll(STORE_TX);

    // Seed sample realistic data once on first launch
    if (!map.seeded && state.transactions.length === 0) {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const prevDate = new Date(y, now.getMonth() - 1, 15);
      const py = prevDate.getFullYear();
      const pm = String(prevDate.getMonth() + 1).padStart(2, '0');

      const sample = [
        // Carry-over from previous month
        { id: generateId(), type: 'income', category: 'salary', amount: 18500, account: 'upi_bank', date: `${py}-${pm}-01`, note: 'Previous month balance', createdAt: Date.now() - 20000 },
        { id: generateId(), type: 'expense', category: 'home-rent', amount: 14600, account: 'upi_bank', date: `${py}-${pm}-05`, note: 'Monthly rent & utilities', createdAt: Date.now() - 19000 },
        // Current month entries (inspired by Monefy screenshots)
        { id: generateId(), type: 'income', category: 'salary', amount: 26500, account: 'upi_bank', date: `${y}-${m}-01`, note: 'Monthly salary', createdAt: Date.now() - 15000 },
        { id: generateId(), type: 'expense', category: 'milk-dairy', amount: 1924, account: 'upi_bank', date: `${y}-${m}-27`, note: 'Milk monthly', createdAt: Date.now() - 1000 },
        { id: generateId(), type: 'expense', category: 'eating-out', amount: 430, account: 'upi_bank', date: `${y}-${m}-25`, note: 'Sagar Gaire', createdAt: Date.now() - 2000 },
        { id: generateId(), type: 'expense', category: 'fruits', amount: 100, account: 'cash', date: `${y}-${m}-25`, note: 'Amla & bananas', createdAt: Date.now() - 3000 },
        { id: generateId(), type: 'expense', category: 'eating-out', amount: 160, account: 'cash', date: `${y}-${m}-24`, note: 'Chole bhature', createdAt: Date.now() - 4000 },
        { id: generateId(), type: 'expense', category: 'vegetables', amount: 70, account: 'cash', date: `${y}-${m}-24`, note: 'Fresh vegetables', createdAt: Date.now() - 5000 },
        { id: generateId(), type: 'expense', category: 'meat-fish', amount: 225, account: 'cash', date: `${y}-${m}-23`, note: 'Chicken', createdAt: Date.now() - 6000 },
        { id: generateId(), type: 'expense', category: 'food', amount: 1450, account: 'upi_bank', date: `${y}-${m}-20`, note: 'Ration & pantry', createdAt: Date.now() - 7000 },
        { id: generateId(), type: 'expense', category: 'shopping', amount: 2350, account: 'upi_bank', date: `${y}-${m}-18`, note: 'Clothes & essentials', createdAt: Date.now() - 8000 },
        { id: generateId(), type: 'expense', category: 'bills', amount: 1380, account: 'upi_bank', date: `${y}-${m}-15`, note: 'Electricity & Wi-Fi', createdAt: Date.now() - 9000 },
        { id: generateId(), type: 'expense', category: 'kids', amount: 2050, account: 'upi_bank', date: `${y}-${m}-12`, note: 'School & books', createdAt: Date.now() - 10000 },
        { id: generateId(), type: 'expense', category: 'groceries', amount: 1520, account: 'upi_bank', date: `${y}-${m}-10`, note: 'Supermarket groceries', createdAt: Date.now() - 11000 },
        { id: generateId(), type: 'expense', category: 'gifts', amount: 1500, account: 'upi_bank', date: `${y}-${m}-08`, note: 'Birthday gift', createdAt: Date.now() - 12000 },
        { id: generateId(), type: 'expense', category: 'bike-transport', amount: 650, account: 'cash', date: `${y}-${m}-06`, note: 'Petrol refill', createdAt: Date.now() - 13000 },
        { id: generateId(), type: 'expense', category: 'pets', amount: 300, account: 'cash', date: `${y}-${m}-04`, note: 'Pet treats', createdAt: Date.now() - 14000 },
        { id: generateId(), type: 'expense', category: 'others', amount: 2800, account: 'upi_bank', date: `${y}-${m}-03`, note: 'Misc household', createdAt: Date.now() - 14500 }
      ];

      for (const item of sample) {
        await dbPut(STORE_TX, item);
      }
      await dbPut(STORE_SETTINGS, { key: 'seeded', value: true });
      state.transactions = sample;
    }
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
        const day = a.getDay(); // Sunday start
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
      case 'year': {
        start = `${a.getFullYear()}-01-01`;
        end = `${a.getFullYear()}-12-31`;
        break;
      }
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

  function shiftPeriod(dir) {
    const a = state.anchorDate;
    if (state.periodType === 'day' || state.periodType === 'date') {
      state.anchorDate = new Date(a.getFullYear(), a.getMonth(), a.getDate() + dir);
    } else if (state.periodType === 'week') {
      state.anchorDate = new Date(a.getFullYear(), a.getMonth(), a.getDate() + dir * 7);
    } else if (state.periodType === 'month') {
      state.anchorDate = new Date(a.getFullYear(), a.getMonth() + dir, 1);
    } else if (state.periodType === 'year') {
      state.anchorDate = new Date(a.getFullYear() + dir, a.getMonth(), 1);
    } else {
      return;
    }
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
    const acc = state.account;
    const q = state.searchQuery.trim().toLowerCase();

    let periodIncome = 0;
    let periodExpense = 0;
    let carryOver = 0;
    const categoryTotals = {};
    const listItems = [];

    for (const tx of state.transactions) {
      const inAccount = acc === 'all' ||
        tx.account === acc ||
        (tx.type === 'transfer' && (tx.fromAccount === acc || tx.toAccount === acc));

      if (!inAccount) continue;

      const amt = Number(tx.amount) || 0;

      // Calculate carry-over from before start date
      if (start && tx.date < start) {
        const impact = computeAccountImpact(tx, acc);
        if (impact !== null) carryOver += impact;
        continue;
      }

      if (end && tx.date > end) continue;

      // Totals for the period
      if (tx.type === 'income') {
        periodIncome += amt;
      } else if (tx.type === 'expense') {
        periodExpense += amt;
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
      }

      // Apply search & category filter to list view items
      if (state.categoryFilter && tx.category !== state.categoryFilter) continue;

      if (q) {
        const cat = getCategory(tx.type, tx.category);
        const hay = `${cat.name} ${tx.note || ''} ${tx.amount} ${tx.account || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }

      listItems.push(tx);
    }

    const effectiveCarry = state.settings.carryOver ? carryOver : 0;
    const balance = effectiveCarry + periodIncome - periodExpense;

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
    if (meta) meta.setAttribute('content', state.settings.darkTheme ? '#2B2B2B' : '#3C9D63');
  }

  function renderPeriodStrip(start, end) {
    const labels = $('period-labels');
    const prevBtn = $('btn-prev-period');
    const nextBtn = $('btn-next-period');

    const canShift = ['day', 'week', 'month', 'year', 'date'].includes(state.periodType);
    prevBtn.style.visibility = canShift ? 'visible' : 'hidden';
    nextBtn.style.visibility = canShift ? 'visible' : 'hidden';

    if (state.periodType === 'month') {
      const currMonth = state.anchorDate.getMonth();
      const prevMonth = (currMonth + 11) % 12;
      labels.innerHTML = `
        <span class="period-label-prev" id="lbl-prev-month">${MONTH_NAMES[prevMonth]}</span>
        <span class="period-label-current">${MONTH_NAMES[currMonth]}</span>
      `;
      const prevEl = $('lbl-prev-month');
      if (prevEl) prevEl.onclick = () => shiftPeriod(-1);
    } else if (state.periodType === 'year') {
      labels.innerHTML = `<span class="period-label-current">${state.anchorDate.getFullYear()}</span>`;
    } else if (state.periodType === 'all') {
      if (state.transactions.length > 0) {
        const sorted = [...state.transactions].map((t) => t.date).sort();
        labels.innerHTML = `<span class="period-label-current">${formatReadableDate(sorted[0], true)} - ${formatReadableDate(sorted[sorted.length - 1], true)}</span>`;
      } else {
        labels.innerHTML = `<span class="period-label-current">All time</span>`;
      }
    } else if (start && end && start !== end) {
      labels.innerHTML = `<span class="period-label-current">${formatReadableDate(start, true)} - ${formatReadableDate(end, true)}</span>`;
    } else if (start) {
      labels.innerHTML = `<span class="period-label-current">${formatReadableDate(start, true)}</span>`;
    }
  }

  function renderBudgetBar(periodExpense) {
    const bar = $('budget-bar');
    if (!state.settings.budgetMode || !state.settings.budgetAmount) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    const budget = Number(state.settings.budgetAmount) || 1;
    const pct = Math.min(100, Math.round((periodExpense / budget) * 100));
    $('budget-bar-label').textContent = `Budget (${pct}%)`;
    $('budget-bar-values').textContent = `${formatINR(periodExpense)} / ${formatINR(budget)}`;
    const fill = $('budget-fill');
    fill.style.width = `${pct}%`;
    fill.classList.toggle('over', periodExpense > budget);
  }

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeArcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
    // Handle full 360 circle safely
    if (endAngle - startAngle >= 359.99) {
      endAngle = startAngle + 359.95;
    }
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

  function renderDonutChart(data) {
    const svg = $('donut-svg');
    svg.setAttribute('viewBox', '0 0 400 456');

    const cx = 200;
    const cy = 228;
    const rOuter = 82;
    const rInner = 58;
    const totalExp = data.periodExpense;
    const parts = [];

    // Calculate slice angles for active categories
    const sliceMidAngles = {};
    let currentAngle = 0;

    if (totalExp > 0) {
      const orderedCats = EXPENSE_CATEGORIES.filter((c) => (data.categoryTotals[c.id] || 0) > 0);
      for (const cat of orderedCats) {
        const val = data.categoryTotals[cat.id];
        const sweep = (val / totalExp) * 360;
        const startA = currentAngle;
        const endA = currentAngle + sweep;
        const midA = startA + sweep / 2;
        sliceMidAngles[cat.id] = midA;

        const d = describeArcPath(cx, cy, rOuter, rInner, startA, endA);
        parts.push(
          `<path class="donut-slice" d="${d}" fill="${cat.color}" data-cat="${cat.id}" aria-label="${cat.name}: ${formatINR(val)}"></path>`
        );
        currentAngle = endA;
      }
    } else {
      // Subtle empty placeholder ring
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="rgba(160,160,160,0.22)" stroke-width="${rOuter - rInner}" />`
      );
    }

    // Center dark circle backing
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rInner - 1}" fill="var(--bg-main)" />`);

    // Center financial summary (Income green, Expense red, Carry-over/Net)
    const carryColor = data.carryOver >= 0 ? 'var(--green)' : 'var(--red)';
    parts.push(`
      <text x="${cx}" y="${cy - 14}" text-anchor="middle" fill="var(--green)" font-size="14" font-weight="600">${formatINR(data.periodIncome)}</text>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="var(--red)" font-size="14" font-weight="600">${formatINR(data.periodExpense)}</text>
      <text x="${cx}" y="${cy + 26}" text-anchor="middle" fill="${carryColor}" font-size="12" font-weight="600" opacity="${data.carryOver === 0 ? '0.6' : '1'}">${formatINR(data.carryOver)}</text>
    `);

    // Draw connector lines behind icons
    const connectorLines = [];
    const iconNodes = [];

    EXPENSE_CATEGORIES.forEach((cat, idx) => {
      const slot = SLOT_COORDS[idx];
      const val = data.categoryTotals[cat.id] || 0;
      const pct = totalExp > 0 ? Math.round((val / totalExp) * 100) : 0;

      // Connector line target on outer rim of donut
      let target;
      if (sliceMidAngles[cat.id] !== undefined) {
        target = polarToCartesian(cx, cy, rOuter + 1, sliceMidAngles[cat.id]);
      } else {
        // Point radially from icon toward donut center
        const ang = Math.atan2(cy - slot.y, cx - slot.x);
        target = {
          x: cx - Math.cos(ang) * (rOuter + 2),
          y: cy - Math.sin(ang) * (rOuter + 2)
        };
      }

      // Line start slightly inset from icon toward center
      const lineAng = Math.atan2(target.y - slot.y, target.x - slot.x);
      const startX = slot.x + Math.cos(lineAng) * 24;
      const startY = slot.y + Math.sin(lineAng) * 24;

      if (val > 0) {
        connectorLines.push(
          `<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${target.x.toFixed(1)}" y2="${target.y.toFixed(1)}" stroke="${cat.color}" stroke-width="1" opacity="0.85" />`
        );
      } else {
        connectorLines.push(
          `<line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${target.x.toFixed(1)}" y2="${target.y.toFixed(1)}" stroke="${cat.color}" stroke-width="0.6" opacity="0.22" stroke-dasharray="2 3" />`
        );
      }

      const isActive = state.categoryFilter === cat.id;
      iconNodes.push(`
        <g class="cat-node ${isActive ? 'active' : ''}" data-cat="${cat.id}" transform="translate(${slot.x}, ${slot.y})">
          <circle class="cat-hit" r="24" fill="${cat.color}" opacity="${isActive ? '0.24' : '0'}" />
          <g transform="translate(-13, -16)" fill="none" stroke="${cat.color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" opacity="${val > 0 ? '1' : '0.68'}">
            ${cat.svg}
          </g>
          <text y="24" text-anchor="middle" fill="${val > 0 ? 'var(--text-primary)' : 'var(--text-muted)'}" font-size="11.5" font-weight="${val > 0 ? '600' : '400'}">${pct}%</text>
          <title>${cat.name}: ${formatINR(val)} (${pct}%)</title>
        </g>
      `);
    });

    svg.innerHTML = connectorLines.join('') + parts.join('') + iconNodes.join('');

    // Wire interactions on SVG nodes & slices
    svg.querySelectorAll('.cat-node').forEach((node) => {
      node.addEventListener('click', () => {
        const catId = node.getAttribute('data-cat');
        openTransactionModal('expense', catId);
      });
    });

    svg.querySelectorAll('.donut-slice').forEach((slice) => {
      slice.addEventListener('click', () => {
        const catId = slice.getAttribute('data-cat');
        state.categoryFilter = state.categoryFilter === catId ? null : catId;
        if (state.categoryFilter) {
          state.view = 'list';
        }
        render();
      });
    });
  }

  function renderTransactionList(items) {
    const container = $('transaction-groups');

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          No transactions found for this period.<br/>
          Tap <strong>+</strong> or <strong>−</strong> below to add one.
        </div>
      `;
      return;
    }

    // Group by date
    const groups = {};
    for (const tx of items) {
      if (!groups[tx.date]) groups[tx.date] = [];
      groups[tx.date].push(tx);
    }

    const sortedDates = Object.keys(groups).sort((a, b) =>
      state.sortDesc ? b.localeCompare(a) : a.localeCompare(b)
    );

    const html = sortedDates.map((dateStr) => {
      const dayItems = groups[dateStr].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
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
        const accTag = state.account === 'all' && tx.type !== 'transfer'
          ? `<div class="tx-account-tag">${ACCOUNT_LABELS[tx.account] || ''}</div>`
          : '';
        const amtPrefix = tx.type === 'income' ? '+' : '';
        return `
          <button type="button" class="tx-item" data-id="${tx.id}">
            <div class="tx-item-left">
              <span class="tx-dot" style="background-color:${cat.color}"></span>
              <div class="tx-info">
                <div class="tx-cat">${escapeHTML(cat.name)}</div>
                ${noteText ? `<div class="tx-note">${escapeHTML(noteText)}</div>` : ''}
              </div>
            </div>
            <div class="tx-amount-col">
              <div class="tx-amount ${tx.type}">${amtPrefix}${formatINR(tx.amount)}</div>
              ${accTag}
            </div>
          </button>
        `;
      }).join('');

      return `
        <div class="date-group ${isCollapsed ? 'collapsed' : ''}" data-date="${dateStr}">
          <button type="button" class="date-group-header" data-toggle-date="${dateStr}">
            <div class="date-header-left">
              <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="18 15 12 9 6 15" />
              </svg>
              <span class="date-title">${formatReadableDate(dateStr)}</span>
              <span class="count-badge">${dayItems.length}</span>
            </div>
            <span class="date-total ${totalClass}">${dayNet > 0 ? '+' : ''}${displayTotal}</span>
          </button>
          <div class="date-group-items">${rowsHtml}</div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;

    // Toggle collapse
    container.querySelectorAll('[data-toggle-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.getAttribute('data-toggle-date');
        if (state.collapsedDates.has(d)) state.collapsedDates.delete(d);
        else state.collapsedDates.add(d);
        btn.parentElement.classList.toggle('collapsed');
      });
    });

    // Tap entry to edit/delete
    container.querySelectorAll('.tx-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const tx = state.transactions.find((t) => t.id === id);
        if (!tx) return;
        requirePasscodeIfEnabled(() => {
          if (tx.type === 'transfer') {
            showToast('Transfers can be managed via Delete/Edit');
            openEditTransferPrompt(tx);
          } else {
            openEditTransactionModal(tx);
          }
        });
      });
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function render() {
    applyTheme();
    const data = getFilteredData();

    // Top bar subtitle & drawer account select
    $('active-account-subtitle').textContent = ACCOUNT_LABELS[state.account] || 'All accounts';
    $('account-selector').value = state.account;

    // Highlight active period button in drawer
    document.querySelectorAll('.period-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-period') === state.periodType);
    });

    renderPeriodStrip(data.start, data.end);
    renderBudgetBar(data.periodExpense);

    // Category filter chip
    const chip = $('active-filter-chip');
    if (state.categoryFilter) {
      const c = getCategory('expense', state.categoryFilter);
      $('active-filter-text').textContent = `Filtered: ${c.name}`;
      chip.classList.remove('hidden');
    } else {
      chip.classList.add('hidden');
    }

    // Balance labels
    const balText = `Balance ${formatINR(data.balance)}`;
    $('btn-balance').textContent = balText;
    $('btn-balance-top').textContent = balText;

    // Toggle Chart vs List view
    const isChart = state.view === 'chart';
    $('chart-view').classList.toggle('active', isChart);
    $('list-view').classList.toggle('active', !isChart);
    $('balance-row').classList.toggle('hidden', !isChart);

    if (isChart) {
      renderDonutChart(data);
    } else {
      renderTransactionList(data.listItems);
    }

    // Sync settings UI controls
    syncSettingsUI();
  }

  function syncSettingsUI() {
    $('setting-carry-over').checked = !!state.settings.carryOver;
    $('setting-budget-mode').checked = !!state.settings.budgetMode;
    $('budget-amount-row').classList.toggle('hidden', !state.settings.budgetMode);
    $('setting-budget-amount').value = state.settings.budgetAmount || '';
    $('setting-dark-theme').checked = !!state.settings.darkTheme;
    $('setting-sheets-url').value = state.settings.sheetsUrl || '';
    $('setting-auto-sync').checked = !!state.settings.autoSync;
    $('sync-status-text').textContent = state.settings.lastSync
      ? `Last synced: ${state.settings.lastSync}`
      : 'Not synced yet';

    const hasPin = !!(state.settings.passcode && state.settings.passcode.length === 4);
    $('passcode-status-desc').textContent = hasPin
      ? '4-digit PIN for editing/deleting (ON)'
      : '4-digit PIN for editing/deleting (Off)';
    $('passcode-badge').textContent = hasPin ? 'Manage PIN' : 'Set PIN';
  }

  // -------------------- Modals: Add / Edit Transaction --------------------
  function buildCategoryPicker(type, selectedId) {
    const grid = $('tx-category-grid');
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const defaultId = selectedId && list.some((c) => c.id === selectedId) ? selectedId : list[0].id;

    grid.innerHTML = list.map((c) => `
      <button type="button" class="cat-pick-btn ${c.id === defaultId ? 'selected' : ''}" data-cat-id="${c.id}">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${c.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          ${c.svg}
        </svg>
        <span>${escapeHTML(c.name)}</span>
      </button>
    `).join('');

    grid.dataset.selected = defaultId;
    grid.querySelectorAll('.cat-pick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.cat-pick-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        grid.dataset.selected = btn.getAttribute('data-cat-id');
      });
    });
  }

  function updateTxTypeUI(type, selectedCatId) {
    $('tx-type').value = type;
    document.querySelectorAll('.type-pill').forEach((p) => {
      p.classList.toggle('active', p.getAttribute('data-type') === type);
    });
    buildCategoryPicker(type, selectedCatId);
  }

  function openTransactionModal(type = 'expense', categoryId = null) {
    state.editingTxId = null;
    $('tx-id').value = '';
    $('tx-modal-title').textContent = type === 'income' ? 'New Income' : 'New Expense';
    $('tx-amount').value = '';
    $('tx-note').value = '';
    $('tx-date').value = formatDateISO(new Date());
    $('tx-account').value = state.account === 'all' ? 'upi_bank' : state.account;
    $('btn-delete-tx').classList.add('hidden');
    updateTxTypeUI(type, categoryId);
    $('tx-modal-backdrop').classList.remove('hidden');
    setTimeout(() => $('tx-amount').focus(), 80);
  }

  function openEditTransactionModal(tx) {
    state.editingTxId = tx.id;
    $('tx-id').value = tx.id;
    $('tx-modal-title').textContent = 'Edit Transaction';
    $('tx-amount').value = tx.amount;
    $('tx-note').value = tx.note || '';
    $('tx-date').value = tx.date;
    $('tx-account').value = tx.account || 'upi_bank';
    $('btn-delete-tx').classList.remove('hidden');
    updateTxTypeUI(tx.type, tx.category);
    $('tx-modal-backdrop').classList.remove('hidden');
  }

  async function openEditTransferPrompt(tx) {
    const ok = confirm(`Delete transfer of ${formatINR(tx.amount)} (${ACCOUNT_LABELS[tx.fromAccount]} → ${ACCOUNT_LABELS[tx.toAccount]})?`);
    if (ok) {
      await dbDelete(STORE_TX, tx.id);
      state.transactions = state.transactions.filter((t) => t.id !== tx.id);
      render();
      showToast('Transfer deleted');
      maybeAutoSync();
    }
  }

  function closeTxModal() {
    $('tx-modal-backdrop').classList.add('hidden');
  }

  // -------------------- Passcode Logic --------------------
  function requirePasscodeIfEnabled(callback) {
    if (!state.settings.passcode || state.settings.passcode.length !== 4) {
      callback();
      return;
    }
    state.passcodeMode = 'verify';
    state.passcodeInput = '';
    state.passcodeCallback = callback;
    $('passcode-modal-title').textContent = 'Enter 4-digit PIN';
    $('passcode-modal-subtitle').textContent = 'Passcode required to edit or delete';
    $('passcode-error').textContent = '';
    $('btn-remove-passcode').classList.add('hidden');
    updatePasscodeDots();
    $('passcode-modal-backdrop').classList.remove('hidden');
  }

  function openPasscodeManager() {
    const hasPin = state.settings.passcode && state.settings.passcode.length === 4;
    state.passcodeInput = '';
    state.passcodeTemp = '';
    state.passcodeCallback = null;
    $('passcode-error').textContent = '';

    if (hasPin) {
      state.passcodeMode = 'verify';
      $('passcode-modal-title').textContent = 'Manage Passcode';
      $('passcode-modal-subtitle').textContent = 'Enter current PIN to change or disable';
      $('btn-remove-passcode').classList.add('hidden');
      state.passcodeCallback = () => {
        state.passcodeMode = 'set_new';
        state.passcodeInput = '';
        $('passcode-modal-title').textContent = 'New 4-digit PIN';
        $('passcode-modal-subtitle').textContent = 'Enter a new PIN or disable below';
        $('btn-remove-passcode').classList.remove('hidden');
        updatePasscodeDots();
      };
    } else {
      state.passcodeMode = 'set_new';
      $('passcode-modal-title').textContent = 'Set 4-digit PIN';
      $('passcode-modal-subtitle').textContent = 'Protects editing and deleting entries';
      $('btn-remove-passcode').classList.add('hidden');
    }

    updatePasscodeDots();
    $('passcode-modal-backdrop').classList.remove('hidden');
  }

  function updatePasscodeDots() {
    const dots = document.querySelectorAll('#passcode-dots span');
    dots.forEach((d, idx) => d.classList.toggle('filled', idx < state.passcodeInput.length));
  }

  async function handlePasscodeKey(key) {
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
          const cb = state.passcodeCallback;
          state.passcodeCallback = null;
          if (cb) {
            if ($('passcode-modal-title').textContent === 'Manage Passcode') {
              cb();
            } else {
              $('passcode-modal-backdrop').classList.add('hidden');
              cb();
            }
          } else {
            $('passcode-modal-backdrop').classList.add('hidden');
          }
        } else {
          $('passcode-error').textContent = 'Incorrect PIN';
          const dotsWrap = $('passcode-dots');
          dotsWrap.classList.remove('shake');
          void dotsWrap.offsetWidth;
          dotsWrap.classList.add('shake');
          state.passcodeInput = '';
          setTimeout(updatePasscodeDots, 250);
        }
      } else if (state.passcodeMode === 'set_new') {
        state.passcodeTemp = state.passcodeInput;
        state.passcodeInput = '';
        state.passcodeMode = 'confirm_new';
        $('passcode-modal-title').textContent = 'Confirm 4-digit PIN';
        $('passcode-modal-subtitle').textContent = 'Re-enter your new PIN';
        $('passcode-error').textContent = '';
        updatePasscodeDots();
      } else if (state.passcodeMode === 'confirm_new') {
        if (state.passcodeInput === state.passcodeTemp) {
          await saveSetting('passcode', state.passcodeInput);
          $('passcode-modal-backdrop').classList.add('hidden');
          syncSettingsUI();
          showToast('Passcode enabled');
        } else {
          $('passcode-error').textContent = 'PINs do not match. Try again.';
          state.passcodeMode = 'set_new';
          state.passcodeInput = '';
          state.passcodeTemp = '';
          $('passcode-modal-title').textContent = 'Set 4-digit PIN';
          $('passcode-modal-subtitle').textContent = 'Enter a new 4-digit PIN';
          updatePasscodeDots();
        }
      }
    }
  }

  // -------------------- Export / Import / Sync --------------------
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
    const rows = state.transactions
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
    const payload = {
      app: 'My Kharcha',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      transactions: state.transactions
    };
    downloadFile(`my-kharcha-backup-${formatDateISO(new Date())}.json`, JSON.stringify(payload, null, 2), 'application/json');
    showToast('JSON backup exported');
  }

  async function importJSON(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.transactions)) {
        showToast('Invalid backup file');
        return;
      }
      await dbClear(STORE_TX);
      for (const tx of parsed.transactions) {
        if (tx && tx.id && tx.date && tx.amount !== undefined) {
          await dbPut(STORE_TX, tx);
        }
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        for (const [k, v] of Object.entries(parsed.settings)) {
          await saveSetting(k, v);
        }
      }
      await saveSetting('seeded', true);
      state.transactions = await dbGetAll(STORE_TX);
      render();
      showToast(`Restored ${state.transactions.length} transactions`);
    } catch (err) {
      console.error(err);
      showToast('Failed to restore backup');
    }
  }

  async function syncToGoogleSheets(silent = false) {
    const url = (state.settings.sheetsUrl || '').trim();
    if (!url) {
      if (!silent) showToast('Enter a Google Sheets Apps Script URL first');
      return;
    }
    if (!navigator.onLine) {
      if (!silent) showToast('Offline — will sync when online');
      return;
    }
    try {
      if (!silent) $('sync-status-text').textContent = 'Syncing...';
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app: 'My Kharcha',
          syncedAt: new Date().toISOString(),
          transactions: state.transactions
        })
      });
      const stamp = new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
      await saveSetting('lastSync', stamp);
      syncSettingsUI();
      if (!silent) showToast('Sync request sent to Google Sheets');
    } catch (err) {
      console.error(err);
      if (!silent) showToast('Sync failed — check URL');
    }
  }

  function maybeAutoSync() {
    if (state.settings.autoSync && state.settings.sheetsUrl) {
      syncToGoogleSheets(true);
    }
  }

  // -------------------- Drawer & Screen Navigation --------------------
  function openDrawer() {
    $('filter-drawer').classList.add('open');
    $('filter-drawer-backdrop').classList.remove('hidden');
  }

  function closeDrawer() {
    $('filter-drawer').classList.remove('open');
    $('filter-drawer-backdrop').classList.add('hidden');
  }

  function openSettingsPage() {
    $('settings-screen').classList.add('active');
    syncSettingsUI();
  }

  function closeSettingsPage() {
    $('settings-screen').classList.remove('active');
    render();
  }

  function toggleView() {
    state.view = state.view === 'chart' ? 'list' : 'chart';
    render();
  }

  // -------------------- Wire Events --------------------
  function bindEvents() {
    // Top bar
    $('btn-filter-drawer').addEventListener('click', openDrawer);
    $('btn-close-drawer').addEventListener('click', closeDrawer);
    $('filter-drawer-backdrop').addEventListener('click', closeDrawer);

    $('btn-settings').addEventListener('click', openSettingsPage);
    $('btn-settings-back').addEventListener('click', closeSettingsPage);

    // Search
    $('btn-search').addEventListener('click', () => {
      const bar = $('search-bar');
      bar.classList.toggle('hidden');
      if (!bar.classList.contains('hidden')) {
        state.view = 'list';
        render();
        $('search-input').focus();
      } else {
        state.searchQuery = '';
        $('search-input').value = '';
        render();
      }
    });

    $('search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      if (state.view !== 'list') state.view = 'list';
      render();
    });

    $('btn-search-clear').addEventListener('click', () => {
      state.searchQuery = '';
      $('search-input').value = '';
      $('search-bar').classList.add('hidden');
      render();
    });

    $('btn-clear-cat-filter').addEventListener('click', () => {
      state.categoryFilter = null;
      render();
    });

    // Period arrows
    $('btn-prev-period').addEventListener('click', () => shiftPeriod(-1));
    $('btn-next-period').addEventListener('click', () => shiftPeriod(1));

    // Toggle chart / list
    $('btn-balance').addEventListener('click', toggleView);
    $('btn-balance-top').addEventListener('click', toggleView);
    $('btn-side-list-left').addEventListener('click', toggleView);
    $('btn-side-list-right').addEventListener('click', toggleView);
    $('btn-toggle-from-list').addEventListener('click', toggleView);

    $('btn-sort-toggle').addEventListener('click', () => {
      state.sortDesc = !state.sortDesc;
      render();
      showToast(state.sortDesc ? 'Newest dates first' : 'Oldest dates first');
    });

    // FAB Add buttons
    $('btn-add-expense').addEventListener('click', () => openTransactionModal('expense'));
    $('btn-add-income').addEventListener('click', () => openTransactionModal('income'));

    // Drawer account & periods
    $('account-selector').addEventListener('change', (e) => {
      state.account = e.target.value;
      closeDrawer();
      render();
    });

    document.querySelectorAll('.period-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-period');
        if (p === 'interval') {
          closeDrawer();
          $('date-modal-title').textContent = 'Custom Interval';
          $('date-start-label').textContent = 'Start date';
          $('date-end-wrap').classList.remove('hidden');
          $('filter-start-date').value = state.customStart || formatDateISO(new Date(state.anchorDate.getFullYear(), state.anchorDate.getMonth(), 1));
          $('filter-end-date').value = state.customEnd || formatDateISO(new Date());
          $('date-modal-backdrop').dataset.mode = 'interval';
          $('date-modal-backdrop').classList.remove('hidden');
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
          return;
        }
        state.periodType = p;
        closeDrawer();
        render();
      });
    });

    // Custom Interval / Choose date modal
    $('btn-close-date-modal').addEventListener('click', () => $('date-modal-backdrop').classList.add('hidden'));
    $('date-modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('date-modal-backdrop')) $('date-modal-backdrop').classList.add('hidden');
    });

    $('date-filter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const mode = $('date-modal-backdrop').dataset.mode;
      const startVal = $('filter-start-date').value;
      if (!startVal) return;

      if (mode === 'interval') {
        const endVal = $('filter-end-date').value || startVal;
        state.periodType = 'interval';
        state.customStart = startVal <= endVal ? startVal : endVal;
        state.customEnd = startVal <= endVal ? endVal : startVal;
      } else {
        state.periodType = 'date';
        state.anchorDate = parseISODate(startVal);
      }
      $('date-modal-backdrop').classList.add('hidden');
      render();
    });

    // Transaction Modal
    $('btn-close-tx-modal').addEventListener('click', closeTxModal);
    $('tx-modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('tx-modal-backdrop')) closeTxModal();
    });

    document.querySelectorAll('.type-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const type = pill.getAttribute('data-type');
        $('tx-modal-title').textContent = state.editingTxId
          ? 'Edit Transaction'
          : (type === 'income' ? 'New Income' : 'New Expense');
        updateTxTypeUI(type, null);
      });
    });

    $('tx-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const amount = parseFloat($('tx-amount').value);
      if (!amount || amount <= 0) {
        showToast('Enter a valid amount');
        return;
      }
      const type = $('tx-type').value;
      const category = $('tx-category-grid').dataset.selected;
      const account = $('tx-account').value;
      const date = $('tx-date').value;
      const note = $('tx-note').value.trim();

      const tx = {
        id: state.editingTxId || generateId(),
        type,
        category,
        amount,
        account,
        date,
        note,
        createdAt: state.editingTxId
          ? ((state.transactions.find((t) => t.id === state.editingTxId) || {}).createdAt || Date.now())
          : Date.now()
      };

      await dbPut(STORE_TX, tx);
      if (state.editingTxId) {
        state.transactions = state.transactions.map((t) => (t.id === tx.id ? tx : t));
        showToast('Transaction updated');
      } else {
        state.transactions.push(tx);
        showToast(type === 'income' ? 'Income added' : 'Expense added');
      }

      closeTxModal();
      render();
      maybeAutoSync();
    });

    $('btn-delete-tx').addEventListener('click', async () => {
      if (!state.editingTxId) return;
      const id = state.editingTxId;
      await dbDelete(STORE_TX, id);
      state.transactions = state.transactions.filter((t) => t.id !== id);
      closeTxModal();
      render();
      showToast('Transaction deleted');
      maybeAutoSync();
    });

    // Transfer Modal
    $('btn-transfer').addEventListener('click', () => {
      $('transfer-amount').value = '';
      $('transfer-note').value = '';
      $('transfer-date').value = formatDateISO(new Date());
      $('transfer-modal-backdrop').classList.remove('hidden');
      setTimeout(() => $('transfer-amount').focus(), 80);
    });
    $('btn-close-transfer').addEventListener('click', () => $('transfer-modal-backdrop').classList.add('hidden'));
    $('transfer-modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('transfer-modal-backdrop')) $('transfer-modal-backdrop').classList.add('hidden');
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
        createdAt: Date.now()
      };
      await dbPut(STORE_TX, tx);
      state.transactions.push(tx);
      $('transfer-modal-backdrop').classList.add('hidden');
      render();
      showToast('Transfer saved');
      maybeAutoSync();
    });

    // Settings controls
    $('setting-carry-over').addEventListener('change', async (e) => {
      await saveSetting('carryOver', e.target.checked);
      showToast(e.target.checked ? 'Carry over enabled' : 'Carry over disabled');
    });

    $('setting-budget-mode').addEventListener('change', async (e) => {
      await saveSetting('budgetMode', e.target.checked);
      syncSettingsUI();
    });

    $('setting-budget-amount').addEventListener('change', async (e) => {
      const val = Math.max(0, Number(e.target.value) || 0);
      await saveSetting('budgetAmount', val);
      showToast('Monthly budget saved');
    });

    $('setting-dark-theme').addEventListener('change', async (e) => {
      await saveSetting('darkTheme', e.target.checked);
      applyTheme();
    });

    $('btn-passcode-setting').addEventListener('click', openPasscodeManager);

    $('btn-export-csv').addEventListener('click', exportCSV);
    $('btn-export-json').addEventListener('click', exportJSON);
    $('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) importJSON(file);
      e.target.value = '';
    });

    $('btn-clear-data').addEventListener('click', async () => {
      if (!confirm('Clear ALL transactions permanently from this device?')) return;
      await dbClear(STORE_TX);
      await saveSetting('seeded', true);
      state.transactions = [];
      render();
      showToast('All data cleared');
    });

    $('setting-sheets-url').addEventListener('change', async (e) => {
      await saveSetting('sheetsUrl', e.target.value.trim());
      showToast('Sync URL saved');
    });

    $('setting-auto-sync').addEventListener('change', async (e) => {
      await saveSetting('autoSync', e.target.checked);
    });

    $('btn-sync-now').addEventListener('click', () => syncToGoogleSheets(false));

    // Passcode modal controls
    $('btn-close-passcode').addEventListener('click', () => {
      $('passcode-modal-backdrop').classList.add('hidden');
      state.passcodeCallback = null;
    });

    document.querySelectorAll('.keypad-grid button').forEach((btn) => {
      btn.addEventListener('click', () => handlePasscodeKey(btn.getAttribute('data-key')));
    });

    $('btn-remove-passcode').addEventListener('click', async () => {
      await saveSetting('passcode', '');
      $('passcode-modal-backdrop').classList.add('hidden');
      syncSettingsUI();
      showToast('Passcode disabled');
    });
  }

  // -------------------- Service Worker Registration --------------------
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    }
  }

  // -------------------- Boot --------------------
  async function init() {
    try {
      state.db = await openDB();
      await loadAllData();
      bindEvents();
      render();
      registerServiceWorker();
    } catch (err) {
      console.error('Initialization failed:', err);
      showToast('Error opening local database');
    }
  }

  init();
})();
