export type AppMode = 'development' | 'staging' | 'production'

export const APP_MODE = (import.meta.env.VITE_APP_MODE ?? 'development') as AppMode
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string
export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string
export const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN as string
export const APP_URL = import.meta.env.VITE_APP_URL as string

export const isDev = APP_MODE === 'development'
export const isStaging = APP_MODE === 'staging'
export const isProd = APP_MODE === 'production'
