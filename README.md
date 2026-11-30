# Loan Monitor
Loan Monitor is a React and Supabase application for tracking loans, payment schedules, and balances. It includes separate admin and client experiences.
## Features
- Admin dashboard for loan and client overview
- Create and manage loans and payment schedules
- Record and review loan payments
- Track overdue schedules and remaining balances
- Client portal for viewing loans and profile details
- Email/password, phone sign-in, and password recovery
## Tech Stack
- React 19 and TypeScript
- Vite
- React Router
- Tailwind CSS
- Supabase Auth and database
- Vitest
## Prerequisites
- Node.js 20 or newer
- npm
- A Supabase project
## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env` using values from your Supabase project.
4. Start the development server:
   ```bash
   npm run dev
   ```
## Scripts
```bash
npm run dev      # Start the development server
npm run build    # Type-check and build for production
npm run preview  # Preview the production build
npm test         # Run tests
npm run deploy   # Build and deploy with Cloudflare Wrangler
```
## Deployment
The included `wrangler.jsonc` deploys the built Vite application as a Cloudflare Worker asset directory. The `vercel.json` configuration provides SPA routing for Vercel deployments.
