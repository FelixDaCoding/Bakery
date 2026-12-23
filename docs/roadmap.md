# Roadmap

## Phase 1: shared data and real logins
- [ ] Pick a backend. Supabase (Postgres, auth, storage and row-level security, with a free tier) fits a static front end like this one. A Django or Spring Boot API also works.
- [ ] Create the tables in [data-model.md](data-model.md), with row-level security for staff vs admin
- [ ] Replace `load()` / `save()` in `js/app.js` with API calls
- [ ] Real login: username + PIN, hashed on the server
- [ ] Remove the demo account list from the login screen

## Phase 2: real slip reading
- [ ] Upload the slip photo to storage
- [ ] Send it to a vision model (e.g. the Gemini API). Ask for JSON: `{date, shift, salansan:[trays,pcs], bahaw:[trays,pcs], expenses, cash:{...}, coins}`
- [ ] Keep the API key on the server (an edge function), never in the browser
- [ ] Mark the fields the model was unsure about (the yellow boxes)
- [ ] Save `ai_raw`, so we can see how often people correct the AI

## Phase 3: better paper slip
- [ ] Redesign the slip with a box for each digit, which makes it easier to read by hand and by AI
- [ ] Print pads for each branch

## Phase 4: nice to have
- [ ] Export to Excel (.xlsx) for each month or cutoff
- [ ] PWA: install it on the phone's home screen, and let staff fill in slips offline and send them later
- [ ] Notify the admin when a slip comes in
- [ ] Payslip view for each worker
- [ ] Track several bread types or prices
