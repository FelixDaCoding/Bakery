# Bakery Tally

A phone app for a small bakery with several branches. After each shift, the bakery staff (tindero) scans or types their shift slip. The admin approves the remittance, and the app works out the sales, the bahaw (leftover bread), cash short or over, and payroll.

> **Status:** working front-end prototype. Data is saved in the browser only (localStorage), the "AI reading" of the slip is simulated, and logins are demo accounts. See [Roadmap](#roadmap).

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
# any of these
npx serve .
python -m http.server 8000
```

Demo accounts:

| Username | PIN  | Role |
|----------|------|------|
| admin    | 0000 | Admin, sees everything |
| erwin    | 1111 | Bakery staff, Oppra branch |
| ana      | 2222 | Bakery staff, Oppra branch |

Sample data comes from the real Oppra notebook for Nov 17–29. The worker Ana and the ₱300 per-shift rate are made up. To start over, go to **Settings → Reset demo data**.

## How the numbers work

- **1 tray = 25 pcs**, and **1 pc = ₱5**. Both can be changed in Settings.
- Slips write numbers as `trays-pcs`. For example, `6-0` is 150 pcs and `2-22` is 72 pcs.
- **Salansan** = bread made. **Bahaw** = bread left over (loss).
- `sold = salansan − bahaw`
- `sales = sold × price`
- `should have = sales − expenses`
- `short/over = cash counted − should have`
- If a shortage is an exact multiple of a tray (₱125 = 25 pcs), the app flags a likely misread tray number and offers a one-tap fix.

## Features

**Bakery staff**
- Submit: scan the slip with the camera (AI fills in the form) or type it in
- The branch and name come from the account
- Live calculation and a cash check before sending
- My slips: see whether each slip is waiting, approved or sent back. Fix and resend the ones sent back.

**Admin**
- Approvals: approve, or send back with a reason. Only approved slips count.
- Sales log: filter by branch or staff, edit or delete, copy to Excel (tab-separated)
- Payroll per cutoff (1–15, 16–end): shifts × rate − cash advances − shortages (optional)
- Dashboard: sales, pieces sold, bahaw loss, worst day, AM vs PM
- Settings: staff accounts (PIN, branch, rate), branches, price, tray size

## Project layout

```
index.html              screens (login, submit, my slips, approvals, log, payroll, dashboard, settings)
css/styles.css          green theme, light/dark
js/app.js               all logic: state, calculations, rendering
assets/sample-slip.jpg  sample slip for the scan demo
docs/data-model.md      tables for the real database
docs/roadmap.md         what's next and who does what
```

Main pieces in `js/app.js`:

| Function | What it does |
|----------|--------------|
| `seed()` | demo data (users, entries, advances) |
| `calc(entry)` | made, bahaw, sold, sales, expected cash, short/over |
| `enter()` / `buildNav()` | login routing and the tabs for each role |
| `showForm()` / `live()` | slip form and live cash check |
| `aiRead()` | **simulated** slip reading. Replace with a real API call. |
| `renderInbox()` | admin approvals |
| `renderPay()` | payroll per cutoff |
| `renderDash()` | dashboard |

## Roadmap

See [docs/roadmap.md](docs/roadmap.md). In short:

1. A real backend for logins and shared data, so every phone sees the same slips
2. Real slip reading with a vision AI (e.g. Gemini) and storage for slip photos
3. Redesign the paper slip with a box for each digit, so the AI reads it better
4. Excel export, and installing it as an app on the phone (PWA)
