# M2U Personality Buddy — The Art of Becoming

M2U stands for “mine to yours”. A personal growth portal for ambitious young adults (18+): five growth worlds, the SORA AI companion, a private journal, goals, confidence check-ins, an Interview Lab, communication practice, cultural scenarios, memberships and an admin panel.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase, the Anthropic SDK, PostHog and Sentry. M2U Personality Buddy is operated by AdySphere Co.

> **Status:** working product foundation. Legal pages are drafts that need professional review. Membership prices are hypotheses. Payments, AI, analytics and error monitoring are off until you add credentials.

## Quick start (demo mode)

```bash
npm install
npm run dev          # http://localhost:3000
```

With no environment variables, the app runs in **demo mode**: data is kept in `.data/demo-db.json` and sign-in uses a local cookie session. A banner says so on every page. Demo mode is for development only; the server refuses to start in production without Supabase unless `ALLOW_DEMO_IN_PRODUCTION=true`.

To try the admin panel locally, start with `ADMIN_EMAILS=you@example.com npm run dev` and sign up with that email. To try upgrades, add `PAYMENTS_PROVIDER=sandbox`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm test` | Unit tests (Vitest): entitlements, content integrity, scenario graphs, safety, data scoping |
| `npm run test:e2e` | Chrome smoke test against a running server (see below) |

End-to-end test: start a fresh production server in demo mode, then run the script.

```bash
rm -rf .data && npm run build
ALLOW_DEMO_IN_PRODUCTION=true PAYMENTS_PROVIDER=sandbox ALLOW_SANDBOX_PAYMENTS_IN_PRODUCTION=true \
  ADMIN_EMAILS=e2e-admin@example.com npm start -- -p 3200 &
BASE_URL=http://localhost:3200 CHROME_PATH=/path/to/chrome npm run test:e2e
```

It covers the public site, cookie consent, contact form, 18+ refusal, sign-up, onboarding, journal, goals, check-in, an activity, a scenario, interview feedback, sandbox upgrade, data export, admin access, cross-user isolation and account deletion.

## Environment variables

See [`.env.example`](.env.example). Summary:

| Variable | Needed for | Browser-visible |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Links, sitemap, OG, auth redirects | yes |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Real accounts and database | yes (safe; RLS protects data) |
| `SUPABASE_SERVICE_ROLE_KEY` | Payment webhooks, account deletion, admin bootstrap | **no, server only** |
| `ADMIN_EMAILS` | First admins | no |
| `AI_PROVIDER=anthropic`, `ANTHROPIC_API_KEY`, `AI_MODEL` | SORA and AI interview feedback | **no, server only** |
| `PAYMENTS_PROVIDER`, `PAYMENTS_WEBHOOK_SECRET` | Sandbox checkout (real gateway not built) | no |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Analytics after opt-in | yes |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | Error monitoring | DSN only |

## Database setup (Supabase)

1. Create a Supabase project (an EU or Middle East region is a sensible default; confirm with your privacy adviser).
2. Run `supabase/migrations/20261212000000_initial_schema.sql`, then `supabase/migrations/20261212100000_discover_yourself.sql`, either with the Supabase CLI (`supabase link` then `supabase db push`) or by pasting it into the SQL editor. It creates every table, indexes, constraints, triggers, the three plans, and Row Level Security policies.
3. Authentication → URL configuration: set the Site URL and add `https://<your-domain>/auth/callback` as a redirect URL. Turn on email confirmation.
4. Set the Supabase variables in `.env.local` (or Vercel), plus `ADMIN_EMAILS` for yourself.
5. Sign up, then open **Admin → Settings → Install default content** to load the five worlds, 25 activities and categories. Leave "include samples" off in production.

### What the database enforces

- Personal tables (journal, goals, steps, check-ins, activity responses, interview, practice, scenarios, SORA) are readable and writable only by their owner (`user_id = auth.uid()`). Goal steps and SORA messages must belong to a parent owned by the same user.
- Memberships and subscription events are read-only for users. Only admins or the service role (webhooks) change them.
- Usage counters can only be incremented through `increment_usage()`.
- Admins see aggregate counts through `admin_platform_stats()` and can list profiles and memberships. **No policy lets an admin read journal, SORA, interview or practice content.**
- Editors manage worlds, activities, Perspectives and the contact inbox; only admins manage users, plans, subscriptions, settings and the audit log. The audit log is append-only.
- A new auth user automatically gets a profile, preferences and an Explorer membership. Deleting the auth user cascades to all of their data.
- Users can only update their own profile fields; email and the 18+ confirmation are set by the server.

## Discover yourself (personality)

Rules and rationale live in [docs/PERSONALITY_SPEC.md](docs/PERSONALITY_SPEC.md). In short:

- Questionnaire: the public-domain IPIP 50-item Big Five factor markers (ipip.ori.org), items verbatim. Content in `src/content/personality.ts`, scoring, insights, comparisons and the language lint in `src/lib/personality/`.
- Results are dated snapshots shown as ranges on a spectrum, never types or raw numbers. Users can rewrite any trait description or insight, hide insights, rate how the snapshot felt, add an exercise to their goals, and delete a snapshot.
- SORA sees a snapshot only when the user turns on "Let SORA use my Discover yourself snapshot" in Settings (off by default), and then only tendencies, never answers. SORA and AI interview feedback are checked by `lintCopy`; a failing SORA reply is regenerated once, then replaced with a safe fallback.
- Database: run `supabase/migrations/20261212100000_discover_yourself.sql` after the initial schema. Until it runs, Discover pages and saving preferences fail on Supabase.
- Tests: `tests/unit/personality.test.ts` covers the scoring key and acceptance tests T1 to T8.

## Deployment (Vercel)

1. Put the code in a Git repository and import it in Vercel (framework preset: Next.js).
2. Add the environment variables for Production (and Preview if wanted). Keep the service role and AI keys server-only.
3. Set `NEXT_PUBLIC_SITE_URL` to the production domain and add that domain's `/auth/callback` in Supabase.
4. Deploy, sign up with an `ADMIN_EMAILS` address, install default content, and check `/api/health` (reports which integrations are on without revealing secrets).

## Architecture notes

- `src/lib/db`: a small table-oriented `Db` interface with a Supabase implementation (RLS as the signed-in user, or service role for trusted jobs) and a demo JSON implementation. Repositories scope every private query by `user_id` as well, as defence in depth.
- `src/lib/auth/viewer.ts`: `getViewer()`, `requireViewer()`, `requireAdmin()`. Every page and server action checks access itself; `src/proxy.ts` only refreshes the Supabase session.
- `src/lib/ai`: provider interface with an Anthropic implementation. Keys stay on the server. SORA has a safety check that answers risk language with emergency guidance (UAE 999/998) instead of calling the model, and its prompt sets clear boundaries (not a therapist, doctor, lawyer or admissions authority).
- `src/lib/payments`: see [docs/PAYMENTS.md](docs/PAYMENTS.md).
- `src/content`: default worlds, activities, scenarios, interview tracks, practice exercises, plans and legal drafts. Admin edits in the database take precedence.
- Communication practice recordings never leave the browser; only timings and self-assessment are saved.

## Security and privacy

- Security headers in `next.config.ts`: CSP, frame-ancestors none, nosniff, strict referrer, Permissions-Policy (microphone only on this site, nothing else), HSTS in production; private pages are `no-store` and `noindex`.
- The CSP allows `'unsafe-inline'` scripts because Next.js inlines bootstrap scripts. For a stricter policy, move to nonce-based CSP in `src/proxy.ts`.
- Rate limits on sign-in, sign-up, contact, SORA and feedback are in-memory per server instance. On Vercel, swap `src/lib/rate-limit.ts` for a shared store (for example Upstash Redis) before launch.
- Sentry is configured to send no request bodies, cookies, query strings, user info or AI inputs/outputs, and has no session replay.
- PostHog only loads after the visitor chooses "Allow analytics"; the choice can be changed from the footer.
- Data export (`/api/account/export`) and account deletion are in Settings. SORA history is off by default and can be deleted at any time.

## Outstanding integrations

| Integration | State | What's needed |
| --- | --- | --- |
| Supabase | Code and schema ready; not connected | Project, keys, run migration |
| Anthropic (SORA, AI feedback) | Code ready; off | `ANTHROPIC_API_KEY`, `AI_PROVIDER=anthropic`, review of SORA prompt and safety copy |
| Payment gateway | Interface + sandbox only | Gateway choice, merchant account, adapter (docs/PAYMENTS.md) |
| PostHog | Consent-gated loader ready | Project key |
| Sentry | Initialised when DSN set | DSN; optionally `withSentryConfig` for source maps |
| Transactional email | Supabase Auth emails only | Custom SMTP / branded templates in Supabase |
| Shared rate limiting | In-memory | Redis or similar |

## Known limitations

- Legal pages, prices and the SORA safety wording are drafts and need professional review before launch.
- No real payments, invoices, VAT handling or refunds.
- The SORA safety check is a keyword filter, a safety net and not a clinical tool.
- Interview checklist feedback looks at structure, length and specificity only. There is no accent or pronunciation scoring, by design.
- Perspectives has no real content yet; development samples are labelled and hidden in production.
- Demo mode stores data in a single JSON file and is not for real users.
- Arabic / right-to-left support and other languages are not built yet.

## Launch checklist

- [ ] Supabase project created, migration run, email confirmation on, redirect URLs set
- [ ] Default content installed; samples off; worlds and activities reviewed by the team
- [ ] `ADMIN_EMAILS` set; admins and editors assigned; audit log checked
- [ ] Legal drafts (Privacy, Terms, Cookies, AI Disclaimer, Community Guidelines) reviewed by a qualified adviser; company details completed in Admin → Settings (no invented registration details)
- [ ] Membership prices and plan features approved; payments either disabled or a real gateway integrated and tested
- [ ] SORA prompt, boundaries and crisis wording reviewed; AI provider data-processing terms checked
- [ ] Shared rate limiting in place
- [ ] Sentry and PostHog connected; consent banner verified
- [ ] `NEXT_PUBLIC_SITE_URL` set; sitemap and OG image checked; custom domain with HTTPS
- [ ] Accessibility pass with a screen reader and keyboard on key journeys
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the e2e smoke test pass
- [ ] Backups and point-in-time recovery enabled in Supabase
