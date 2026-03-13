import { Check, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useWedding } from '@/hooks/useWedding'
import { useCheckout } from '@/hooks/useCheckout'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const plans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Perfect for getting started',
    features: [
      '1 wedding workspace',
      'Up to 30 guests',
      'Dashboard with overview',
      'Budget & supplier tracking',
      'Basic RSVP page',
    ],
    cta: 'Current Plan',
    highlighted: false,
  },
  {
    name: 'Premium',
    price: '$59',
    priceNote: 'one-time payment',
    description: 'Everything you need for your perfect day',
    features: [
      'Unlimited guests',
      'Custom RSVP page',
      'Wedding website',
      'File uploads (contracts, photos)',
      'CSV import/export',
      'Data export after wedding',
    ],
    cta: 'Upgrade Now',
    highlighted: true,
  },
]

export default function Pricing() {
  const { wedding } = useWedding()
  const { checkout, isLoading } = useCheckout()
  const isPremium = wedding?.is_premium ?? false

  async function handleUpgrade() {
    try {
      await checkout('premium')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to start checkout')
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold text-warm-900">Simple Pricing</h1>
        <p className="mt-2 text-warm-500">One-time payment. No subscriptions.</p>
      </div>

      <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              'rounded-xl shadow-sm',
              plan.highlighted && 'border-primary-500 ring-1 ring-primary-500'
            )}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                {plan.highlighted && (
                  <Badge className="bg-gold-500 text-white">
                    <Crown className="mr-1 h-3 w-3" /> Recommended
                  </Badge>
                )}
              </div>
              <div className="mt-2">
                <span className="text-3xl font-semibold text-warm-900">{plan.price}</span>
                {plan.priceNote && (
                  <span className="ml-2 text-sm text-warm-500">{plan.priceNote}</span>
                )}
              </div>
              <p className="text-sm text-warm-500">{plan.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-warm-700">
                    <Check className="h-4 w-4 text-sage-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant={plan.highlighted ? 'default' : 'outline'}
                disabled={(!plan.highlighted) || isPremium || isLoading}
                onClick={plan.highlighted ? handleUpgrade : undefined}
              >
                {isPremium && plan.highlighted
                  ? 'Already Premium'
                  : isLoading && plan.highlighted
                    ? 'Redirecting...'
                    : plan.cta}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
