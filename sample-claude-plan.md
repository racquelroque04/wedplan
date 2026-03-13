# Folio — Claude Agent Instructions

## 📋 Primary Reference

The full technical plan is in `Folio-Technical-Plan.md` in this project root.
**Read it before writing any code.** It defines the stack, folder structure, DB schema,
services, API endpoints, and build order. Do not deviate from it without asking me first.

---

## 🗂️ Folder Structure

Follow this exactly — do not create files outside this structure:

```
folio/
├── client/                         # React + Vite + Tailwind
│   └── src/
│       ├── components/
│       │   ├── shared/             # Navbar, UsageBar, PlanBadge, ExportButton, PlanGate
│       │   ├── receipt/            # ReceiptUploader, ExpenseTable
│       │   ├── research/           # URLInput, SourceList, CompileButton
│       │   └── portfolio/          # ScreenshotGrid, TemplateSelector, BrandingPanel
│       ├── pages/                  # Dashboard, ReceiptTool, ResearchTool, PortfolioTool, Pricing, Settings
│       ├── hooks/                  # useUsage.js, useSubscription.js
│       └── lib/                    # api.js, constants.js, currency.js, dateFormat.js
│
├── server/                         # Node.js + Express
│   ├── routes/                     # receipts.js, research.js, portfolio.js, exports.js, billing.js, users.js
│   ├── services/                   # ocr.service.js, pdf.service.js, storage.service.js, billing.service.js, usage.service.js, region.service.js, paymongo.service.js
│   ├── middleware/                 # auth.middleware.js, usage.middleware.js
│   ├── templates/                  # receipt-report.html, research-doc.html, portfolio-kit.html
│   └── db/
│       ├── schema.sql
│       └── queries/                # Named SQL query files — no inline queries elsewhere
│
└── shared/
    └── planConfig.js               # Single source of truth for plan limits — import from here always
```

---

## 🎨 UI & Design System

### Component Library: shadcn/ui + Tailwind CSS

- Use **shadcn/ui** for all UI components — do not install other component libraries
- shadcn/ui components are copied into `client/src/components/ui/` — they are owned code, not a dependency
- All styling via **Tailwind CSS utility classes only** — no inline styles, no CSS modules
- Install components via: `npx shadcn-ui@latest add [component]`

### Typography

- Font: **Inter** (import via Google Fonts or Fontsource)
- Base size: 14px for UI, 16px for body content
- Headings: font-semibold, not bold

### Color Palette

- Background: `slate-50` (page), `white` (cards/panels)
- Primary accent: `indigo-600` (buttons, active states, links)
- Text: `slate-900` (primary), `slate-500` (muted)
- Border: `slate-200`
- Danger: `red-500` | Success: `green-500` | Warning: `amber-500`

### Layout — Left Sidebar (all authenticated pages)

- Sidebar: 240px fixed width, `slate-900` background
- Active nav item: `indigo-600` bg + white text
- Plan badge + Upgrade CTA pinned to bottom of sidebar
- Main content: `slate-50` background, white cards

### shadcn/ui Components — Install at Project Start

```bash
npx shadcn-ui@latest add button input dialog dropdown-menu tabs table badge progress toast card separator avatar
```

### Component Usage Rules

- `<Button>` — always shadcn/ui, never a raw `<button>` with manual Tailwind
- `<Dialog>` — upgrade modal, confirmations, export previews
- `<Tabs>` — switching between the 3 tools on the dashboard
- `<Progress>` — UsageBar component
- `<Badge>` — plan labels (Free, Starter, Pro, Business)
- `<Toast>` — all success/error notifications
- `<Card>` — tool panels, stat boxes, session history items

### Design Rules

- Clean and minimal — no gradients, no heavy shadows (max `shadow-sm`)
- No animations except subtle Tailwind transitions (`transition-colors`, `transition-opacity`)
- Every empty state must have an icon + helpful message — never a blank area
- Mobile responsive — sidebar collapses to bottom nav on small screens

---

## ⚙️ Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** PostgreSQL via Supabase
- **Auth:** Clerk
- **Storage:** Azure Blob Storage (temp files only — auto-delete after 24hrs)
- **OCR:** Tesseract.js (free/starter) → Azure Vision API (pro/business)
- **PDF:** Puppeteer + Handlebars templates
- **Payments:** Stripe (US + AU) + PayMongo (PH — GCash, Maya, card)
- **Email:** Resend or SendGrid

---

## 🌏 Multi-Region Rules

Always account for US, AU, and PH in any feature that touches:

- **Pricing/currency** → use `currency.js` config, never hardcode amounts
- **Date formats** → use `dateFormat.js` utility (AU = DD/MM/YYYY, US+PH = MM/DD/YYYY)
- **Tax labels** → US = Sales Tax, AU = GST (10%), PH = VAT (12%)
- **Payment routing** → PH users go through PayMongo, US/AU go through Stripe
- **PDF templates** → use Handlebars conditionals for region-specific labels and notes
- **Receipt PDF label** → US = Expense Report, AU = BAS Expense Report, PH = Expense / OR Summary

---

## ✂️ File Size Rules — STRICT

- **Hard limit: 300 lines per file — no exceptions**
- If a file approaches 250 lines, stop and split it before continuing
- Splitting pattern for routes:
  - `receipts.routes.js` — route definitions only
  - `receipts.controller.js` — handler logic
  - `receipts.validation.js` — input validation
- Splitting pattern for large services: break into focused sub-modules

---

## ♻️ Reusability Rules

- **Never duplicate logic** — if the same code appears in 2+ places, extract it immediately
- All DB queries go in `/server/db/queries/` as named exported functions — never write SQL inline in routes or controllers
- All plan limits and feature flags come from `shared/planConfig.js` — never hardcode `5`, `50`, or `Infinity` limits anywhere else
- All API calls from the frontend go through the single Axios instance in `client/src/lib/api.js`
- Shared UI components (UsageBar, PlanGate, ExportButton) live in `components/shared/` and are reused across all three tools

---

## 🧱 Code Standards

### General

- Always use `async/await` — never `.then()` or `.catch()` chains
- Always wrap async logic in `try/catch` and return consistent error shapes:
  ```js
  // Error shape standard
  res.status(500).json({ error: 'DESCRIPTIVE_ERROR_CODE', message: '...' });
  ```
- Use named exports everywhere except React components (which use default exports)
- No magic strings — define constants in `constants.js` or `planConfig.js`

### Backend

- Every route file only defines routes — logic goes in controllers or services
- Services are pure functions where possible — no req/res objects inside services
- Middleware handles auth and usage checks — controllers should not re-check these

### Frontend

- One component per file
- Keep components presentational — move logic into custom hooks in `/hooks/`
- No direct `fetch()` calls — always use the `api.js` Axios instance
- Tailwind only for styling — no inline styles, no CSS modules

---

## 🔐 Auth — Clerk Setup

### How Clerk is configured

- Clerk account: clerk.com (free tier — 50,000 monthly users)
- Application name: Folio
- Google OAuth: enabled in Clerk dashboard (no code needed)
- Email/password: enabled

### Environment variables required

```bash
# client/.env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...

# server/.env
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...    # set after creating the webhook in Clerk dashboard
```

### Webhook setup (do this in Clerk dashboard)

- Endpoint URL: `https://yourdomain.com/api/users/sync`
- Events to listen for: `user.created`, `user.updated`, `user.deleted`
- The webhook secret goes into `CLERK_WEBHOOK_SECRET` above
- This webhook fires on every new signup and syncs the user into PostgreSQL `users` table with `plan = free`

### Pages to create for auth

- `/login` — renders Clerk's `<SignIn />` component
- `/signup` — renders Clerk's `<SignUp />` component
- `/onboarding` — shown once after first signup (detect region, pick first tool)
- `/dashboard` — protected, redirect here after login

### Frontend auth setup

```jsx
// main.jsx — wrap the entire app
import { ClerkProvider } from '@clerk/clerk-react';

<ClerkProvider publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}>
  <App />
</ClerkProvider>;

// Login page — no custom form needed
import { SignIn } from '@clerk/clerk-react';
export default function LoginPage() {
  return <SignIn />;
}

// Protecting a route
import { useAuth } from '@clerk/clerk-react';
const { isSignedIn } = useAuth();
if (!isSignedIn) return <Navigate to="/login" />;
```

### Backend auth setup

```js
// middleware/auth.middleware.js
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');

// Apply to all protected routes
router.use(ClerkExpressRequireAuth());

// Access user in handlers
const { userId } = req.auth;
```

### What Clerk handles automatically (do NOT build these)

- Sign up / sign in forms and validation
- Email verification and account activation
- Password reset / forgot password flow
- Google OAuth and social login
- Session management and JWT tokens
- Brute force protection and rate limiting
- MFA / two-factor authentication

### Security rules

- All API routes except `/api/users/sync` (Clerk webhook) require Clerk JWT via `auth.middleware.js`
- Usage limits are enforced by `usage.middleware.js` — apply it before every export endpoint
- Never log API keys, user emails, or blob URLs in console output
- Azure Blob access via SAS tokens only — never expose the connection string to the client

---

## 📦 Build Order

Follow the phases in `Folio-Technical-Plan.md` exactly:

1. **Week 1–2:** Core engine — DB schema, Clerk auth, Azure Blob, Tesseract OCR, Puppeteer PDF
2. **Week 3:** Receipt Organizer
3. **Week 4–5:** Research Companion
4. **Week 6:** Portfolio Builder
5. **Week 7:** Billing + usage limits (Stripe + PayMongo)
6. **Week 8:** Polish, landing page, launch prep

Do not start a later phase until the current phase checklist is complete.

---

## ✅ Before Writing Any Code — Checklist

1. Have you read the relevant section of `Folio-Technical-Plan.md`?
2. Does a similar utility or service already exist in the codebase?
3. Will any file exceed 300 lines? If yes, plan the split first.
4. Does this touch pricing, dates, taxes, or payments? If yes, is it region-aware?
5. Is there any duplicated logic that should be extracted?

If any answer is unclear — **ask me before proceeding.**
