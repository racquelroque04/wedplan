import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { useWedding } from '@/hooks/useWedding'
import { getPlanType } from '@/lib/plan-limits'
import { useCheckout } from '@/hooks/useCheckout'
import { toast } from 'sonner'

export default function Settings() {
  const { user } = useAuth()
  const { profile } = useProfile()
  const { wedding } = useWedding()
  const { checkout, isLoading } = useCheckout()
  const planType = getPlanType(wedding?.is_premium ?? false)

  async function handleUpgrade() {
    try {
      await checkout('premium')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to start checkout')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-warm-900">Settings</h1>

      <Card className="rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5 text-warm-500" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <p className="text-sm text-warm-500">Name</p>
            <p className="text-sm font-medium text-warm-900">{profile?.full_name ?? '—'}</p>
          </div>
          <div>
            <p className="text-sm text-warm-500">Email</p>
            <p className="text-sm font-medium text-warm-900">{user?.email ?? '—'}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Crown className="h-5 w-5 text-gold-500" />
            Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge
              variant={planType === 'premium' ? 'default' : 'secondary'}
              className={planType === 'premium' ? 'bg-gold-500 text-white' : ''}
            >
              {planType === 'premium' ? 'Premium' : 'Free Plan'}
            </Badge>
          </div>
          {planType === 'free' && (
            <div>
              <p className="mb-3 text-sm text-warm-500">
                Upgrade to unlock unlimited guests, file uploads, wedding website, and more.
              </p>
              <Button onClick={handleUpgrade} disabled={isLoading}>
                <Crown className="mr-2 h-4 w-4" />
                {isLoading ? 'Redirecting...' : 'Upgrade to Premium — $59'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
