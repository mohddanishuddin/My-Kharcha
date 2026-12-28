<div align="center">

# My Kharcha

**Offline-First, Privacy-Focused Personal Expense Tracker PWA for India**

[![Version](https://img.shields.io/badge/Version-v36-10B981?style=flat-square)](./CHANGELOG.md)
[![Offline-First PWA](https://img.shields.io/badge/PWA-Offline--First-2B2B2B?style=flat-square&logo=pwa&logoColor=69C988)](https://mohddanishuddin.github.io/My-Kharcha/)
[![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla%20ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=1E1E1E)](#tech-stack--architecture)
[![IndexedDB](https://img.shields.io/badge/Storage-IndexedDB-4B5563?style=flat-square)](#tech-stack--architecture)
[![Zero Ads](https://img.shields.io/badge/Privacy-Zero%20Ads%20%7C%20Zero%20Tracking-15803D?style=flat-square)](#key-features)

**[Live Demo — Try My Kharcha →](https://mohddanishuddin.github.io/My-Kharcha/)**

</div>

---

## Screenshots

| Home Donut & Budget Bar | Date-Wise Transaction List | Calendar Heatmap (±30%) | Card-Based Settings |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home-donut.png" width="210" alt="My Kharcha Home Donut Chart" /> | <img src="docs/screenshots/list-view.png" width="210" alt="My Kharcha Date-Wise Transaction List" /> | <img src="docs/screenshots/calendar-heatmap.png" width="210" alt="My Kharcha Calendar Spending Heatmap" /> | <img src="docs/screenshots/settings.png" width="210" alt="My Kharcha Settings and Backup" /> |
| Hairline SVG donut, auto monthly budget, & daily Safe-to-Spend | Monefy Pro-sized typography, equal-clarity notes & 1-tap duplicate | Green / brown / red daily spend vs. historical average | Distinct cards, dark/light themes & 30-day Recycle Bin |

---

## Why I Built My Kharcha

I wanted the speed, visual clarity, and everyday polish of classic expense trackers like Monefy Pro — without subscriptions, forced cloud lock-in, or ads. Most trackers either hide basic backups behind a paywall or keep your financial history on someone else's servers. **My Kharcha** is built for Indian spending habits (`₹` / INR formatting in Lakhs & Crores, Cash + UPI/Bank accounts), works instantaneously offline on your phone's private IndexedDB, and gives you 100% ownership of your data — optionally backed up to your own personal Google Sheet and a second Mirror Sheet.

---

## Key Features

- **Visual Donut & Long-Press Peek:** Interactive straight symmetrical **12-slot** rectangular perimeter donut chart (top 4, bottom 4, left 2, right 2; top 11 + `Others` `...` when `>12` active categories) with balanced subsets for `<12` categories, symmetrical `24×24` hairline SVG icons, exact cyclic DP slot assignment guaranteeing 100% connected non-crossing connector lines, `<1%` tiny-share formatting, and a `380ms` long-press category amount preview.
- **Smart Auto-Budgets & Daily Safe-to-Spend:** Automatically calculates your monthly budget (and per-category budgets) as the average of all completed past months, with optional custom overrides, an uncapped over-budget meter, and a live `Safe: ₹X/day (Nd left)` guide for the current month.
- **±30% Daily Average Calendar Heatmap:** Monthly 7-column heatmap comparing every day's spend against your historical per-day average — green (`< 70%`), brown (`70%–130%`), and red (`> 130%`) — with smooth horizontal month swipe and 1-tap date filtering.
- **Smart Note Auto-Suggest & Auto-Category:** Upward Monefy Pro-style note dropdown (after `3+` characters, ranked by prefix/frequency/recency) that predicts and auto-selects the matching category without overwriting manual picks, and clears the auto-selection if you edit the note into something else.
- **Full-Screen Calculator Entry Screen:** Inbuilt dark 4×4 arithmetic calculator (safe parser, zero `eval()`), PC physical keyboard support, and zero mobile keyboard overlap (auto-collapses numpad when typing notes).
- **1-Tap Duplicate, Templates & Drag-to-Date:** Save frequent irregular entries as quick 1-tap templates right on the entry screen, clone any row for today with **UNDO**, or long-press (`380ms`) any Date-wise row to drag and drop it onto a Quick Date Strip pill (including empty dates) or any date header with instant **UNDO**.
- **5-Tab Trends & Rupee MoM Insights:** Full-screen offline Trends view with a balanced 5-tab bar (**Yearly** default, **Top Cats**, **Expense**, **Savings** on a fixed `12M` window, and dedicated **MoM** rupee-delta tab) giving every chart generous vertical height and zero extreme percentages.
- **Monefy Pro-Style Recurring Entry Engine:** Loop-arrows toggle on New/Edit entries opening a Monefy Pro bottom sheet (`START ON` / `STOP ON` / `REMINDER`, 7 frequencies, `Every month` same-day vs `Last day of the Month`), strict local-date generation up to today, `lastGeneratedDate` + `skippedDates` anti-resurrection guards across Recycle Bin purge, and a Settings **Recurring Records** manager.
- **Offline-First IndexedDB + Google Sheets Mirror Sync (`MyKharchaMeta`):** All records stay locally in `my_kharcha_db` (v2) with service-worker offline support (`my-kharcha-v36`), versioned assets, and network-first HTML navigation so upgrades stay atomic. Optional Google Apps Script sync backs up transactions (incl. `recurringRuleId` & `recurringDate`) plus `MyKharchaMeta` (`recurringRules`, `templates`, `budgets`) to both main and 2nd Mirror Sheets, detects older Apps Script deployments cleanly, and preserves local rules on old-Sheet restores.
- **30-Day Recycle Bin & 4-Digit Edit PIN:** Soft-deleted entries stay safe for 30 days with restore / **UNDO** support; sensitive actions (Edit/Delete, Restore, Import Replace, URL/Secret reveal, Permanent Delete) require your 4-digit PIN (5 wrong attempts lock for 1 minute).
- **Monefy Pro CSV & Sanitized JSON Import/Export:** 1-tap `;` and `,` CSV import (handles `DD/MM/YYYY`, Indian thousands commas, European decimal commas like `12,50` / `12,5`, skipped-row report, auto-created categories, and preview modal). Exported JSON backups automatically strip your PIN, secret key, and Apps Script URL.
- **Date-Wise, Category-Wise & Top Spends List Views:** Cycle cleanly between large Monefy Pro-style Date-wise rows, `40px`-icon Category-wise totals (with synthetic `Carry over` row and monthly/yearly `12×` budget bars), and Top Spends (highest-to-lowest amount). Combine Account + Period + Calendar Date + Category + Search filters effortlessly.

---

## Tech Stack & Architecture

- **Frontend:** Pure vanilla HTML5, CSS3, and ES6+ JavaScript (zero build step, zero framework bloat)
- **Local Storage:** IndexedDB (`my_kharcha_db`, schema v2) with separate `transactions`, `categories`, and `settings` stores
- **PWA / Offline:** `manifest.json` + `sw.js` (isolated cache cleanup that only touches `kharcha` caches)
- **Optional Cloud Backup:** Self-hosted Google Apps Script Web App (`SYNC_SECRET`, plain-text `'@'` date protection, `MIRROR_SHEET_ID`, 7-day rolling snapshots)
- **Verification:** Automated real headless Chromium (CDP WebSocket) QA suite covering fresh & 5,000-entry upgrade profiles, `360×640` & `390×800` touch viewports, offline reload, local fake Google Sheets endpoint, and static safety scans

```text
My-Kharcha/
├── index.html          # App shell, screens, cards & modals
├── styles.css          # Dark & light themes, responsive layout, animations
├── app.js              # IndexedDB, charts, calculator, drag & drop, sync engine
├── sw.js               # Service worker (offline cache: my-kharcha-v30)
├── manifest.json       # PWA metadata & icons
├── icons/              # 192×192 & 512×512 app icons
├── docs/screenshots/   # Privacy-safe mobile screenshots for README
├── CHANGELOG.md        # Complete version history (v1 – v30)
└── AGENTS.md           # Safety & QA rules for AI-assisted changes
```

---

## Quick Setup

### Option A — Use Instantly (GitHub Pages)
1. Open **[https://mohddanishuddin.github.io/My-Kharcha/](https://mohddanishuddin.github.io/My-Kharcha/)** in Chrome / Safari on your phone.
2. Tap **Add to Home Screen** (Install App) for a full-screen offline-first PWA experience.
3. Fresh installs start completely clean with `0` entries.

### Option B — Self-Host Your Own Fork
1. Fork this repository on GitHub.
2. Enable **Settings → Pages → Deploy from branch (`main`, `/root`)**.
3. Open your fork's GitHub Pages URL and install as a PWA.

### Optional — Connect Your Own Google Sheet (+ 2nd Mirror Backup)
1. Create a new Google Sheet (and optionally a 2nd Sheet as your Mirror Backup).
2. In **My Kharcha → Settings → 4. Google Sheets Cloud Sync**, tap **URL & Script** and copy the complete Google Apps Script.
3. Paste it into **Extensions → Apps Script** on your main Google Sheet, set your own `SYNC_SECRET` and optional `MIRROR_SHEET_ID`, then click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone*).
4. In the app, unlock the URL & Secret fields with your 4-digit Edit PIN (change the default PIN in Settings first!), paste the Web App URL and `SYNC_SECRET`, and run **Sync Now** + **Backup Health Check**.

> **Privacy Note:** This repository contains zero personal data, phone numbers, real expense records, PINs, secrets, or Sheet URLs. All screenshots use clean sample data only.

---

## Version History

See the full release log in **[CHANGELOG.md](./CHANGELOG.md)** (`v1` through `v30`).

**Latest — `v30`:** **5-tab Trends & Insights** (`Yearly` default, fixed `12M` `Top Cats`/`Expense`/`Savings`, dedicated `MoM` tab), **clean 6-button sidebar**, **Monefy Pro Recurring Entry Engine** (anti-duplicate & Recycle Bin purge-safe), and **`v30` Google Apps Script + `MyKharchaMeta` sync** with old-script detection.

---

## About the Developer

**Mohd. Danish Uddin** — Bhopal, India
SAP Consultant & indie web-app builder passionate about fast, privacy-first personal utility apps that put users in complete control of their own data.

- GitHub: **[@mohddanishuddin](https://github.com/mohddanishuddin)**
