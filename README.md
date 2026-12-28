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
TODO: add after running.

## Testing
TODO: record only the checks you actually ran (register, book, accept, complete, rate, invalid input).

## Known limitations
Login is lost on refresh; no pagination, admin panel, notifications or automated tests.

## Code0 usage
TODO: 3-5 real activities. For each: what you asked, how it helped, what you verified, outcome.
