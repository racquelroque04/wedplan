import { APP_MODE, STRIPE_PUBLISHABLE_KEY } from './env'

const PRICE_IDS = {
  development: {
    premium: 'price_1TAS29KTCCGa1KQWYNTDdGA8',
    memoryExport: 'price_1TAS3EKTCCGa1KQWamqWOoKf',
  },
  staging: {
    premium: 'price_1TAS29KTCCGa1KQWYNTDdGA8',
    memoryExport: 'price_1TAS3EKTCCGa1KQWamqWOoKf',
  },
  production: {
    premium: 'price_live_premium',
    memoryExport: 'price_live_memory_export',
  },
} as const

export const stripePriceIds = PRICE_IDS[APP_MODE]
export const stripePublishableKey = STRIPE_PUBLISHABLE_KEY
