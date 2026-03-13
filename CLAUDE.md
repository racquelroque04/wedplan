# WedPlan — Claude Agent Instructions

## Context

Building a wedding planning SaaS where couples manage guests, suppliers, budget, and timeline
in one dashboard. The product lifecycle ends after the wedding, so everything is designed
for fast setup, instant value, and simplicity. Includes Stripe payment integration (one-time
checkout), a public RSVP page as a growth engine, and environment-based
dev/staging/production configuration.

## Primary Reference

The full product and technical plan is in `Plan.md` in the project root.
**Read it before writing any code.** It defines the stack, features, DB schema, pricing
model, and build order. Do not deviate from it without asking first.

---

## Folder Structure

```
Website2/
├── src/
│   ├── components/
│   │   ├── ui/                # shadcn/ui components (Button, Card, Dialog, etc.)
│   │   ├── layout/            # AppLayout, Sidebar, Header, MobileNav, ProtectedRoute, PlanGate, UpgradePrompt
│   │   ├── dashboard/         # CountdownCard, RSVPSummaryCard, BudgetOverviewCard, SupplierStatusCard, UpcomingTasksCard
│   │   ├── guests/            # GuestTable, GuestForm, CSVImport
│   │   ├── suppliers/         # SupplierTable, SupplierForm, FileUpload
│   │   ├── budget/            # BudgetTable, BudgetChart, BudgetForm
│   │   └── tasks/             # TaskList, TaskForm
│   ├── pages/                 # Landing, Login, Signup, CreateWedding, Dashboard, Guests,
│   │                          # Suppliers, Budget, Timeline, Settings, Pricing,
│   │                          # RSVPPublic, WeddingWebsite, WeddingWebsiteEditor
│   ├── hooks/                 # useAuth, useProfile, useWedding, useGuests, useSuppliers,
│   │                          # useBudget, useTasks, useFiles
│   ├── lib/                   # supabase.ts, env.ts, utils.ts, stripe.ts, plan-limits.ts,
│   │                          # csv.ts, audit.ts, wedding-tasks-template.ts, error.ts
│   ├── test/                  # setup.ts, test-utils.tsx, mocks.ts
│   └── types/                 # index.ts (all DB row types and enums)
│
├── supabase/
│   ├── schema.sql             # Full database schema (tables, RLS, triggers, storage)
│   └── functions/             # Edge Functions
│       ├── create-checkout/   # Stripe checkout session
│       ├── stripe-webhook/    # Stripe webhook handler
│       ├── submit-rsvp/       # Public RSVP submission
│       ├── send-rsvp-invites/ # Batch email RSVP links to guests via Resend
│       ├── send-partner-invite/ # Invite partner/coordinator via email
│       ├── send-task-reminders/ # Email upcoming task reminders
│       ├── export-data/       # CSV/JSON data export
│       └── contact-support/   # Email via Resend
│
├── .env.development           # Local dev Supabase + Stripe test keys
├── .env.staging               # Staging Supabase + Stripe test keys
├── .env.production            # Production Supabase + Stripe live keys
├── .env.example               # Template with all variable names (committed to git)
└── Plan.md                    # Full product plan (source of truth)
```

---

## Tech Stack

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4
- **Backend:** Supabase (Auth + PostgreSQL + Storage + Edge Functions)
- **Auth:** Supabase Auth (email/password + Google OAuth)
- **Storage:** Supabase Storage (wedding files — contracts, photos)
- **Payments:** Stripe (one-time checkout — $59 premium, $14.99 memory export)
- **Email:** Resend (contact form, post-wedding export offer)
- **Deployment:** Vercel (frontend) + Supabase (everything else)

### Key Dependencies

- `@supabase/supabase-js` — Supabase client
- `@tanstack/react-query` — server state management
- `react-hook-form` + `@hookform/resolvers` — form handling
- `zod` (v4) — schema validation
- `react-router-dom` — client-side routing
- `date-fns` — date utilities
- `lucide-react` — icons
- `class-variance-authority` + `clsx` + `tailwind-merge` — styling utilities
- `sonner` — toast notifications

---

## UI & Design System

### Component Library: shadcn/ui + Tailwind CSS v4

- Use **shadcn/ui** for all UI components — do not install other component libraries
- shadcn/ui components live in `src/components/ui/` — they are owned code, not a dependency
- All styling via **Tailwind CSS utility classes only** — no inline styles, no CSS modules
- Install new components via: `npx shadcn@latest add [component]`

### Installed shadcn/ui Components

button, card, input, label, dialog, dropdown-menu, tabs, table, badge, separator,
avatar, sonner (toast), textarea, select, checkbox, popover, calendar, sheet, tooltip

### Component Usage Rules

- `<Button>` — always shadcn/ui, never raw `<button>` with manual Tailwind
- `<Dialog>` — all modal forms (add/edit guest, supplier, task, etc.)
- `<Card>` — dashboard widgets, stat boxes, feature cards
- `<Table>` — guest list, supplier list, budget items
- `<Badge>` — RSVP status, supplier status, plan labels
- `<Sheet>` — mobile sidebar navigation
- `sonner` `toast()` — all success/error notifications

### Typography

- Headings: **Playfair Display** (serif) — use `font-serif` class
- Body: **Inter** (sans-serif) — default `font-sans`
- Base size: 14px for UI, 16px for body content
- Headings: `font-semibold`, not bold
- Fonts loaded via Google Fonts in `index.html`

### Color Palette — Warm & Romantic (NOT corporate)

All custom colors are defined as CSS variables in `src/index.css` and mapped in `@theme inline`:

- **Background:** `bg-warm-50` (page), `bg-white` (cards/panels)
- **Primary:** `primary-500` through `primary-700` (warm terracotta — buttons, active states)
- **Accent:** `accent-400` through `accent-600` (blush rose — highlights, badges)
- **Sage:** `sage-400` through `sage-600` (success states, nature accents)
- **Gold:** `gold-400` through `gold-600` (premium badges, special accents)
- **Warm neutrals:** `warm-300` through `warm-900` (text, borders, muted elements)
- **Text:** `text-warm-900` (primary), `text-warm-500` (muted)
- **Border:** `border-warm-200`
- shadcn semantic colors (`primary`, `secondary`, `muted`, `accent`, `destructive`) are also
  remapped to warm tones in `index.css`

### Layout — Left Sidebar (all authenticated pages)

- Sidebar: 240px fixed (`w-60`), `bg-warm-50`, `border-warm-200`
- Active nav item: `bg-primary text-primary-foreground`
- Wedding name at top of sidebar, plan badge at bottom
- Main content: `bg-warm-50`, white cards with `shadow-sm` and `rounded-xl`
- Mobile: sidebar hidden, hamburger opens `<Sheet>` with `<MobileNav>`
- Layout component: `AppLayout.tsx` uses `<Outlet>` for nested routes

### Design Rules

- Elegant and warm — feels like a wedding planner, not a SaaS dashboard
- Soft shadows only (`shadow-sm` max)
- Generous spacing and rounded corners (`rounded-xl` for cards)
- No animations except subtle Tailwind transitions (`transition-colors`, `transition-opacity`)
- Every empty state must have an icon + encouraging message — never a blank area
- Mobile responsive — sidebar collapses on `md:` breakpoint

---

## File Size Rules — STRICT

- **Hard limit: 300 lines per file — no exceptions**
- If approaching 250 lines, stop and split before continuing
- Splitting pattern for hooks: separate CRUD operations into focused hooks if needed
- Splitting pattern for pages: extract sections into sub-components

---

## Reusability Rules

- **Never duplicate logic** — if same code appears in 2+ places, extract immediately
- All Supabase queries go through React Query hooks in `src/hooks/` — never write raw
  Supabase calls in components
- All plan limits and feature flags come from `src/lib/plan-limits.ts` — never hardcode
  `30`, `Infinity`, or feature booleans
- All environment config comes from `src/lib/env.ts` — never read `import.meta.env` directly
  in components
- The `cn()` utility in `src/lib/utils.ts` is used for all conditional class merging
- `PlanGate` component wraps any premium-only feature — never check `isPremium` manually
  in components

---

## Testing Standards

### Framework

- **Vitest** + **Happy DOM** + **React Testing Library** + **@testing-library/user-event**
- Config: `vitest.config.ts` (environment: `happy-dom`, globals: `true`)
- Setup file: `src/test/setup.ts`
- Test utilities: `src/test/test-utils.tsx` (provides `renderWithProviders` wrapper)
- Mock helpers: `src/test/mocks.ts` (mock user, session, wedding, guests, Supabase client)

### Rules

- **Every new feature must include tests** — no PR/phase is complete without them
- Test files live next to the source file: `Component.tsx` → `Component.test.tsx`
- Unit tests for all pure logic (utilities, helpers, template generators, plan limits)
- Integration tests for all pages and forms (rendering, validation, user interactions)
- Mock Supabase client for component tests — never hit real database in tests
- Use `renderWithProviders()` from `src/test/test-utils.tsx` for components that need
  React Query + Router context
- Run `npm run test:run` before marking any phase complete — all tests must pass

### What to Test

- **Utility functions:** input/output correctness, edge cases
- **Form components:** field rendering, validation errors, submit behavior
- **Page components:** key content renders, navigation links present, conditional UI states
- **Hooks (where practical):** mock Supabase responses, verify query/mutation behavior
- **Plan limits:** free vs premium feature flags, guest limits

### Commands

- `npm test` — watch mode (during development)
- `npm run test:run` — single run (CI / before marking phase complete)

---

## Code Standards

### General

- TypeScript strict mode — no `any` types unless absolutely necessary
- Always use `async/await` — never `.then()` or `.catch()` chains
- Named exports for hooks and utilities, default exports for React pages/components
- No magic strings — define constants in `plan-limits.ts` or `types/index.ts`

### Frontend

- One component per file
- Keep components presentational — move logic into custom hooks in `src/hooks/`
- No direct `supabase` calls in components — always go through hooks
- Tailwind only for styling — no inline styles, no CSS modules
- React Hook Form + Zod (v4) for all forms — no uncontrolled forms
- Use `zodResolver(schema) as never` to work around Zod v4 type inference issues
  with `@hookform/resolvers`

### Supabase Edge Functions

- Each function in its own directory under `supabase/functions/`
- Verify auth via JWT in Authorization header
- Use service role key only for operations that bypass RLS (webhooks, public RSVP)
- Return consistent response shape: `{ success: true, data: {} }` or `{ success: false, error: "" }`

---

## Auth Flow

```
Landing → Sign up (email or Google) → Create Wedding (name + date + location) → Dashboard
```

- `useAuth` hook wraps all Supabase auth methods
- `ProtectedRoute` checks auth state, redirects to `/login` if not authenticated
- After signup, a Postgres trigger auto-creates a `profiles` row
- After creating a wedding, `wedding-tasks-template.ts` generates 24 auto-tasks
- Google OAuth redirects to `${window.location.origin}/dashboard`

### Security Rules

- All data tables have RLS policies scoped to `wedding_id` via `wedding_members`
- Public endpoints (RSVP, wedding website) use edge functions or limited RLS policies
- Never log user emails or auth tokens in console output

---

## Database Schema

Full schema is in `supabase/schema.sql`. Key tables:

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `profiles` | User profile (extends auth.users) | `id`, `full_name`, `avatar_url` |
| `weddings` | Wedding workspace | `name`, `wedding_date`, `slug`, `is_premium`, `owner_id` |
| `wedding_members` | Multi-tenant access control | `wedding_id`, `user_id`, `role` |
| `guests` | Guest list | `name`, `side`, `rsvp_status`, `plus_one`, `meal_preference` |
| `suppliers` | Vendor tracking | `name`, `category`, `price`, `downpayment`, `balance`, `status` |
| `budget_items` | Budget line items | `category`, `planned_amount`, `actual_amount` |
| `tasks` | Planning checklist | `title`, `due_date`, `status`, `is_auto_generated` |
| `files` | Uploaded files metadata | `storage_path`, `linked_entity_type`, `linked_entity_id` |
| `wedding_invites` | Pending partner/coordinator invitations | `email`, `role`, `token`, `expires_at`, `accepted_at` |
| `audit_logs` | Action history | `action`, `entity_type`, `entity_id`, `metadata` |

All tables have RLS enabled. Access is scoped through `SECURITY DEFINER` helper functions
(`is_wedding_member`, `is_wedding_admin`) that query `wedding_members` directly, bypassing
RLS to prevent circular policy references. Supports owner, partner, and coordinator roles.

---

## Environment Configuration

### Three environments: dev, staging, production

Frontend `.env.*` variables:

```
VITE_APP_MODE=development|staging|production
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_SENTRY_DSN=
VITE_APP_URL=http://localhost:5173
```

Edge function secrets (set in Supabase dashboard per project — never in frontend .env):

```
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
RESEND_API_KEY
RESEND_FROM_EMAIL              # e.g. hello@wedplan.app
SUPABASE_SERVICE_ROLE_KEY
```

### How it works

- `src/lib/env.ts` reads `import.meta.env` and exports typed constants
- Vite auto-loads `.env.development` for `npm run dev`, `.env.production` for `npm run build`
- For staging: `npm run build:staging` loads `.env.staging` (uses `vite build --mode staging`)
- `.gitignore` includes all `.env.*` files except `.env.example`

---

## Pricing & Stripe Integration

### Plan Limits (defined in `src/lib/plan-limits.ts`)

```typescript
free:    { maxGuests: 30, fileUploads: false, csvImport: false, weddingWebsite: false, dataExport: false }
premium: { maxGuests: Infinity, fileUploads: true, csvImport: true, weddingWebsite: true, dataExport: true }
```

- **Premium:** $59 one-time payment
- **Memory Export:** $14.99 one-time add-on

### Stripe Checkout Flow

1. User clicks "Upgrade" → frontend calls `create-checkout` edge function
2. Edge function creates Stripe Checkout Session (mode: `payment`, one-time)
3. User completes payment on Stripe hosted page
4. Stripe fires `checkout.session.completed` webhook → `stripe-webhook` edge function
5. Edge function sets `weddings.is_premium = true` + writes audit log

### Stripe Keys Routing (`src/lib/stripe.ts`)

- Dev & staging always use `pk_test_` / test Price IDs
- Production uses `pk_live_` / live Price IDs
- Price IDs mapped by `VITE_APP_MODE`

---

## Build Order & Current Progress

### Pre-Phase 0: Project Setup — COMPLETE

- [x] Vite + React 19 + TypeScript initialized
- [x] All dependencies installed
- [x] Tailwind CSS v4 + @tailwindcss/vite configured
- [x] Path alias `@/` configured in vite.config.ts + tsconfig
- [x] Fonts loaded (Playfair Display + Inter) in index.html
- [x] Folder structure created
- [x] Environment config files (.env.*, src/lib/env.ts)
- [x] Supabase client setup (src/lib/supabase.ts)
- [x] Wedding color palette theme in src/index.css
- [x] shadcn/ui initialized + 19 core components installed
- [x] cn() utility (src/lib/utils.ts)
- [x] TypeScript types (src/types/index.ts)
- [x] React Query provider + React Router shell (src/main.tsx, src/App.tsx)
- [x] Plan limits config (src/lib/plan-limits.ts)
- [x] Stripe price ID mapping (src/lib/stripe.ts)

### Phase 1: Foundation + Core Value — COMPLETE

- [x] SQL schema with all tables, RLS policies, auth trigger (supabase/schema.sql)
- [x] useAuth hook (signUp, signIn, signInWithGoogle, signOut)
- [x] ProtectedRoute component
- [x] Landing page (hero, features, pricing preview, footer)
- [x] Login page (email + Google OAuth)
- [x] Signup page (name + email + password + Google OAuth)
- [x] CreateWedding page (name, date via Calendar popover, location)
- [x] Wedding tasks template (24 auto-generated tasks)
- [x] useWedding hook (fetch + create wedding, auto-generate tasks on create)
- [x] useProfile hook
- [x] AppLayout + Sidebar + Header + MobileNav
- [x] Dashboard page with 5 widgets (Countdown, RSVP Summary, Budget Overview,
      Supplier Status, Upcoming Tasks)
- [x] Guest manager (useGuests hook, GuestTable, GuestForm, Guests page)
- [x] Free tier guest limit enforcement (30 guests)
- [x] PlanGate + UpgradePrompt components
- [x] Tests: Landing page, Login page, Signup page, plan-limits, wedding-tasks-template, cn()

### Phase 2: Planning Tools — COMPLETE

- [x] Supplier manager (useSuppliers hook, SupplierTable, SupplierForm, Suppliers page)
- [x] Budget tracker (useBudget hook, BudgetTable, BudgetChart, BudgetForm, Budget page)
- [x] Task manager (useTasks hook, TaskList, TaskForm, Timeline page)
- [x] File uploads — premium (useFiles hook, FileUpload component, Supabase Storage bucket)
- [x] Tests: useFiles hook, FileUpload component, Suppliers page, Budget page, Timeline page

### Phase 3: Growth Engine + Payments — IN PROGRESS

- [x] Stripe products and Price IDs configured in Stripe Dashboard
- [x] create-checkout edge function
- [x] stripe-webhook edge function
- [x] Pricing page upgrade flow wired to Stripe checkout
- [x] UpgradePrompt wired to Stripe checkout
- [x] Settings page — Plan section with upgrade button wired to Stripe
- [x] useCheckout hook (frontend checkout flow)
- [x] Tests: Stripe price ID mapping, Pricing page rendering
- [ ] Public RSVP page (RSVPPublic.tsx — /rsvp/:slug)
- [ ] submit-rsvp edge function
- [ ] "Powered by WedPlan" footer on RSVP page
- [ ] Guest RSVP invitations — send-rsvp-invites edge function (batch email via Resend)
- [ ] "Send Invitations" UI on Guests page (select guests, send personalized RSVP links)
- [ ] Add `invitation_sent_at` column to `guests` table
- [ ] Partner/coordinator invitations — send-partner-invite edge function
- [ ] "Invite Partner" UI on Settings page (enter email, select role)
- [ ] `wedding_invites` table (email, role, token, expires_at, accepted_at)
- [ ] Wedding website — premium (WeddingWebsite.tsx — /w/:slug)
- [ ] Wedding website editor (WeddingWebsiteEditor.tsx)
- [ ] Tests: Pricing page, RSVP page, Wedding website, Stripe price ID mapping,
      email invitation tests

### Phase 4: Polish + Launch — NOT STARTED

- [ ] CSV import/export — premium (CSVImport component, src/lib/csv.ts)
- [ ] Data export edge function (export-data)
- [ ] Contact support form + edge function (contact-support)
- [ ] Audit logging utility (src/lib/audit.ts)
- [ ] Add audit log calls to all CRUD hooks
- [ ] Task reminders — send-task-reminders edge function (upcoming tasks digest via Resend)
- [ ] Post-wedding memory export email (scheduled 1 week after wedding_date)
- [ ] Settings page — full (Profile editing, Wedding Details, Plan, Invitations, Export, Support)
- [ ] Mobile responsiveness pass (all pages)
- [ ] Loading states (LoadingSpinner component)
- [ ] Empty states review (all pages)
- [ ] Error boundary (ErrorBoundary component, src/lib/error.ts)
- [ ] Tests: CSV parsing/generation, audit logging utility, error boundary,
      email template tests, full test suite pass (`npm run test:run` all green)

---

## Before Writing Any Code — Checklist

1. Have you read the relevant section of `Plan.md`?
2. Does a similar utility, hook, or component already exist in the codebase?
3. Will any file exceed 300 lines? If yes, plan the split first.
4. Does this touch pricing or plan limits? If yes, use `plan-limits.ts` — never hardcode.
5. Does this touch environment config? If yes, use `env.ts` — never read `import.meta.env` directly.
6. Is there any duplicated logic that should be extracted?
7. **Have you written tests for this feature?** Every new component, hook, or utility
   must have a corresponding `.test.ts(x)` file. Run `npm run test:run` before done.

If any answer is unclear — **ask before proceeding.**

---

## Known Technical Notes

- **Zod v4** is used (not v3). The `required_error` option does not exist — use `error` instead.
  Use `zodResolver(schema) as never` to work around type inference issues with `@hookform/resolvers`.
- **shadcn/ui uses base-ui** (not Radix) in this version. Components like `Sheet`, `Select`,
  `Dialog` use `@base-ui/react` internally. `SheetTrigger` does not support `asChild` prop —
  style it directly instead.
- **Select `onValueChange`** passes `string | null` (not just `string`). Use
  `(v) => v && setValue('field', v)` pattern.
- **Build warning**: Bundle is >500KB. When code-splitting is needed later, use dynamic `import()`
  for page routes.
