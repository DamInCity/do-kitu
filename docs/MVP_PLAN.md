# Do Kitu MVP — Full Build Plan

> **Working name:** Do Kitu
> **Niche:** Kenya-based freelance marketplace
> **Created:** April 7, 2026

---

## Overview

Two-sided gig marketplace where:
- **Clients** post jobs (Upwork-style) and purchase services (Fiverr-style)
- **Freelancers** create service listings, apply to posted jobs, and manage work + payouts
- **Both flows** converge at a unified order + escrow system

---

## Key Decisions

| Decision | Choice | Notes |
|---|---|---|
| Platform fee | **10% total** (5% client surcharge, 5% freelancer deduction) | Standard marketplace rate |
| Currency | **KES only** for MVP | Simplifies M-Pesa flow |
| M-Pesa integration | **Safaricom Daraja API** (STK Push for deposits, B2C for payouts) | Only real option for KE |
| Auth | **Supabase Auth** (email + phone OTP) + manual ID upload | Free tier, fast to ship |
| Real-time | **Supabase Realtime** (Postgres changes) for chat | Already in the stack |
| Hosting | **Vercel** (Next.js frontend) + **Supabase** (DB/auth/storage/realtime) | Zero devops for MVP |
| Monorepo tool | **Turborepo** | Standard for Next.js monorepos |
| Frontend | **Next.js 14+ App Router** + **shadcn/ui** + **Tailwind CSS** | Mobile-first PWA |
| Database | **PostgreSQL** via Supabase + **Drizzle ORM** | Type-safe, great migrations |
| Backend | **tRPC** (shared between packages) | End-to-end type safety |
| PWA | **next-pwa** | Installable on mobile |

---

## Tech Stack

- **Monorepo:** Turborepo
- **Frontend:** Next.js 14+ (App Router), React, Tailwind CSS, shadcn/ui
- **Backend:** tRPC routers in packages/api
- **Database:** PostgreSQL (Supabase), Drizzle ORM
- **Auth:** Supabase Auth (email + phone OTP)
- **Storage:** Supabase Storage (avatars, ID docs, listing images, deliveries)
- **Real-time:** Supabase Realtime (messages, notifications)
- **Payments:** Safaricom Daraja API (M-Pesa STK Push + B2C)
- **Hosting:** Vercel (frontend) + Supabase (backend services)
- **Monitoring:** Sentry (free tier)

---

## Monorepo Structure

```
do-kitu/
├── apps/
│   └── web/                  # Next.js 14+ (App Router, mobile-first PWA)
├── packages/
│   ├── db/                   # Drizzle ORM schema + migrations
│   ├── api/                  # tRPC router (shared backend logic)
│   ├── ui/                   # Shared React components (shadcn/ui)
│   └── config/               # Shared TS configs, env validation (zod)
├── supabase/                 # Supabase migrations, seed, edge functions
├── turbo.json
├── package.json
└── .env.example
```

---

## Database Schema

### users
```
id (uuid, PK, = supabase auth.users.id)
email, phone, full_name, avatar_url
role (enum: client | freelancer | both)
is_verified (bool), id_document_url
bio, location, created_at, updated_at
```

### categories
```
id, name, slug, icon
```

### freelancer_profiles
```
id, user_id (FK), headline, skills (text[])
hourly_rate, availability (enum: available | busy | unavailable)
rating_avg, review_count, completed_jobs
```

### service_listings (Fiverr side - gigs)
```
id, freelancer_id (FK), category_id (FK)
title, description, price (int, KES cents)
delivery_days, revisions_included
images (text[]), status (draft | active | paused)
created_at, updated_at
```

### job_posts (Upwork side)
```
id, client_id (FK), category_id (FK)
title, description, budget_min, budget_max (KES cents)
deadline, status (open | in_progress | completed | cancelled)
created_at, updated_at
```

### proposals
```
id, job_id (FK), freelancer_id (FK)
cover_letter, proposed_price, estimated_days
status (pending | accepted | rejected | withdrawn)
created_at
```

### orders (unified for both flows)
```
id, order_type (enum: gig_purchase | job_contract)
service_listing_id (nullable FK), job_post_id (nullable FK)
client_id (FK), freelancer_id (FK)
agreed_price, client_fee, freelancer_fee, platform_total
status (pending_payment | escrow_funded | in_progress |
        delivered | revision_requested | completed |
        disputed | cancelled | refunded)
mpesa_checkout_id, funded_at, delivered_at, completed_at
created_at
```

### order_deliveries
```
id, order_id (FK), message, attachments (text[])
created_at
```

### reviews
```
id, order_id (FK), reviewer_id (FK), reviewee_id (FK)
rating (1-5), comment, created_at
```

### conversations
```
id, participant_1 (FK), participant_2 (FK)
order_id (nullable FK), last_message_at
```

### messages
```
id, conversation_id, sender_id (FK)
content, read_at, created_at
```

### transactions
```
id, order_id (FK), user_id (FK)
type (enum: escrow_in | escrow_release | payout | refund | platform_fee)
amount (KES cents), mpesa_ref
status (pending | completed | failed)
created_at
```

### disputes
```
id, order_id (FK), raised_by (FK)
reason, description, admin_notes
status (open | under_review | resolved)
resolution (refund_client | pay_freelancer | split | null)
created_at, resolved_at
```

### notifications
```
id, user_id (FK), type, title, body
data (jsonb), read_at, created_at
```

---

## Phases

### Phase 0: Foundation (Days 1–2)
- Monorepo scaffold (Turborepo + Next.js + packages)
- Database schema (Drizzle ORM + all tables + migrations)
- Supabase project setup (Auth, Storage, Realtime)
- Auth flow (email signup, phone OTP, ID upload)
- PWA config (manifest, service worker, mobile-first shell)
- Deploy: Vercel + Supabase

### Phase 1: Profiles + Listings (Days 3–5)
- Freelancer profile completion (headline, skills, rate, avatar)
- Service listing CRUD (title, desc, price, delivery time, images)
- Client profile completion
- Job post CRUD (title, desc, budget, deadline, category)
- Category browsing
- Mobile-first responsive UI

### Phase 2: Discovery + Search (Days 6–7)
- Search service listings (category, price range, keyword, rating)
- Search job posts (category, budget range, keyword)
- Freelancer public profile pages
- Service listing detail pages
- Job post detail pages
- PostgreSQL full-text search (tsvector)

### Phase 3: Proposals + Ordering (Days 8–10)
- Freelancer submits proposal to job
- Client reviews/accepts proposals → creates order
- Client purchases service listing → creates order
- Fee calculation (5% client surcharge, 5% freelancer deduction)
- M-Pesa STK Push for client payment
- Daraja API callback → escrow funded → order in progress

### Phase 4: Order Lifecycle + Delivery (Days 11–13)
- Order state machine (full lifecycle)
- Freelancer delivery submission (message + attachments)
- Client approval → escrow release
- Revision requests (limited)
- Auto-complete (72h cron)
- B2C payout to freelancer
- Dispute raising

### Phase 5: Messaging (Days 14–15)
- Auto-create conversations (on proposal/order)
- Real-time chat via Supabase Realtime
- Mobile-first chat UI
- Unread count badges
- Push notifications via service worker

### Phase 6: Reviews + Trust (Days 16–17)
- Post-order reviews (1–5 stars + comment)
- Public reviews on profiles
- Auto-update rating_avg (DB trigger)
- Report/flag system
- Admin review queue

### Phase 7: PWA + Notifications + Polish (Days 18–20)
- Push notification system
- Offline fallback page
- SEO meta tags + Open Graph
- Loading/error/empty states
- Landing page

### Phase 8: Admin Panel + Launch Prep (Days 21–23)
- Admin dashboard (verification, disputes, flags, analytics)
- Seed data
- ToS + Privacy Policy pages
- Sentry error monitoring
- Launch checklist

---

## Fees & Payment Flow

1. Client places order for `agreed_price`
2. Client pays via M-Pesa: `agreed_price × 1.05` (5% client fee)
3. Platform escrows the full amount
4. On order completion:
   - Freelancer receives: `agreed_price × 0.95` (5% freelancer fee)
   - Platform keeps: `agreed_price × 0.10`
5. Payout via M-Pesa B2C API

---

## Order State Machine

```
pending_payment → escrow_funded → in_progress → delivered
  → completed (client approves OR auto-complete 72h)
  → revision_requested → in_progress (loop max revisions)
  → disputed → resolved
  → cancelled → refunded
```

---

## Auth & Verification Flow

1. Sign up with email → Supabase verification link
2. Add phone → Supabase OTP verification
3. Upload ID document → Supabase Storage → admin reviews
4. Admin marks `is_verified = true`

---

## MVP Metrics

| Metric | Why |
|---|---|
| Signups (by role) | Liquidity balance |
| Listings created / Jobs posted | Supply & demand |
| Search → View → Order conversion | Funnel health |
| Proposal-to-hire ratio | Job-side liquidity |
| GMV (gross merchandise value) | Revenue proxy |
| Platform revenue (10% of GMV) | Actual revenue |
| Time to first order (per user) | Onboarding quality |
| Order completion rate | Trust health |
| Dispute rate | Safety signal |

---

## Go-to-Market (Kenya)

1. **Seed supply first**: Recruit 20–30 freelancers from Twitter KE / Facebook groups / university campuses
2. **Be the first client**: Post 5–10 real jobs, pay real money, generate reviews
3. **WhatsApp group**: Community for early freelancers, manual matchmaking
4. **Zero fees first 3 months**: Remove 10% fee to attract both sides
5. **Referral loop**: "Invite a friend, both get KES 500 credit"

---

## Legal Notes (Not Legal Advice)

- **Escrow/holding funds**: May require payment service provider license or partnership in Kenya. Consult a Kenyan fintech lawyer before launch.
- **Data protection**: Kenya Data Protection Act 2019 applies. Implement consent, data access, and deletion flows.
- **Terms of Service** and **Privacy Policy**: Use templates for MVP, get legal review before scaling.
