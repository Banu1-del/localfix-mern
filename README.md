# LocalFix (MERN)
Households need a simple way to book local repair providers and track each job.

## Features
Register/log in as customer or provider, request a booking, accept/reject/complete it, rate a completed job.

## Architecture
React (Vite) client -> Express REST API (JWT auth) -> MongoDB (Mongoose).
`client/` holds the UI; `server/src/` holds the API, models and seed script.

## Run (Node 20.19+ and MongoDB)
1. `cd server && npm install && cp .env.example .env` (set JWT_SECRET)
2. `npm run seed && npm run dev`
3. New terminal: `cd client && npm install && npm run dev`, then open http://localhost:5173

Demo users (password123): john@example.com, marcus@example.com, elena@example.com

## Screenshots
![Rating](screenshots/rating.png)

## Testing
Manually tested: booking, accept, mark completed and rating (passed).

## Known limitations
Login is lost on refresh; no pagination, admin panel, notifications or automated tests.

## Code0 usage
### Activity 1: Security review and rating fix
- Asked: review server/src/app.js, then fix the non-atomic rating update.
- How it helped: found that two rating requests at once could overwrite each other.
- What I verified: booking, completion and rating work after the fix.
- Outcome: fix applied. Simultaneous requests were not load-tested.
