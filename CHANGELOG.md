# Changelog

All notable changes to **My Kharcha** are documented in this file.
Versioning uses whole numbers only (`v1`, `v2`, `v3`, ...).

## v43 — 2027-01-02
- **Smart Budget Pace Projection + 5-Day Grace Period:** Added `computeSmartMonthProjection()` splitting current-month expenses into once-a-month **`fixedSpent`** (`maid`, `zainab`, `home/rent`, `bills`, `education`, `qurbani & religious`, `renovation`, plus recurring entries) and daily **`variableSpent`**. During **Days 1–5** of the current month, the striped Ghost Fill projection is hidden completely so fixed start-of-month bills never explode past 100%; from **Day 6 onward**, Ghost Fill (and Donut flip `Est:`) uses `fixedSpent + (variableSpent / dayOfMonth) * daysInMonth`.
- **Category Icons Fix & Bigger `38px` Glowing Picker Grid:** Replaced **`Maid`** with a crisp straight **Broom**, **`Food`** with a clean **Food Bowl / Plate**, and **`Pets`** with a crisp **Paw Print** across `SMART_ICON_MAP` and defaults. Enlarged 3-column Category Picker icons to **`38×38`** with soft category-tinted glow and generous `106px` card height (`0` clipping, `0` overflow on `360×640`).
- **Skip Empty (`0`-Entry) Past Years:** Added `getNavigableYears()` and `getAdjacentYear()` so Year mode (`<`/`>` arrows and horizontal swipe carousel) steps strictly through years with active expenses plus the current calendar year, disabling `<` cleanly at the oldest active year (e.g., `2022` — no empty `2021`/`2020`).
- **Version & Cache:** Bumped `APP_VERSION` (`v43`), `manifest.json` (`"version": "43"`), `index.html` (`?v=43`), and `sw.js` (`my-kharcha-v43`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v42 — 2026-12-31
- **Always-Visible `+ Choose Category` Pill Below Description:** Kept `#btn-entry-change-cat` permanently visible right below the Description `<input>` on the Add/Edit Expense screen even when no category is selected yet. Unmatched notes (e.g., `Aadhar card PVC`) show a crisp mint-accented **`+ Choose Category`** pill with a grid icon; selected/auto-matched categories switch smoothly to `[Icon] Category Name  Change`.
- **1-Tap Open Without Dismissing Keyboard First:** Added `pointerdown`/`mousedown` `preventDefault()` + duplicate-fire guard on `#btn-entry-change-cat` so tapping the pill while typing immediately blurs the input (hiding the Android keyboard) and opens the 3-column `94dvh` Category Picker in **1 single tap** with zero `blur` swallowing or numpad flash (`state.openingCatPicker`).
- **Smart Keyboard `Enter` (`✓`) Fallback:** Pressing `Enter` with amount `> 0` and no category selected blurs the input and opens the Category Picker directly; with a category selected/auto-matched, it still saves in 1 tap.
- **Version & Cache:** Bumped `APP_VERSION` (`v42`), `manifest.json` (`"version": "42"`), `index.html` (`?v=42`), and `sw.js` (`my-kharcha-v42`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v41 — 2026-12-29
- **Canonical Category Dedup (`and` ↔ `&`, Zero Data Loss):** Added `canonicalCatKey()`, `normalizeCatDisplayName()`, and `getCanonicalCategoryId()` so `Meat and Fish` / `Meat & Fish` and `Milk and dairy` / `Milk & dairy` automatically merge cleanly in both `Choose Expense Category` and Donut/List totals without deleting or mutating any historical IndexedDB records. Also prevents future CSV imports from creating `and`/`&` duplicates.
- **Upgraded Category Icons (`Zainab`, `Maid`, `Milk & dairy`):** Updated `SMART_ICON_MAP` and `DEFAULT_EXPENSE_CATEGORIES` so **`Zainab`** uses a crisp **Heart** icon, **`Maid`** uses a clean **Broom + Sparkle** icon, and **`Milk & dairy`** uses a **Milk Bottle / Carton** icon (no longer duplicating `Kids`).
- **Hidden `Others` From Category Picker:** Removed `Others` (`...`) from the selectable `Choose Expense Category` grid while keeping it intact for the Donut chart overflow bucket and legacy record viewing/editing.
- **Skip Empty (`0`-Entry) Past Months:** Added `getNavigableMonthKeys()`, `getAdjacentMonthKey()`, and `canShiftBackward()` so Month navigation (`<`/`>` arrows, month strip labels, and horizontal swipe carousel) steps strictly through months with active expenses plus always includes the current calendar month (skipping `₹0` past months like `MAY 22`).
- **Auto-Hide Obstructed / Out-of-Range Donut Lines:** Added point-to-segment Donut obstruction (`minCenterDist >= rOuter - 2`), radial angle (`<= 54°`), and outward normal checks in `buildDonutMarkup()` so awkward cross-ring lines on heavily skewed months (e.g., `76%` dominant slice in `OCT 22`) are cleanly omitted while balanced months keep crisp non-crossing connectors.
- **Version & Cache:** Bumped `APP_VERSION` (`v41`), `manifest.json` (`"version": "41"`), `index.html` (`?v=41`), and `sw.js` (`my-kharcha-v41`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v40 — 2026-12-29
- **Real 7-Day & 30-Day Rolling Backup in Apps Script + 5-Row Live Snapshot Card:** Upgraded `APPS_SCRIPT_TEMPLATE` in [app.js](app.js) with Day-1 creation and rolling `Backup_7d` (7d) & `Backup_30d` (30d) tabs (stored in Mirror spreadsheet if configured, else Main), `PropertiesService` metadata (`SNAP_7D_META`, `SNAP_30D_META`), anti-wipe guards (`0` entries or `>20%` unexpected row drop skip overwrite), authenticated `snapshotNow` action, safe creation on `health`, and IST timestamps. Expanded **Live Backup Snapshot** card to **5 rows** (`Main Sheet`, `2nd Mirror Sheet`, `7-Day Snapshot (7d)`, `30-Day Snapshot (30d)`, `This Device (Local)`) with crisp 3-state display (`exists` / `Pending next sync` / `Redeploy Apps Script to enable`), matching parity inside **Backup Health Check** popup, and `Manage deployments → Edit → New version → Deploy` note in `URL & Script`.
- **Add/Edit Expense Save & Keyboard UX Fix:** Decoupled `#btn-entry-primary-action` (`SAVE` / `CHOOSE CATEGORY`) outside collapsible `#entry-numpad-wrap` into a sticky bottom `.entry-save-bar` so it stays permanently visible even when typing notes. Pressing keyboard `Enter`/`Done` triggers direct 1-tap Save when amount `> 0` and category is selected/auto-matched; blurring Note restores the custom number pad so zero blank void remains.
- **Home Screen Swipe-Up → `Records`:** Added vertical swipe-up gesture (`deltaY <= -65px`, `|dy| > |dx| * 1.5`) on `#chart-view` opening the current period's `Records` list without interfering with horizontal month swipes, Donut flip, Bottom Nav, or overlays.
- **Full-Height 3-Column Category Picker:** Expanded `#cat-picker-backdrop` to `94dvh`, switched from 4 cramped columns to **3 spacious columns**, enlarged icons to **`32×32`**, and prevented 2-line label clipping on long names (`Qurbani & Religious`, `Godown & Property`, `Electronics & Gadgets`).
- **Autocomplete Touch Scroll Glitch Fix:** Enabled smooth native vertical scrolling (`touch-action: pan-y`, `overscroll-behavior: contain`) on `#entry-note-suggestions`, stopped selecting on `touchstart`/`mousedown`, selected strictly on clean tap (`<10px` move, zero scroll), and prevented premature `blur` dismissal during active scroll.
- **Version & Cache:** Bumped `APP_VERSION` (`v40`), `manifest.json` (`"version": "40"`), `index.html` (`?v=40`), and `sw.js` (`my-kharcha-v40`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v39 — 2026-12-29
- **Dedicated `Cloud Sync & Backup` Sub-Page:** Replaced the inline `4. Google Sheets Cloud Sync` and `5. Backup & Import` blocks on main Settings with one sleek clickable **`4. Cloud Sync & Backup`** card (showing a mint cloud icon, live `Last synced: DD/MM/YYYY HH:MM IST` subtitle, and chevron `›`), and renumbered Recycle Bin to `5. Recycle Bin (30 Days Safe)`. Tapping opens `#cloud-backup-screen` (`←` Back returns cleanly to Settings, Bottom Nav hides cleanly, Android Back chain `Cloud → Settings → Home`).
- **Always-Visible Live Backup Snapshot Card:** Added a 4-row glassmorphic status card (`Main Sheet` date/entries/expense + `OK`/`Needs Sync` pill, `7-Day Snapshot (7d)`, `30-Day Snapshot (30d)`, and `This Device (Local)`) backed by `localStorage` (`my_kharcha_last_health_snapshot`) for instant offline display, auto-updated on Sync & Health Check, with non-blocking silent background refresh (`Updating...` pill) when online with a configured URL. Zero Apps Script redeploy required.
- **Clear `Cloud vN` Pill:** Relabeled `#sync-version-pill` to `Cloud v${cloudVersion}` (e.g., `Cloud v36`) so cloud backup revision is never confused with app version `v39`. Header Sync button opens `Cloud Sync & Backup` directly when no URL is configured.
- **Version & Cache:** Bumped `APP_VERSION` (`v39`), `manifest.json` (`"version": "39"`), `index.html` (`?v=39`), and `sw.js` (`my-kharcha-v39`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v38 — 2026-12-29
- **Bigger Month Switcher Strip & Slate Chevron Pills:** Increased strip height to `52px`, enlarged active month label (`DEC 26`) to `20–22px` extra-bold and inactive adjacent labels (`NOV 26`) to `16.5–18px` semi-bold, and upgraded `<`/`>` controls to crisp `26px` SVG chevrons inside circular `44px × 44px` slate pill buttons (both Dark & Light themes).
- **Taller, Bolder Glassmorphic Budget Card:** Increased card padding (`14px 16px 13px`, `18px` radius), enlarged top row to `16.5px` bold (`tabular-nums`), thickened progress track to **`11px`** (Today Marker & Limit Marker `18px × 3px`), and enlarged bottom row (`Avg/day` + `Left/Over`) to `14.5px` semi-bold — eliminating awkward vertical space (`topGap = 14.3px` on `390×800`).
- **Bigger, Sharper Glowing 14-Slot Donut Icons:** Kept the clean `v37` 14-slot layout (**Top 4, Bottom 4, Left 3, Right 3**, `0` crossings, locked **`207.3px`** diameter across `OCT`/`NOV`/`DEC`) while enlarging outer icons (`scale(1.72)`, `stroke-width: 1.18`) with subtle category-colored soft tint glow and bold **`16px`** `%` labels (updated ray-vs-box clip padding to `30/28/40`).
- **Chunkier `80px` Bottom Nav Bar & `68px` `+` FAB:** Raised `--bnav-height` to `80px` (+ safe-area, automatically updating `Records`, `Trends`, `Settings`, and toast spacing), enlarged tab icons to `26px`, labels to `13.5px` semi-bold, and center mint `+` FAB to **`68px × 68px`** (`34px` `+` SVG). Closed bottom gap cleanly (`botGap = 23.2px` on `390×800`) while keeping Add Expense `navHidden` and primary action unclipped on `360×640`.
- **Version & Cache:** Bumped `APP_VERSION` (`v38`), `manifest.json` (`"version": "38"`), `index.html` (`?v=38`), and `sw.js` (`my-kharcha-v38`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v37 — 2026-12-29
- **Restored Clean `v34` 14-Slot Donut Layout (`viewBox 400×520`):** Restored the owner-preferred **14-slot** perimeter layout (**Top 4** straight at `y=34`, **Bottom 4** straight at `y=472`, **Left 3** at `x=40`, **Right 3** at `x=360`) displaying top **13** active categories + single `...` (`Others`) slot when `>14` active categories exist. Cyclic order-preserving DP guarantees **14/14 connected, `0` crossing** connector lines.
- **Tighter Vertical Spacing & Locked `209.7px` Donut (`rOuter=112`, `rInner=74`):** Reduced `.budget-bar.budget-card` top margin (`2px`) and tuned `viewBox 400×520` top/bottom icon rows to eliminate the dead void below the Budget card (`34.3px` top gap on `390×800`, `12.5px` on `360×640`). Kept donut diameter strictly locked (`diff = 0.0px`) across `OCT 26`, `NOV 26`, and `DEC 26`.
- **All `v35` Polish Upgrades Kept Intact:** Bigger `60px` header, bigger `< NOV 26 DEC 26 >` strip, bigger Budget card (`9px` track, Today Marker, Ghost Fill), `70px` frosted Bottom Nav with **`64px` raised mint `+` FAB**, **`650ms` ease-out quart** rolling counters, and bigger Trends typography.
- **Version & Cache:** Bumped `APP_VERSION` (`v37`), `manifest.json` (`"version": "37"`), `index.html` (`?v=37`), and `sw.js` (`my-kharcha-v37`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v36 — 2026-12-28
- **Clean 12-Slot Straight Symmetrical Donut Grid (`viewBox 400×500`):** Replaced v35's staggered 16-slot layout with a strictly straight rectangular **12-slot grid** — Top row: 4 slots at exact `y=50` (`x=46, 149, 251, 354`), Bottom row: 4 slots at exact `y=442`, Left column: 2 slots at exact `x=42` (`y=192, 308`), Right column: 2 slots at exact `x=358` (`y=192, 308`).
- **Top 11 + `Others` Cap & Balanced Symmetry (`<12` categories):** Caps displayed slices at **12** (top 11 by spend + single `...` `Others` slot when `>12` active categories) to eliminate tiny `1%`/`<1%` spider-web clutter. Added `SYMMETRIC_SLOTS_12` balanced subset mapping so months with `<12` categories stay balanced left vs right (`|L-R| <= 1`, e.g. `9` cats = `4L/5R`, `10` cats = `5L/5R`) while cyclic DP guarantees **0 crossing** connector lines.
- **Locked `220.9px` Bold Donut (`rOuter=118`, `rInner=79`):** Shorter, cleaner connector lines with locked identical diameter (`diff = 0.0px`) across `OCT 26`, `NOV 26`, and `DEC 26` on `390×800`, and `0` overlaps / `0` horizontal overflow on `360×640`.
- **Version & Cache:** Bumped `APP_VERSION` (`v36`), `manifest.json` (`"version": "36"`), `index.html` (`?v=36`), and `sw.js` (`my-kharcha-v36`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v35 — 2026-12-28
- **Bigger Bold Header, Month Strip & Budget Card (Zero Dead Space):** Scaled top header to `60px` (`35px` mint wallet badge, `23px` title, `44px` tap targets), enlarged `< NOV 26 DEC 26 >` strip (`44px` height, `27px` arrows, `17–19px` active label), reduced wasted margin above the donut, enlarged Budget Card text (`14.5px` top row, `13.5px` sub-row), and thickened Budget bar track to `9px` (`15px` Today/Limit markers).
- **16-Slot Perimeter Grid & `222.8px` Bigger Donut (`viewBox 400×560`):** Upgraded from 14 to **16 slots** (**6 Left + 6 Right + 2 Top + 2 Bottom**; top 15 + `...` Others when `>16` active categories) with **16/16 non-crossing** connector lines (`0` crossings verified!). Enlarged donut to **`222.8px` diameter** on `390×800` (`rOuter=120, rInner=81`, `diff = 0.00px` across `NOV 26` & `DEC 26`), enlarged center totals (`29px` bold Expense, `15.5px` semi-bold Left/Over/Avg), scaled up flipped snapshot & long-press preview cleanly, and made `%` labels `15.5px` semi-bold.
- **Chunkier Bottom Nav Bar & `64px` Raised `+` FAB:** Increased Bottom Nav height to `70px` (+ safe-area), tab icons to `24px`, labels to `12.5px` semi-bold, and center glowing mint `+` FAB to **`64px × 64px`** (`32px` `+` SVG).
- **Silky `650ms` Speedometer Rolling Numbers:** Upgraded `animateCounter()` to `650ms` with smooth **ease-out quart** (`1 - Math.pow(1 - t, 4)`) across Donut center Expense, Budget Left/Over, and Budget card numbers (still cancelling in-flight `rAF` frames immediately on rapid taps so final values stay 100% exact).
- **Bigger Trends Readability & Versioning:** Slightly enlarged Trends tab pills, card headers (`16px`), and category names (`15px`). Bumped `APP_VERSION` (`v35`), `manifest.json` (`"version": "35"`), `index.html` (`?v=35`), and `sw.js` (`my-kharcha-v35`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v34 — 2026-12-28
- **Midnight Dark UI Overhaul:** Upgraded Dark theme from flat charcoal to a modern **Midnight Navy + Mint Green** fintech palette (`#0B101E` / `#0F172A` background, translucent `#131B2E` elevated cards with `1px` hairline borders, `#10B981 → #22C55E` mint accents, `#F43F5E` / `#FB7185` coral accents, `#F8FAFC` / `#94A3B8` text). Light theme stays clean and high-contrast.
- **Sleek Top Header & Glassmorphic Budget Card:** Added mint-green **Wallet SVG icon** inline beside `My Kharcha`, kept `Search` + 1-tap `Sync` (with pending dot) in the header, removed duplicate `Trends` & `Settings` header buttons, and wrapped the Budget bar + sub-row (`Avg/day`, `Left/Over`, Today Marker, Ghost Fill) in a rounded `16px` glassmorphic card.
- **Removed Duplicate Home Controls:** Removed the duplicate `Spent ₹...` pill, left/right `≡` buttons, and old floating `+` button from Home so the Donut center is the single source of truth (`213.4px` diameter on `390×800`, `+19px` bigger, `diff = 0.00px` across `NOV 26` & `DEC 26`).
- **Modern 5-Slot Frosted Bottom Navigation Bar:** Fixed frosted-glass nav bar (`Home`, `Records`, elevated glowing mint **`+` Add Expense FAB**, `Trends`, `Settings`) with active mint indicator pill, safe-area padding across all scrollable screens (`Records`, `Trends`, `Settings`), and synchronous + `MutationObserver` auto-hide on overlays (`Add/Edit Expense`, `Search`, `Drawer`, modals).
- **Version & Cache:** Bumped `APP_VERSION` (`v34`), `manifest.json` (`"version": "34"`), `index.html` (`?v=34`), and `sw.js` (`my-kharcha-v34`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v33 — 2026-12-28
- **100% Pure Expense Mode (Zero Data Deletion):** Existing `type === 'income'` rows remain untouched inside IndexedDB, JSON export, and Google Sheets sync, while being cleanly filtered out of UI, Home Donut, Lists, Search, Calendar, Trends, Note Auto-Suggest, and Recurring display.
- **Home Screen Cleanup:** Replaced dual `-`/`+` circles with one centered tactile coral-red **`+` (Add Expense)** circle (with ambient glow + `scale(0.93)` press + `hapticTap(10)`), replaced `Balance ₹...` with **`Spent ₹...`** (rolling `rAF` counter preserved), simplified Donut Center View 1 to 2 crisp lines (`₹Spent` + `Left ₹...`/`Over ₹...` or `Avg ₹.../d`), and updated View 2 (flipped) to `% of Budget` / `Est:` / `vs Prev 1-D` (removing `% Saved`). Kept `NOV 26` vs `DEC 26` donut diameter locked (`diff = 0.00px`).
- **Entry, Search & Settings Cleanup:** Locked entry creation/editing to `expense`, hid Income switcher and `Carry over` Settings row, updated Search summary bar to `X entries • Spent ₹Y` (zero `Income`).
- **Trends 4-Tab Pure Expense + Always-Open `Overall (All Categories) • 12M Trend` Sparkline:** Removed `Savings` tab, `Avg Income`, and `Net Savings` KPI cards. Now 4 balanced tabs (`Yearly` [single coral-red bars + Top 5 Biggest Spends], `Top Cats` [with always-open **Overall 12M Trend** sparkline card above category rows + single-open per-category sparklines], `Expense` [with Spend Pace Curve], `MoM`).
- **Monefy-Style Recurring Edit & Delete Scope Sheet:** Editing or deleting (after PIN) any recurring expense (`recurringRuleId` present) opens a frosted-blur 4-option bottom sheet (`THIS RECORD ONLY` / `THIS AND FUTURE RECORDS` / `ALL RECORDS` / `DO NOT SAVE CHANGES` or `CANCEL`).
- **Version & Cache:** Bumped `APP_VERSION` (`v33`), `manifest.json` (`"version": "33"`), `index.html` (`?v=33`), and `sw.js` (`my-kharcha-v33`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v32 — 2026-12-28
- **Home Budget Bar Overhaul (Zero Extra Height):** Replaced `Safe: ₹.../day` with a crisp 2-column single-line sub-row (`Avg: ₹X/day` left, `Left: ₹X (Xd)` / `Over: ₹X (Xd)` right using strictly local calendar dates; past completed months omit `(0d)` and hide over-budget right text), added **Today Marker** tick (`2px` vertical line) and **Projected Ghost Fill** translucent striped bar in current month/year, and upgraded bar fill gradients (`<85%` mint, `85–100%` amber, `>100%` coral-red). Kept `NOV 26` vs `DEC 26` donut diameter locked (`diff = 0.00px`).
- **Interactive Donut Center Snapshot Flip & Long-Press Tooltip:** Tapping the donut center smoothly flips between default `Income / Expense / Carry-over` totals and a compact 3-line snapshot (`Savings Rate`, `Est:`/`Avg`, `vs Prev 1-D`). Holding an outer category icon (`350ms`) displays a frosted floating glassmorphic tooltip (`Category • ₹X (Avg ₹Y/mo)`, auto-dismiss `2.8s`) without breaking normal tap-to-add. Fixed Light-theme `%` label contrast (`fill="var(--text-primary)"`).
- **Trends & Insights 4 New Visualizations (5-Tab Layout Preserved):**
  - **Spend Pace Curve (`Expense` tab):** Cumulative smooth SVG area-line chart comparing this month (`Day 1..today`) against completed months' average pace, with dotted ref line, glowing today dot, and header badge. Moved `Avg ₹...` pill to top-right clear zone to prevent bar-label collisions.
  - **Category Mini Sparklines (`Top Cats` tab):** Single-open CSS Grid accordion expanding a smooth 12-month SVG sparkline with `Min`/`Avg`/`Max` labels below any tapped category row.
  - **Top 5 Biggest Spends (`Yearly` tab):** Dynamically lists the 5 largest single expense transactions for the selected year bar.
  - **Savings Rate % (`Savings` tab):** Shows per-month `% Saved` / `% Deficit` in the tap detail pill and `12M Avg Savings Rate: X%` in the legend.
- **60fps Micro-Animations & Polish:** Added `tabular-nums` on all rupee amounts, ambient outer glow on `-`/`+` circles, gradient + shadow on `Balance`, `backdrop-filter: blur(4px)` on backdrops, `requestAnimationFrame` rolling counters (`240ms`, cancelled cleanly on rapid taps), `scale(0.93)` press feedback with guarded `hapticTap(10)`, `scaleY`/`scaleX` Trends bar grow animations (negative `Savings` bars grow down from `₹0`), and `@media (prefers-reduced-motion: reduce)`.
- **Version & Cache:** Bumped `APP_VERSION` (`v32`), `manifest.json` (`"version": "32"`), `index.html` (`?v=32`), and `sw.js` (`my-kharcha-v32`, deleting only `'kharcha'` caches). `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v31 — 2026-12-28 (Home Render Hotfix)
- **Root Cause Fixed (HTML/JS Cache Mismatch on Upgrade):** When upgrading from `v29` to `v30`, unversioned `./app.js` and cache-first `sw.js` (plus GitHub Pages `max-age=600`) allowed `index.html` (`v30`) to execute alongside stale cached `app.js` (`v29`). Old `bindEvents()` crashed at `$('btn-trends-6m').addEventListener(...)` after binding `#btn-settings` and before `render()`, leaving the Home screen blank (empty date strip, no donut/budget bar, static `Balance ₹0`) while Settings still opened and showed `v30`.
- **Versioned Assets & Atomic Network-First HTML:** Added cache-busting query strings (`./styles.css?v=31`, `./app.js?v=31`) in `index.html` and updated `sw.js` (`my-kharcha-v31`) to precache with `{ cache: 'reload' }`, serve HTML navigations **network-first** (offline fallback to cached `./index.html`), and register with `{ updateViaCache: 'none' }` so mismatched HTML/JS versions can never load together again.
- **Upgrade Safety Hardening:** Normalized `periodType`/`listMode` safely on startup and render, refreshed `location.href` with `{ cache: 'reload' }` on manual Reload, and improved `init()` error toast reporting. `DB_NAME` (`my_kharcha_db`), `DB_VERSION` (`2`), and `SYNC_SCHEMA_VERSION` (`30`) remain untouched.

## v30 — 2026-12-28
- **Trends & Insights 5-Tab Polish:** Removed `6M`/`12M` buttons and locked the rolling window to `12M` for `Top Cats`, `Expense`, and `Savings`. Separated `MoM Insights` into its own dedicated 5th tab (`Yearly` [default], `Top Cats`, `Expense`, `Savings`, `MoM`) so every chart gets generous vertical height (`viewBox 360×286`) on `360×640` and `390×800`.
- **Clean 6-Button Sidebar & Single-Account Header:** Removed the `All accounts INR` dropdown, `Day`, and `Week` buttons from the Left Drawer (leaving `Month`, `Year`, `All`, `Interval`, `Choose date`, `Trends & Insights`), and removed the redundant `"All accounts"` header subtitle. Silently locked active filter to `'all'` without deleting or modifying stored `tx.account` values.
- **Monefy Pro-Style Recurring Entry Engine (Zero DB Bump):** Added top-right loop-arrows button (`#btn-entry-recurring`, coral-red when active) + schedule label beneath date, Monefy Pro bottom sheet (`START ON`, `STOP ON`, `REMINDER`, 7 frequencies, `Every month` inline `[Start Date]` vs `Last day of the Month` pills, `REMOVE`/`CANCEL`/`OK`), and Settings **Recurring Records** manager (`Edit`, `Stop/Pause`, `Resume`). Uses strictly local-date math with month-end clamping (`Feb 28/29`, `30`-day months), `MAX_RECURRING_STEP = 500` guard, generation strictly up to today, `lastGeneratedDate` high-water mark, and `skippedDates` recorded on soft-delete / permanent delete / 30-day Recycle Bin purge so deleted entries never resurrect.
- **Google Sheet & Apps Script v30 Sync Upgrade:** Updated `APPS_SCRIPT_TEMPLATE` in place to append `recurringRuleId` and `recurringDate` at the END of `MyKharchaBackup` (backward-compatible with older Sheets), added dedicated `MyKharchaMeta` tab (mirrored to `MIRROR_SHEET_ID`) storing `recurringRules`, `templates`, and `budgets` with `schemaVersion: 30`, safe restore preserving local meta when absent on older Sheets/JSON backups, and a clear non-blocking old-Apps-Script redeploy notice in Settings.
- **Version & Cache:** Bumped `manifest.json` (`"version": "30"`), `APP_VERSION` (`v30`), and `sw.js` cache (`my-kharcha-v30`).

## v29 — 2026-12-28
- **Trends & Insights 4-Graph Overhaul:** Replaced the old dual-bar chart dropdown with a clean 4-pill switcher (`Expense`, `Savings`, `Top Cats`, `Yearly`) respecting active account filter and `Future recurring records`:
  - **Expense Trend (`6M`/`12M`):** Left Y-axis scale gridlines (`₹0`, mid, max), compact `₹` labels above every bar (staggered in `12M` mode so zero overlap on `360px`), dotted Average Expense line with `Avg ₹...` pill, and tap-to-inspect detail pill.
  - **Savings Flow (`6M`/`12M`):** Centered `₹0` baseline with green bars going UP (`+₹...`) for savings and coral-red bars going DOWN (`-₹...`) for deficits, plus tap-to-inspect detail pill.
  - **Top Categories (`6M`/`12M`):** Ranked horizontal colored breakdown bars with hairline SVG icons, exact `₹` total and `%` share, expandable beyond top 8, and tappable detail banner.
  - **Yearly Comparison (`2022–2026+`):** Automatically detects active calendar years (respecting `Future recurring records`), comparing Total Expense and Net Savings with compact `L`/`k` labels and tap-to-inspect detail pill.
- **Rupee-Based MoM Insights:** Replaced extreme percentage pills (e.g. `+3200% vs Nov`) with clear rupee delta pills (`+₹1,760`, `-₹4,444`, `₹0`) sorted by largest absolute rupee shift descending, keeping `₹current vs ₹previous` underneath each category name.
- **Version & Cache:** Bumped `manifest.json` (`"version": "29"`), `APP_VERSION` (`v29`), and `sw.js` cache (`my-kharcha-v29`).

## v28 — 2026-12-28
- **Removed Duplicate Entry Button:** Removed `.tx-dup-btn`, `duplicateTransaction()`, event listeners, and CSS across Date-wise, Category-wise, and Top Spends/Search rows to prevent accidental duplicates and keep row alignment crisp on `360px`–`390px`.
- **Smart PIN Guard (30-Day Edit Grace, Always PIN for Delete):** Added local calendar-day `getDaysOldFromToday()` check (`Math.round` DST-safe). Editing transactions within the last 30 days (including today and future entries) skips PIN; editing entries older than 30 days requires PIN. Deleting ANY transaction (including transfers and entry-screen delete) ALWAYS requires PIN.
- **Smart 48h Pending Sync Warning:** Persisted `syncPendingSince` and `pendingSyncCritical` in `STORE_SETTINGS`. Transient offline/network errors retry silently in the background and show the Home yellow warning banner only after `>= 48 hours` without a successful sync. Critical errors (`CLOUD_NEWER`, `OVERWRITE_BLOCKED`, `UNAUTHORIZED`, invalid Apps Script response) display the Home banner immediately.
- **Uniform `5. Backup & Import` Row UI:** Replaced the standalone `Import` button on `Import Monefy Pro CSV (;)` with a full-row tap and matching `>` chevron to match Export CSV, Export JSON, and Import JSON rows identically.
- **Larger Readable Settings Typography:** Enlarged Settings card headers (`17.5px` bold), row titles & action buttons (`16px` / `15.5px` semibold), descriptions (`14.5px`), meta/status lines (`13.5px`), and padding across Dark & Light themes.
- **Consistent Big Donut Size Across Months:** Reserved a fixed `15px` height slot for `#budget-safe-line` using `visibility: hidden` on past months so current (`DEC 26`) and past (`NOV 26`) months render the exact same large donut diameter.
- **Split Balance Row `≡` Shortcuts:** Wired the left `≡` button directly to Category-wise list and the right `≡` button directly to Date-wise list with clear `aria-label` attributes; center `Balance` pill keeps toggle behavior.
- **Smooth CSS Grid Accordions & White Active Highlight:** Upgraded Date-wise and Category-wise expand/collapse using CSS Grid `grid-template-rows: 0fr -> 1fr` + opacity fade (`300ms`), single rotating chevron (`0deg <-> 180deg`, `280ms`), and crisp white active/expanded highlight in Dark theme (high-contrast `#111827` in Light theme) while preserving Date-wise Drag & Drop.
- **Version & Cache:** Bumped `manifest.json` (`"version": "28"`), `APP_VERSION` (`v28`), and `sw.js` cache (`my-kharcha-v28`).

## v27 — 2026-12-28
- **Exact Monefy Pro Left Drawer Redesign:** Positioned `#filter-drawer` and backdrop below `#top-bar` (`top: var(--topbar-height)`), removed the duplicate drawer header, swapped `#btn-filter-drawer` between hamburger and `24×24` white left-arrow (`←`) on open/close (including backdrop tap and Android Back), compacted drawer width (`clamp(206px, 55vw, 240px)`), `#404040` dark / `#FFFFFF` light surface, `66px` account box with `30×30` yellow tag SVG & dropdown caret, and `58px` tall period + `Trends & Insights` buttons (`20px` regular font).
- **Year & All Category-Wise Amount DESC Sort:** Updated `buildCategoryWiseListMarkup()` so expanded entries inside each category sort by highest amount first (`b.amount - a.amount`, tie-break latest date) in `Year` and `All` views while preserving latest-date order in `Day`/`Week`/`Month`/`Interval`/`Date`.
- **100% Connected Non-Crossing Donut Connector Lines:** Replaced greedy slot assignment with an exact order-preserving cyclic dynamic programming (`O(S²·K)`) solver across all 14 clockwise perimeter slots scored by `(crossings, occluded, localCost)`, guaranteeing 100% (`K` of `K`) active categories are connected with zero crossing connector lines.
- **4 New Cleaned-CSV Expense Categories:** Added first-class support for `Qurbani & Religious`, `Godown & Property`, `Zainab`, and `Electronics & Gadgets` with distinct colors, crisp `24×24` hairline SVG icons, exact slug IDs for Monefy CSV import (`0` fallback to `Others`), safe additive loading for existing IndexedDB profiles, and strict word-boundary auto-category keyword rules (`qurbani`/`bakra`, `godown`/`badwai`, `zainab ko diye`, `graphics card`/`earphones`/`mobile screen`) without breaking `"Tea"` vs `"Teacher fees"`.
- **Version & Cache:** Bumped `manifest.json` (`"version": "27"`), `APP_VERSION` (`v27`), and `sw.js` cache (`my-kharcha-v27`).

## v26 — 2026-12-28
- **Synthetic "Carry over" Row in Category-Wise List:** Added a read-only `Carry over` group at the very top (above `Net Income`) when Carry over is ON, non-zero, and unfiltered outside `All` view, with curved forward-arrow SVG, expandable read-only detail row, zero budget bar, and zero Balance double-counting.
- **Yearly Category Budget Progress Bars:** Extended the 3px category budget progress bar and caption to `Year` view (`monthlyLimit * 12`) under expense categories only when Budget mode is ON.
- **Quick Bookmarks / Templates on Entry Screen:** Persisted irregular expense/income templates in `STORE_SETTINGS` (`templates`, zero DB schema change) with a horizontal scrollable strip, 1-tap fill (`entryCategoryAuto = false`), duplicate prevention, and in-app delete confirmation modal.
- **3-Way Top Spends Sort:** Extended `#btn-sort-toggle` to cycle `date` → `category` → `amount` (Top Spends: highest to lowest) with date badges, duplicate buttons, preserved PIN/filters, and Drag & Drop strictly scoped to `date` mode.
- **6 / 12-Month Trend Bar Chart & MoM Insights:** Added full-screen `#trends-screen` accessible from `#top-bar` and `#filter-drawer` with pure-SVG offline `6M`/`12M` paired Income/Expense bars, single-category mode with dashed average line, tappable detail banner (non-breaking `+\u2060₹`), summary card, Month-over-Month category insights (`+X%`, `-X%`, `New spend`, zero `NaN`/`Infinity`), race-free `closeDrawer(false, openTrendsScreen)` navigation, and full Dark/Light theme parity.
- **Version & Cache:** Bumped `manifest.json` (`"version": "26"`), `APP_VERSION` (`v26`), and `sw.js` cache (`my-kharcha-v26`).

## v25 — 2026-12-28
- **Monefy Pro-Exact Date-Wise List Typography:** Upgraded date header and total sizes to `20px`, category and amount to `19.5px`, and note/comment text to `19px` (`opacity: 1`) for equal clarity, with crisp light-theme contrast and clean `360px` spacing.
- **Card-Based Settings Redesign:** Reorganized Settings into distinct rounded cards (`Local Storage Info`, `1. App Version & Update`, `2. Balance & Budgets`, `3. General & Security`, `4. Google Sheets Cloud Sync`, `5. Backup & Import`, and warm amber `6. Recycle Bin (30 Days Safe)`) across both dark and light themes.
- **Date-Wise Long-Press Drag & Drop + Quick Date Strip:** Added `380ms` conflict-free long-press dragging on Date-wise list rows to move entries onto any day pill in `#quick-date-strip` (including empty dates) or any visible `.date-group-header`, with **UNDO** toast, edge auto-scroll, disabled future dates, and Android Back cancel support.
- **Toast Tap-Through Fix:** Set `pointer-events: none` on `.toast` (keeping `pointer-events: auto` on `.toast-action`) so toast messages never block buttons like Balance.
- **Version & Cache:** Bumped `manifest.json` (`"version": "25"`), `APP_VERSION` (`v25`), and `sw.js` cache (`my-kharcha-v25`).
- Added `AGENTS.md` with project safety and verification rules.

## v24 — 2026-12-28
- **Auto Monthly Budget & Daily Safe-to-Spend:** Added `computeCompletedMonthsStats()` using strictly completed past months (default `autoMonthlyBudget: true` in `STORE_SETTINGS`), an `Auto Avg` / `Use Auto Avg` control in Settings, and a `Safe: ₹X/day (Nd left)` guide in the current month view.
- **Category-Wise Monthly Budgets:** Added completed-months per-category auto-average caps, custom overrides via a new `Category budgets` Settings modal (`#cat-budgets-modal-backdrop`), and sleek 3px mini progress bars in the Category-wise Month view.
- **Calendar Heatmap ±30% Average System & Swipe:** Switched calendar coloring to historical daily average (`< 70%` green, `70%–130%` brown, `> 130%` red, `0` neutral) with `Avg ₹X/day` legend and direct horizontal touch swipe (`>= 45px`, hard-capped at current month).
- **Bug Fixes:** Fixed Note auto-category reset when editing a matched note (`state.entryCategoryAuto`), fixed tapping a calendar date while in `Day`/`Week`/`Month`/`Year`/`All` modes, and fixed Search Back-button stack (`Chart → Search → Back → List → Back → Chart`).

## v23 — 2026-12-27
- **Note → Auto-Category Prediction:** Predicts the most frequent category for the typed/picked note and auto-selects it unless the user manually picked one (shows a non-blocking `Apply` cue).
- **Search Summary Bar:** Displays matching entry count, expense total, and income total above the list while searching.
- **1-Tap Duplicate / Repeat Entry:** Added compact duplicate buttons on Date-wise and Category-wise rows that clone the entry for today with an **UNDO** toast.
- **Calendar Spending Heatmap:** Added a 7-column Sun–Sat monthly heatmap toggle inside the list header with balanced `calendar` / `date-filter` Back-button handling.

## v22 — 2026-12-27
- **Long-Press Category Amount Preview:** Added `380ms` long-press preview on Home Donut perimeter icons showing a solid filled icon circle and an embossed green center badge with category name and total INR amount.
- Added tap-outside dismissal, `>10px` move cancellation for swipes, and `user-select: none` / `-webkit-touch-callout: none`.

## v21 — 2026-12-27
- **Largest-First Smart Donut Slot Assignment:** Assigned active categories largest-to-smallest to the nearest unused perimeter slot so major slices sit beside their own icons.
- **Strict Line-of-Sight Connectors:** Added tiny-sliver clutter guard, outward normal check, max angular reach, and zero crossing / icon-box intersection checks.

## v20 — 2026-12-27
- **40px Category-Wise List Overhaul:** Enlarged Category-wise icons to crisp `40×40` hairlines (`stroke-width="1.05"`), matched `20px` regular typography and squircle count badges, tightened group spacing to `2px`, and fixed bottom scroll clipping above `-`/`+` buttons.

## v19 — 2026-12-27
- **Dynamic Active-Only Home Icons:** Stopped padding zero-spend (`₹0`) categories on the Home Donut; displays only active spending categories (capped at top 13 + `...` Others when >14).
- **Tiny Expense Formatting:** Rendered small non-zero shares as `<1%` instead of `0%`.
- **Smart Note Auto-Suggest Dropdown:** Added upward Monefy Pro-style note suggestions when typing `3+` characters (case-insensitive dedup, prefix-first ranking).

## v18 — 2026-12-27
- **Symmetrical Hairline Icon Overhaul:** Upgraded `SMART_ICON_MAP` to clean symmetrical `24×24` Monefy Pro-style hairline SVG outlines.
- **Cleaner Over-Budget Label:** Replaced the bullet format with `Budget 133% (+₹X)` / `Budget 68%`.

## v17 — 2026-12-27
- **3-Slot Short Month Strip:** Updated Month view strip to uppercase `OCT 26 | NOV 26 | DEC 26` with future cap.
- **Uncapped Over-Budget Meter:** Added proportional 100% white limit tick marker and red overrun bar for spending above budget.
- **Monefy Pro List Polish:** Updated list header toggle button, indentation, squircle badges, and highest-to-lowest same-date sorting.

## v16 — 2026-12-27
- **Enlarged Home Screen Donut:** Expanded SVG viewBox to `400×520` (`rOuter=114`, `rInner=70`), tightened dead top/bottom gaps, switched to exact ray-vs-box connector clipping, and enlarged `-`/`+` circular buttons.

## v15 — 2026-12-27
- **Data-Safety Guards:** Added empty and all-deleted guards to both JSON backup import and Google Sheet restore; strengthened small-dataset overwrite protection in the copyable Apps Script template.
- **History & Back Fixes:** Balanced Search bar, PIN changer, Drawer, Settings (`fromPop`), and Health Check `onAfterPop` callbacks.
- **Bug Fixes:** Fixed `__others_grouped__` (`Others ...`) filtering, chained unary signs in `safeEvaluateExpression` (e.g., `--5`), and added future-date warning in the Transfer modal.

## v14 — 2026-12-27
- **Category-Wise & Date-Wise List Toggle:** Added sort toggle switching between chronological Date-wise grouping and Category-wise highest-to-lowest grouping across all periods.
- **Full-Screen Dark Calculator Entry Screen:** Replaced the popup entry form with a full-screen dark New/Edit screen featuring an inbuilt 4×4 arithmetic calculator (safe evaluator, zero `eval()`), PC keyboard support, and zero mobile keyboard overlap (hides numpad when Note is focused).

## v13 — 2026-12-27
- **Permanent Current-Period Cap:** Hard-capped forward navigation strictly at today's current Day/Week/Month/Year across arrows, swipes, and mode switches.
- **Year in Month Strip:** Displayed the year alongside month labels.
- **Unclipped Fixed PWA Layout:** Switched `.screen` to a rock-solid `position: fixed; inset: 0` flex layout so bottom `-` and `+` buttons remain unclipped on mobile viewports.

## v12 — 2026-12-27
- **Strict Future-Period Blocking:** Disabled forward navigation past the current period when `Future recurring records` is OFF and clamped `All` view end labels.
- **Mobile Safe-Area Sizing:** Tightened vertical spacing and bottom safe-area padding for `-`/`+` buttons.

## v11 — 2026-12-27
- **Strict 14-Slot Perimeter Grid:** Locked the Home Donut perimeter to 14 evenly spaced slots (top 4, right 3, bottom 4, left 3), grouping overflow into `...` (Others), with larger HD icons and bolder `-`/`+` buttons.

## v10 — 2026-12-27
- **Layout & Swipe Fixes:** Added `.app-shell { overflow: clip; }` and `.list-slide { touch-action: pan-y; }`.
- **Back Chain Fix:** Updated passcode and confirm modals to run callbacks strictly after `popUiState`'s `popstate` fires.
- Wired tapping the Recycle Bin count badge to open the bin and applied `SMART_ICON_MAP` in the Add form category picker.

## v9 — 2026-12-27
- **Settings Button Fixes:** Wired `#btn-reload-pill` (`Reload`), `#passcode-badge` (`Change PIN`), and clickable `Import` label for CSV import.

## v8 — 2026-12-27
- **Smooth Swipe Carousels:** Added 3-slide swipe carousels on both the Home Donut Chart and Transaction List views.

## v7 — 2026-12-27
- **HD Icons, Larger UI & Help Guides:** Upgraded category icons, enlarged Settings typography and Home controls, and added circular `?` help guide modals explaining every Settings section.

## v6 — 2026-12-27
- **Smooth UI & Animations:** Added smoother screen/panel transitions and initial swipe navigation inspired by Monefy Pro.

## v5 — 2026-12-27
- **History Stack Cleanup:** Updated modal close actions (`×` / Save) and screen closes to call `popUiState` (`history.back()`) so extra Back presses don't accumulate.

## v4 — 2026-12-27
- **CSV Decimal & Auto-Retry Fixes:** Fixed single European decimal comma parsing (`-12,5` → `-12.5`), improved Recycle Bin/script modal Back handling, and auto-retried pending sync on app reopen when online.

## v3 — 2026-12-27
- **Apps Script Plain-Text Date Fix:** Added `.setNumberFormat('@')` before `.setValues(...)` and `normalizeDateCell()` using `Utilities.formatDate(..., 'Asia/Kolkata', 'yyyy-MM-dd')`.
- **Sync Safety & Visibility:** Made Health Check `Sync Now` non-forced by default, rejected empty/invalid Sheet restores, added visible pending-sync banner with `online` auto-retry, sanitized JSON backup exports (stripped PIN, secret, URL), and removed sample seed entries on fresh installs.
- **CSV & Transfer Fixes:** Added `,`/`;` delimiter detection, skipped-row reporting, European decimal comma handling, and account-level transfer balance inclusion.

## v2 — 2026-12-27
- **UI & Space Optimization:** Enlarged the Home Donut chart, category icons, and bottom `-`/`+` buttons to match Monefy Pro proportions.
- **Monefy Pro CSV Importer:** Added `;`-separated full-history CSV importer with `DD/MM/YYYY` parsing, automatic missing category creation, and verified preview modal.
- **Backup & Safety Architecture:** Added 30-day Recycle Bin with **UNDO**, Google Sheets Auto-Sync + 2nd Mirror Sheet (`SYNC_SECRET` & `MIRROR_SHEET_ID`), single-flight sync queue, same-device recovery, Health Check comparison, and 4-digit Edit Passcode with 5-attempt lockout.

## v1 — 2026-12-27
- **Initial Release:** Built offline-first **My Kharcha** PWA with IndexedDB storage, dark charcoal theme, Indian Rupee (`₹`) formatting, interactive Home Donut chart, Date-wise collapsible transaction list, Left Filter Drawer (accounts & period filters), full-page Settings, Transfer support, CSV/JSON export & import, manifest, service worker, and 192×192 / 512×512 app icons.
