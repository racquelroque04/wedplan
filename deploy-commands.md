# WedPlan — Deployment Commands

## Supabase CLI Setup

```bash
# Check if Supabase CLI is available
npx supabase --version

# Log in to Supabase (opens browser for auth)
npx supabase login

# Link project (run from project root)
npx supabase link --project-ref zujxzorctqrdrvlqpkpa
```

## Deploy Edge Functions

```bash
# Deploy create-checkout (Stripe checkout session)
npx supabase functions deploy create-checkout --no-verify-jwt

# Deploy stripe-webhook (Stripe payment confirmation)
npx supabase functions deploy stripe-webhook --no-verify-jwt
```

## Supabase Edge Function Secrets

Set these in **Supabase Dashboard → Settings → Edge Functions → Manage Secrets**:

| Secret Name | Description |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (`whsec_...`) |

**Note:** `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are automatically available — do not add them manually (the `SUPABASE_` prefix is reserved).

## Stripe Webhook Setup

1. Stripe Dashboard → Developers → Webhooks → Add destination
2. Events from: **Your account**
3. Event: `checkout.session.completed`
4. Destination type: **Webhook endpoint**
5. Endpoint URL: `https://zujxzorctqrdrvlqpkpa.supabase.co/functions/v1/stripe-webhook`
6. Copy the **Signing secret** (`whsec_...`) → add as `STRIPE_WEBHOOK_SECRET` in Supabase

## Test Payment

Use Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC, any name/zip.

## Dev Server

```bash
# Start dev server
npx vite --port 5173

# Build for production
npx vite build

# Build for staging
npx vite build --mode staging
```

## Tests

```bash
# Run tests in watch mode
npm test

# Run tests once (CI / before marking phase complete)
npm run test:run
```
