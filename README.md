# Aurelian AI

An AI chat app built with Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, Prisma, Neon and Better Auth. Replies come from Gemini, with OpenRouter free models as an optional backup.

## Run locally

Needs Node.js 20.9 or newer.

1. Copy `.env.example` to `.env` and fill in the values.
2. In Google Cloud Console, create a Web application OAuth client with the redirect URI
   `http://localhost:3000/api/auth/callback/google`.
3. Add `GOOGLE_GENERATIVE_AI_API_KEY` from Google AI Studio. `OPENROUTER_API_KEY` is optional.
4. Run:

```bash
npm install
npm run db:migrate
npm run dev
```

## Checks

```bash
npm run check   # types, lint and production build
```

## Deploy on Vercel

Add the same variables in the project settings, with `BETTER_AUTH_URL` set to your live address.
Add `<live address>/api/auth/callback/google` to the Google OAuth client.

## Progress

- [x] Phase 1: project setup
- [x] Phase 2: database
- [x] Phase 3: Google sign-in
- [x] Phase 4: app shell
- [x] Phase 5: model picker
- [x] Phase 6: chat engine
- [ ] Phase 7: chat screens
- [ ] Phase 8: limits, errors, deploy
