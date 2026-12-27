# My Kharcha: rules for the AI agent

Offline-first vanilla JS PWA (IndexedDB, service worker, Google Apps Script backup).
This app holds the owner's real money records. Data safety comes before features.
Reply to the owner in Roman Hindi (never Devanagari script).

## Hard rules
- Never change the IndexedDB name or structure in a way that loses or rewrites existing user data.
- No native confirm()/alert(); use the in-app modal. No "Delete All" button.
- No personal phone numbers, passwords, secrets or sheet URLs in the code (the repo is public).
- Change only what was asked. No unrequested redesigns or refactors.

## Before every commit and push (mandatory)
1. Write the list of changes, and which existing screens and flows each change can affect.
2. Re-read the full diff as a hostile reviewer who did not write it. Look for bugs, not confirmation.
3. Run real browser tests (Playwright, 360x640 and 390x800, touch enabled) on a fresh profile AND on a profile holding data made by the previous version. Use a fake Google Sheets endpoint that runs the Apps Script template and turns yyyy-mm-dd text into Date values unless the cell format is plain text. Never test against the real sheet.
4. If any check fails, fix it and rerun the whole list. Do not push with a failing check.

## Test checklist

### Data safety
- Add, edit, delete, undo, duplicate, restore from recycle bin: entry count and balance are exact.
- Upgrade from the previous version keeps every entry.
- JSON export then import gives identical data. Empty or broken files are rejected.
- CSV import: comma and semicolon files, 12,50 / 12,5 / 1,250 amounts, bad rows reported, confirm before replacing.
- Exported backups contain no PIN, secret or URL.

### Google Sheet sync
- Restore asks for confirmation and keeps dates and amounts exact.
- Empty sheet restore never wipes the phone.
- A second or stale device cannot silently overwrite newer cloud data. "Sync now" never forces without asking.
- Offline: pending banner shows; sync retries on reconnect and on reopen.
- If the Apps Script changed, tell the owner to redeploy it.

### Money maths
- Balance, income, expense, carry over, budget and transfers match a hand calculation.
- Calculator: precedence, decimals, divide by zero, negative result, trailing operator.
- Month, week, day, year and custom periods, including month and year boundaries and future dates with the setting both ON and OFF.

### Android back button and screens
- For every screen, modal, drawer, search, filter and calendar: Back closes only the top layer; the app exits only from home.
- Test the chains, not only single steps: list > entry > PIN > edit > Back > Back; search > Back > Back; open and close with X, then Back.

### Forms and suggestions
- Changing or clearing an input also clears anything auto-filled from it (for example auto category).
- Double taps never create two entries.
- The Save button stays reachable with the keyboard open and after it is closed by the Back gesture.

### Filters and views
- Combine filters (period + calendar date + account + category + search). A chosen date must actually show its entries.
- Empty states and every view toggle work.

### Layout and gestures
- No horizontal shift of the app, nothing cut off, every visible button is tappable (check with elementFromPoint).
- Swipes work in chart and list view and never trigger a different action.
- Light and dark themes, long category names, very large amounts, 14+ categories, 5000 entries.

### PWA and security
- Version number updated everywhere and service worker cache name bumped.
- App loads offline; old caches of this app only are deleted.
- All user text is escaped before going into HTML. No eval.
- No console errors in any test.

## Report before pushing
Show a table: check, PASS / FAIL / NOT TESTED, and the evidence (actual output or screenshot).
Never write PASS for something you did not run. Say plainly that real phone behaviour is not tested.
Then list known bugs and risks. Ask before pushing if anything is FAIL or NOT TESTED.
