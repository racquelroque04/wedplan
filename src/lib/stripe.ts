import { APP_MODE, STRIPE_PUBLISHABLE_KEY } from './env'

const PRICE_IDS = {
  development: {
    premium: 'price_test_premium',
    memoryExport: 'price_test_memory_export',
  },
  staging: {
    premium: 'price_test_premium',
    memoryExport: 'price_test_memory_export',
  },
  production: {
    premium: 'price_live_premium',
    memoryExport: 'price_live_memory_export',
  },
} as const

export const stripePriceIds = PRICE_IDS[APP_MODE]
export const stripePublishableKey = STRIPE_PUBLISHABLE_KEY
