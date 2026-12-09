# Locale Landing

A small landing page for Locale. Visitors say what they need, it saves them as leads, and your CRM pulls them with a secret key.

This is its own project. It does not touch the main site (`locale-templates`) or the CRM (`locale-hq`).

## How it works
1. A visitor fills out the form: name, business, email, phone, what they're looking for, budget, what problems their business is facing, and whether they've worked with a consultant or agency before (and what didn't work).
2. `POST /api/leads` saves it to this project's own Supabase table and gives it a score from 0 to 100 (budget counts most, then how many services, then how much they told us).
3. Your CRM calls `GET /api/leads` with the secret key to pull leads, newest first or best fits first.

## Using it with Instagram
The page is built phone-first for ad and bio-link traffic. Each lead records where it came from (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `referrer`).

Tag each ad's link so you can tell which one brought the lead, for example:

```
https://<landing-page-url>/?utm_source=instagram&utm_medium=paid&utm_campaign=dec-launch&utm_content=video-1
```

Bio link: `?utm_source=instagram&utm_medium=bio`. Untagged visits from Instagram's in-app browser still get marked `instagram`.

In the CRM, `GET /api/leads?source=instagram` pulls only Instagram leads.

If your table was made before tracking was added, run `supabase/002_tracking.sql` once.

## Setup
1. Make a new Supabase project just for this. In the SQL editor, run `supabase/schema.sql`.
2. Make the secret key:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Save it somewhere safe (a password manager). Don't paste it in chat, code, or commits.
3. Copy `.env.example` to `.env.local` and fill in:
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from Supabase > Project Settings > API
   - `LEADS_API_KEY` = the secret key from step 2
4. `npm install && npm run dev`, then open http://localhost:3000
5. To go live: import this repo in Vercel and add the same three variables under Project Settings > Environment Variables.

## Connecting the CRM
There are two ways, and you can use both. Either way the CRM and this page share one secret key, `LEADS_API_KEY`.

### Push: new leads go to the CRM instantly
Set `CRM_WEBHOOK_URL` in Vercel to an address in your CRM that accepts leads. Every new lead is sent there right away:

```
POST <CRM_WEBHOOK_URL>
Authorization: Bearer <LEADS_API_KEY>
Content-Type: application/json

{ "event": "lead.created", "lead": { ...same fields as below } }
```

The CRM should reject anything without the right key. If the CRM is down, the lead is still saved here and can be pulled later.

### Pull: the CRM asks for leads
Put the same secret key in the CRM's settings, then call:

```
GET https://<landing-page-url>/api/leads
Authorization: Bearer <LEADS_API_KEY>
```

Options:
- `?sort=score` best fits first
- `?since=2026-12-01` only leads after a date
- `?source=instagram` only leads from one source
- `?limit=50` default 100, max 500

Each lead comes back with `name, business_name, email, phone, looking_for, looking_for_labels, budget, budget_label, message (their business problems), past_experience (past agencies and what didn't work), score, utm_source, utm_medium, utm_campaign, utm_content, referrer, created_at`.

Quick test from a terminal:
```
curl -H "Authorization: Bearer $LEADS_API_KEY" "https://<landing-page-url>/api/leads?sort=score"
```

Without the right key the endpoint returns 401 and shows nothing. To cut off access, make a new key and update it in both places.

## Files
- `app/page.tsx` the page
- `app/LeadForm.tsx` the form (also reads ad tracking from the link)
- `app/StickyCta.tsx` the floating button on phones
- `app/opengraph-image.tsx` the preview card for shared links
- `app/api/leads/route.ts` saves leads (public POST) and hands them to the CRM (private GET)
- `lib/crm.ts` pushes each new lead to the CRM if `CRM_WEBHOOK_URL` is set
- `components/Logo.tsx` the Locale pin and wordmark
- `lib/leads.ts` form options and the scoring
- `supabase/schema.sql` the table
- `supabase/002_tracking.sql` adds tracking columns to an older table
- `supabase/003_past_experience.sql` adds the past agency question to an older table
