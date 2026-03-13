export type PlanType = 'free' | 'premium'

export interface PlanLimits {
  maxGuests: number
  fileUploads: boolean
  csvImport: boolean
  weddingWebsite: boolean
  dataExport: boolean
}

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  free: {
    maxGuests: 30,
    fileUploads: false,
    csvImport: false,
    weddingWebsite: false,
    dataExport: false,
  },
  premium: {
    maxGuests: Infinity,
    fileUploads: true,
    csvImport: true,
    weddingWebsite: true,
    dataExport: true,
  },
}

export function getPlanLimits(isPremium: boolean): PlanLimits {
  return isPremium ? PLAN_LIMITS.premium : PLAN_LIMITS.free
}

export function getPlanType(isPremium: boolean): PlanType {
  return isPremium ? 'premium' : 'free'
}
