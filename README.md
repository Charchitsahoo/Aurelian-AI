# Aurelian AI

A multi-user AI chat app with live streaming replies, saved history and automatic model backup.

## Features

- An animated, Edinburgh-themed landing page
- A private admin dashboard with users, sign-in history and usage
- Visitor and speed reports in the Vercel dashboard
- Two free messages without signing in; the chat carries over on sign-in
- Google sign-in, with each user's chats private to them
- Replies that stream in as they are written, formatted with Markdown
- A choice of models, with automatic backup when one is busy, silent or out of free quota
- Chat history: reopen, star or delete past conversations
- A daily message limit per user, counted safely under simultaneous requests
- Light and dark themes, and a layout that works on phones

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Prisma 7 with Neon
Postgres, Better Auth, Vercel AI SDK, Google Gemini, OpenRouter, Zustand and Zod.

## How a reply is made

1. `/api/chat` checks the session, validates the request and confirms the chat belongs to the user.
2. It counts the message against the daily limit and saves the question.
3. The chosen model is asked. If it fails or stays silent, the next one is tried.
4. The reply streams to the browser and is saved, even if the tab is closed.

## Folders

```
prisma/          database tables and migrations
src/app/         routes only
src/features/    auth, chat and models code
src/lib/         database, sign-in and shared helpers
```

## Run locally

Needs Node.js 20.9 or newer.

1. Copy `.env.example` to `.env` and fill in the values.
2. In Google Cloud Console, create a Web application OAuth client with the redirect URI
   `http://localhost:3000/api/auth/callback/google`.
3. Run:

```bash
npm install
npm run db:migrate
npm run dev
```

## Settings

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `BETTER_AUTH_SECRET` | Random secret that signs sessions |
| `BETTER_AUTH_URL` | Address the app is opened at |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini, the main provider |
| `OPENROUTER_API_KEY` | Optional backup models |
| `DAILY_MESSAGE_LIMIT` | Optional, default 30 per user per day (UTC) |

## Checks

```bash
npm run check   # types, lint and production build
```

## Deploy on Vercel

Add the settings above to the project, with `BETTER_AUTH_URL` set to your live address, and add
`<live address>/api/auth/callback/google` to the Google OAuth client. Database migrations run
during the build.
