# Wedding Planning SaaS – Full Product and Technical Plan

## Overview

A **simple multi-tenant wedding planning web app** for couples. One dashboard replaces spreadsheets, group chats, and scattered notes.

The product lifecycle ends after the wedding. Everything is designed around that constraint: fast setup, instant value, zero learning curve.

Core philosophy:

- Simple and beautiful
- Instant value on first login
- Minimal technical complexity
- The RSVP page is the growth engine

---

# Product Strategy

## Product Goal

A **Wedding Planning Workspace** where couples organize everything in one place: guests, suppliers, budget, and timeline.

Used during the planning period (typically 6–12 months), then optionally archived.

---

# Core Problems Solved

## Supplier Coordination

Couples talk to 5–10 vendors (venue, caterer, photographer, florist, makeup artist). Info gets scattered across WhatsApp, email, and notes.

The platform stores all supplier info, contracts, and payment status in one place.

## Guest Management

Tracking RSVPs, plus ones, meal preferences, and seating across 50–300 guests is chaotic without a system.

A structured guest database with a public RSVP link solves this.

## Budget Tracking

Wedding budgets are easy to exceed. A simple dashboard showing total budget, spent, and remaining keeps couples honest.

---

# Core Features

## Dashboard

The first thing couples see after login. Shows planning progress at a glance.

Widgets:

- wedding countdown
- guest RSVP summary (confirmed / pending / declined)
- budget overview (spent vs remaining)
- supplier status
- upcoming tasks

Design: warm, elegant cards with soft shadows. Not a project management tool — a wedding planner.

---

## Guest Manager

Fields:

- name
- bride or groom side
- RSVP status (pending / confirmed / declined)
- plus one (yes/no + name)
- meal preference
- table number
- phone
- notes

Features:

- CSV import for bulk adding
- RSVP tracking with filters
- export guest list (CSV)

---

## Supplier Manager

Fields:

- supplier name
- category (venue, catering, photography, attire, flowers, etc.)
- contact person
- phone
- total price
- downpayment paid
- remaining balance
- status (contacted / booked / confirmed / paid)
- contract file upload
- notes

---

## Budget Tracker

Categories: venue, catering, photography, attire, flowers, transportation, decorations, etc.

Each item tracks:

- category
- planned amount
- actual amount
- notes

Dashboard shows:

- total planned budget
- total spent
- remaining amount
- visual breakdown (simple bar or pie chart)

---

## Timeline / Task Manager

Auto-generated tasks based on wedding date when a workspace is created.

Example auto-generated timeline:

- 12 months before: Book venue
- 9 months before: Book photographer
- 6 months before: Dress fitting
- 3 months before: Send invitations
- 1 month before: Finalize seating
- 1 week before: Final supplier confirmations

Couples can also add custom tasks. Each task has:

- title
- due date
- status (todo / in progress / done)
- assigned to (partner name)

---

## Public RSVP Page

Each wedding gets a public RSVP page at:

```
app.com/rsvp/anna-and-mark
```

Guests can:

- confirm attendance
- add plus one name
- choose meal preference

RSVP responses auto-update the guest list in real time.

**Growth feature**: The RSVP page includes a subtle "Powered by [AppName]" footer. Every wedding sends this link to 50–200 guests — free marketing to people who may also be planning weddings.

---

## Wedding Website (Premium)

A beautiful one-page wedding website that includes:

- couple's names and photo
- event details (venue, time, dress code, directions)
- embedded RSVP form
- optional photo gallery
- custom color theme (choose from preset romantic palettes)

This is a natural extension of the RSVP page. Couples currently pay $30–100+ for this on Zola, The Knot, and WithJoy.

URL example:

```
app.com/w/anna-and-mark
```

---

# Pricing Model

One-time payment. No subscriptions — couples won't pay monthly for something they use for 6–12 months.

## Free Plan

- 1 wedding workspace
- up to 30 guests
- basic dashboard, budget, and supplier tracking
- basic RSVP page

Enough to hook couples and prove value.

## Premium Plan — $59 one-time

- unlimited guests
- custom RSVP page with couple's branding
- wedding website (one-page site)
- file uploads (contracts, photos)
- CSV import/export
- data export after wedding

## Optional Add-on — Memory Export ($14.99)

After the wedding, generate a beautiful PDF "wedding book" with:

- guest list and RSVP stats
- supplier summary
- budget breakdown
- planning timeline

Low effort to build, pure margin. Offered via email 1 week after the wedding date.

Payment processor: **Stripe** (one-time checkout session).

---

# Authentication

Use **Supabase Auth** entirely. No custom auth code.

Supported methods:

- email + password signup/login
- Google OAuth (one-click signup)

Supabase handles:

- password hashing
- session management
- JWT tokens
- email verification
- password reset

The frontend uses `@supabase/supabase-js` to call auth methods directly. No backend auth routes needed.

After signup, the app creates a wedding workspace automatically and redirects to the dashboard.

Flow:

```
Landing page → Sign up (email or Google) → Create wedding (name + date) → Dashboard
```

This keeps auth as a 1-day implementation instead of a 1-week rabbit hole.

---

# System Architecture

## High Level Architecture

```
Frontend (React + Vite)
        ↓
Supabase (Auth + Database + Storage)
```

By going all-in on Supabase, the stack shrinks from 4–5 services to 2:

- **Vercel** hosts the frontend
- **Supabase** handles auth, database (PostgreSQL), file storage, and edge functions for server-side logic

No separate Node/Express backend. No separate file storage service. No separate database provider.

---

# Technology Stack

Frontend:

- React
- Vite
- TailwindCSS
- shadcn/ui (beautiful, accessible component library)
- React Query (server state management)
- React Hook Form (form handling)

Backend:

- Supabase (Auth + PostgreSQL + Storage + Edge Functions)
- Supabase RLS (Row Level Security) for data isolation

Payments:

- Stripe (one-time checkout)

Email:

- Resend (transactional emails via Supabase Edge Functions):
  - Guest RSVP invitations (batch email with personalized RSVP link)
  - Partner/coordinator invitations (invite collaborators to the wedding workspace)
  - Task reminders (upcoming due dates)
  - Post-wedding memory export offer (1 week after wedding date)
  - Contact support form

Deployment:

- Vercel (frontend)
- Supabase (everything else)

---

# UI Design Direction

The UI should feel like an **elegant wedding planner**, not a SaaS dashboard.

Principles:

- **Color palette**: warm and romantic — soft golds, blush pinks, ivory whites, sage greens. Not corporate blues.
- **Typography**: serif or elegant sans-serif for headings (e.g., Playfair Display), clean sans-serif for body (e.g., Inter)
- **Components**: soft cards with subtle shadows, rounded corners, gentle hover effects
- **Layout**: spacious, not dense. Prioritize readability over information density.
- **Mobile-first**: most couples plan on their phones

Use **shadcn/ui** as the component foundation, customized with the wedding-appropriate theme.

---

# Multi-Tenant Architecture

Each couple owns a **Wedding Workspace**. All data is scoped by `wedding_id`.

Data isolation is enforced by **Supabase Row Level Security (RLS)**:

```sql
CREATE POLICY "Users can only access their wedding data"
ON guests
FOR ALL
USING (wedding_id IN (
  SELECT wedding_id FROM wedding_members
  WHERE user_id = auth.uid()
));
```

This replaces custom middleware — the database itself enforces access control.

---

# Database Schema

## Users

Managed by Supabase Auth. The `auth.users` table is automatic.

A `profiles` table stores extra info:

```
profiles
  id (references auth.users.id)
  full_name
  avatar_url
  created_at
```

## Weddings

```
weddings
  id
  name
  wedding_date
  location
  budget
  slug (for RSVP/website URL)
  theme (color preset for wedding website)
  owner_id
  is_premium (boolean)
  created_at
```

## Wedding Members

```
wedding_members
  id
  wedding_id
  user_id
  role (ADMIN / PARTNER / COORDINATOR)
```

## Guests

```
guests
  id
  wedding_id
  name
  side (bride / groom)
  rsvp_status (pending / confirmed / declined)
  plus_one (boolean)
  plus_one_name
  meal_preference
  table_number
  phone
  notes
  created_at
```

## Suppliers

```
suppliers
  id
  wedding_id
  name
  category
  contact_person
  phone
  price
  downpayment
  balance
  status (contacted / booked / confirmed / paid)
  notes
  created_at
```

## Budget Items

```
budget_items
  id
  wedding_id
  category
  planned_amount
  actual_amount
  notes
```

## Tasks

```
tasks
  id
  wedding_id
  title
  due_date
  status (todo / in_progress / done)
  assigned_to
  is_auto_generated (boolean)
  created_at
```

## Files

```
files
  id
  wedding_id
  name
  storage_path
  type
  linked_entity_type (supplier / general)
  linked_entity_id
  created_at
```

## Audit Logs

```
audit_logs
  id
  wedding_id
  user_id
  action
  entity_type
  entity_id
  metadata (jsonb)
  created_at
```

---

# Audit Logging System

Audit logs record important actions for debugging and security monitoring.

## Actions to Log

- user login
- wedding created / updated
- guest created / updated / deleted
- RSVP submitted (from public page)
- supplier added / updated / deleted
- budget item created / updated
- task created / updated
- file uploaded / deleted

## Implementation

A simple `auditLog()` utility function called from edge functions after each action:

```typescript
await supabase.from('audit_logs').insert({
  wedding_id: weddingId,
  user_id: userId,
  action: 'GUEST_CREATED',
  entity_type: 'guest',
  entity_id: guest.id,
  metadata: { guest_name: guest.name }
})
```

No separate admin UI for v1. Logs can be queried directly from Supabase dashboard or via a simple Activity Log page under Settings if needed later.

---

# API Layer

With Supabase, most CRUD operations happen directly from the frontend using the Supabase client:

```typescript
// Example: fetch guests
const { data } = await supabase
  .from('guests')
  .select('*')
  .eq('wedding_id', weddingId)
```

RLS policies handle authorization automatically.

For operations that need server-side logic (payment processing, email sending, PDF generation), use **Supabase Edge Functions**:

```
POST /functions/v1/create-checkout — Stripe checkout session
POST /functions/v1/submit-rsvp — public RSVP submission
POST /functions/v1/export-data — generate CSV/PDF export
POST /functions/v1/contact-support — send support email via Resend
POST /functions/v1/send-rsvp-invites — batch email RSVP links to guests via Resend
POST /functions/v1/send-partner-invite — invite partner/coordinator via email
POST /functions/v1/send-task-reminders — email upcoming task reminders
```

---

# Frontend Architecture

```
src
  pages
    Landing.tsx
    Login.tsx
    Signup.tsx
    Dashboard.tsx
    Guests.tsx
    Suppliers.tsx
    Budget.tsx
    Timeline.tsx
    Settings.tsx
    RSVPPublic.tsx
    WeddingWebsite.tsx
  components
    ui (shadcn components)
    layout
      Sidebar.tsx
      Header.tsx
    dashboard
      CountdownCard.tsx
      RSVPSummaryCard.tsx
      BudgetOverviewCard.tsx
    guests
      GuestTable.tsx
      GuestForm.tsx
      CSVImport.tsx
    suppliers
      SupplierTable.tsx
      SupplierForm.tsx
    budget
      BudgetTable.tsx
      BudgetChart.tsx
    tasks
      TaskList.tsx
      TaskForm.tsx
  hooks
    useWedding.ts
    useGuests.ts
    useSuppliers.ts
    useBudget.ts
    useTasks.ts
  lib
    supabase.ts
    stripe.ts
  types
    index.ts
```

---

# File Upload System

Use **Supabase Storage** directly.

Flow:

1. Frontend uploads file using `supabase.storage.from('files').upload(path, file)`
2. Store file metadata in the `files` table
3. Retrieve signed URL when needed: `supabase.storage.from('files').createSignedUrl(path, 3600)`

Files are organized by wedding:

```
files/{wedding_id}/contracts/venue-contract.pdf
files/{wedding_id}/photos/engagement-photo.jpg
```

---

# Security

- **Row Level Security (RLS)** on all tables — users can only access their wedding's data
- **Rate limiting** on public RSVP endpoint (Supabase edge function)
- **Input validation** on all forms (React Hook Form + Zod)
- **HTTPS** enforced (Vercel + Supabase defaults)
- **No sensitive data in client** — Stripe payments handled server-side via edge functions

---

# Support System

A simple contact form on the Settings page. No ticket database for v1.

Form fields:

- subject
- message
- optional screenshot upload

On submit, the edge function sends an email to the developer via **Resend**. That's it.

If support volume grows, add a ticket system later.

---

# Email System

All emails sent via **Resend** through Supabase Edge Functions. No emails sent from the frontend.

## Guest RSVP Invitations

Couples can send personalized RSVP invitation emails to guests directly from the Guests page.

- **Edge function:** `send-rsvp-invites`
- **Flow:** Select guests → click "Send Invitations" → edge function sends batch emails
- **Email content:** Wedding name, date, location, personalized RSVP link (`/rsvp/:slug?guest=:guest_id`)
- **Tracking:** `guests` table gets `invitation_sent_at` column to track who was invited
- **Limits:** Free tier can send to up to 30 guests; premium unlimited
- **Rate limiting:** Max 50 emails per request, cooldown between batches

## Partner/Coordinator Invitations

Wedding owners can invite a partner or coordinator to collaborate on the wedding workspace.

- **Edge function:** `send-partner-invite`
- **Flow:** Settings page → "Invite Partner" → enter email → sends invite email
- **Email content:** Invitation to join the wedding workspace with a signup/login link
- **On accept:** Creates `wedding_members` row with appropriate role (`partner` or `coordinator`)
- **Schema:** `wedding_invites` table tracks pending invitations (email, role, token, expires_at)

## Task Reminders

Automated email reminders for upcoming wedding tasks.

- **Edge function:** `send-task-reminders` (called via Supabase CRON or manually)
- **Trigger:** Tasks due within 7 days that haven't been completed
- **Email content:** List of upcoming tasks with due dates
- **Frequency:** Weekly digest or on-demand from Timeline page

## Post-Wedding Memory Export Offer

- **Trigger:** 1 week after `wedding_date`
- **Email content:** "Your wedding has passed! Export your planning memories for $14.99"
- **Implementation:** Supabase CRON job or scheduled edge function

## Email Templates

All emails use a consistent warm, wedding-themed design matching the app's branding:

- Playfair Display for headings
- Warm color palette (terracotta, blush, sage)
- WedPlan logo and footer
- Mobile-responsive HTML templates

---

# Data Export

Because couples abandon the app after the wedding, easy data export builds trust.

Export options:

- Export Guests (CSV)
- Export Suppliers (CSV)
- Export Budget (CSV)
- Export Full Wedding Data (JSON)

Handled by a Supabase Edge Function that queries the data and returns the file.

Premium feature (included in $59 plan).

---

# Monitoring

- **Sentry** for frontend error monitoring
- **Supabase Dashboard** for database monitoring and logs
- **Vercel Analytics** for frontend performance

Keep it simple. No Datadog or Logtail needed at this scale.

---

# Development Phases

## Phase 1 — Foundation + Core Value

- Supabase project setup (auth, database, RLS policies)
- Landing page
- Signup/login (email + Google OAuth via Supabase)
- Wedding workspace creation (auto-generated timeline)
- Dashboard with countdown and overview widgets
- Guest manager (CRUD + table view)
- **Tests:** Landing page rendering, Login/Signup form validation + rendering,
  plan-limits unit tests, wedding-tasks-template unit tests, cn() utility tests

## Phase 2 — Planning Tools

- Supplier manager
- Budget tracker with visual overview
- Task manager (auto-generated + custom tasks)
- File uploads
- **Tests:** Supplier form validation + rendering, Budget form/table tests,
  Task list/form tests, FileUpload component tests, useFiles hook tests

## Phase 3 — Growth Engine + Payments

- Public RSVP page (beautiful, mobile-friendly)
- "Powered by [AppName]" footer on RSVP page
- Wedding website (premium one-page site)
- Stripe payment integration
- Guest RSVP invitations via email (send-rsvp-invites edge function)
- Partner/coordinator invitations (send-partner-invite edge function, wedding_invites table)
- **Tests:** RSVP page rendering + form submission, Wedding website rendering,
  Stripe price ID mapping tests, Pricing page rendering, email invitation tests

## Phase 4 — Polish + Launch

- CSV guest import/export
- Data export (all formats)
- Contact support form
- Audit logging
- Task reminders via email (send-task-reminders edge function)
- Post-wedding memory export email (scheduled after wedding date)
- UI polish and mobile responsiveness
- **Tests:** CSV parsing/generation unit tests, audit logging utility tests,
  error boundary tests, email template tests, full test suite pass before launch

---

# Environment Variables

```
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_STRIPE_PUBLISHABLE_KEY
STRIPE_SECRET_KEY (edge function only)
RESEND_API_KEY (edge function only)
SENTRY_DSN
```

---

# Deployment

- **Frontend**: Vercel — auto-deploy on push to main
- **Backend**: Supabase (database, auth, storage, edge functions) — managed service
- **Source control**: GitHub
- **CI**: Vercel handles build + deploy. No custom GitHub Actions needed for v1.

---

# Future Improvements

Only after validating the core product:

- seating chart planner (visual drag-and-drop)
- QR code guest check-in at the venue
- supplier marketplace (local vendor directory)
- wedding day timeline (hour-by-hour schedule for the day itself)
- collaborative planning (invite wedding coordinator with limited access)

---

# Final Principle

The product must remain:

- **simple** — couples figure it out in 5 minutes
- **beautiful** — feels like a wedding planner, not a spreadsheet
- **fast** — instant value on first login

A clean, elegant dashboard that replaces scattered planning tools is enough to create real value for couples — and the RSVP page markets itself to the next couple.
