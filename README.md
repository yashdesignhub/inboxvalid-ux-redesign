# InboxValid — Deep UX Audit & Bulk Verification Redesign

Product design evaluation, competitor benchmark, and functional Next.js frontend prototype for **[InboxValid](https://inboxvalid.com/)** (Tvaram Private Limited).

## Objective

> *Help users understand the health of their email list and confidently decide what to do next.*

This project audits InboxValid's publicly documented email verification workflow, benchmarks **Bouncer** and **ZeroBounce**, and implements a focused redesign of the post-completion bulk verification experience.

## Routes

- `/` — Entry hub linking to both deliverables
- `/inboxvalid-redesign` — Functional 4-screen prototype:
  1. **Verification Overview** — List health verdict, clickable outcome distribution bar, 4 decision buckets (`Safe to Send`, `Needs Review / Deep Check`, `Exclude`, `Inconclusive`), recommended next actions, and transparent credit settlement ledger.
  2. **Verification Results** — Decision preset tabs, 8-status filter chips, provider & trust score filters, search, sortable table, pagination, smart `visible page` vs `all matching records` selection, and contextual bulk actions.
  3. **Email Details Drawer** — Plain-language status meaning and action checklist, neutral `50*` trust-score explanation (for `unknown`/`blocked`), verified InboxValid API technical signals, raw JSON toggle, clearly badged illustrative CSV passthrough metadata, and keyboard navigation (`Esc`, `←`, `→`).
  4. **Action & Export Modal** — Scoped export presets, custom status selection, send-safety warnings, and real `.csv` downloads matching InboxValid's `GET /v1/jobs/{id}/export` schema, plus simulated **Deep Check** (`+3 cr` only when resolved) and **Re-verify Unknowns** (`0 cr` uncharged retry) flows.
- `/inboxvalid-case-study` — 10-section UX audit & case study with embedded `inboxvalid.com` reference screenshots, problem statement, competitor matrix, before/after flow comparison, annotated design decisions, and proposed validation metrics.

## Tech Stack

- Next.js 16 (App Router)
- React 19 & TypeScript
- Tailwind CSS v4
- Lucide Icons (`lucide-react`)

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/inboxvalid-redesign` and `http://localhost:3000/inboxvalid-case-study`.

> **Note:** This prototype uses deterministic simulated datasets (`240` B2B outbound records and `120` webinar signup records) modeled on InboxValid's public API and CSV export documentation. No real backend or API keys are required.
