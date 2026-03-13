import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { stripePriceIds } from '@/lib/stripe'
import { APP_URL } from '@/lib/env'
import { useWedding } from './useWedding'

export function useCheckout() {
  const { wedding } = useWedding()
  const [isLoading, setIsLoading] = useState(false)

  async function checkout(product: 'premium' | 'memoryExport') {
    if (!wedding) throw new Error('No wedding found')

    setIsLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')

      const response = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId: stripePriceIds[product],
          weddingId: wedding.id,
          successUrl: `${APP_URL}/settings?upgraded=true`,
          cancelUrl: `${APP_URL}/pricing`,
        },
      })

      if (response.error) throw new Error(response.error.message)

      const { url } = response.data.data
      if (url) {
        window.location.href = url
      } else {
        throw new Error('No checkout URL returned')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return { checkout, isLoading }
}
