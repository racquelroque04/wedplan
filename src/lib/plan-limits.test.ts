import { describe, it, expect } from 'vitest'
import { PLAN_LIMITS, getPlanLimits, getPlanType } from './plan-limits'

describe('PLAN_LIMITS', () => {
  it('free plan limits 30 guests', () => {
    expect(PLAN_LIMITS.free.maxGuests).toBe(30)
  })

  it('premium plan allows unlimited guests', () => {
    expect(PLAN_LIMITS.premium.maxGuests).toBe(Infinity)
  })

  it('free plan disables premium features', () => {
    expect(PLAN_LIMITS.free.fileUploads).toBe(false)
    expect(PLAN_LIMITS.free.csvImport).toBe(false)
    expect(PLAN_LIMITS.free.weddingWebsite).toBe(false)
    expect(PLAN_LIMITS.free.dataExport).toBe(false)
  })

  it('premium plan enables all features', () => {
    expect(PLAN_LIMITS.premium.fileUploads).toBe(true)
    expect(PLAN_LIMITS.premium.csvImport).toBe(true)
    expect(PLAN_LIMITS.premium.weddingWebsite).toBe(true)
    expect(PLAN_LIMITS.premium.dataExport).toBe(true)
  })
})

describe('getPlanLimits', () => {
  it('returns free limits when not premium', () => {
    expect(getPlanLimits(false)).toEqual(PLAN_LIMITS.free)
  })

  it('returns premium limits when premium', () => {
    expect(getPlanLimits(true)).toEqual(PLAN_LIMITS.premium)
  })
})

describe('getPlanType', () => {
  it('returns "free" when not premium', () => {
    expect(getPlanType(false)).toBe('free')
  })

  it('returns "premium" when premium', () => {
    expect(getPlanType(true)).toBe('premium')
  })
})
