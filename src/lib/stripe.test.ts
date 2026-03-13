import { describe, it, expect, vi } from 'vitest'

vi.mock('./env', () => ({
  APP_MODE: 'development' as const,
  STRIPE_PUBLISHABLE_KEY: 'pk_test_123',
}))

describe('stripe config', () => {
  it('exports correct price IDs for development', async () => {
    const { stripePriceIds } = await import('./stripe')
    expect(stripePriceIds.premium).toBe('price_1TAS29KTCCGa1KQWYNTDdGA8')
    expect(stripePriceIds.memoryExport).toBe('price_1TAS3EKTCCGa1KQWamqWOoKf')
  })

  it('exports publishable key', async () => {
    const { stripePublishableKey } = await import('./stripe')
    expect(stripePublishableKey).toBe('pk_test_123')
  })

  it('has production price IDs as placeholders', async () => {
    vi.doUnmock('./env')
    vi.doMock('./env', () => ({
      APP_MODE: 'production' as const,
      STRIPE_PUBLISHABLE_KEY: 'pk_live_123',
    }))

    // Reset module cache to pick up new mock
    vi.resetModules()
    const { stripePriceIds } = await import('./stripe')
    expect(stripePriceIds.premium).toBe('price_live_premium')
    expect(stripePriceIds.memoryExport).toBe('price_live_memory_export')
  })
})
