# VastraOS — Industrial Textile Intelligence

Textile-factory management application built with React, Node.js, Express and Supabase.

## Local setup
- Requires Node.js 20.12+ and npm.
- Run `npm install`.
- Copy `.env.example` to `.env` and fill in the values locally.
- Run `npm run dev`.

## Production build
Run `npm run build`. The frontend output is generated in `dist/`.

## Vercel environment variables
Configure `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `OWNER_EMAIL`, and `OWNER_PASSWORD` in Vercel Project Settings. Never commit `.env` or secrets.

Run the SQL in `supabase.sql` in the Supabase SQL editor before first use. Shared app state is stored in the Supabase `app_state` table.
