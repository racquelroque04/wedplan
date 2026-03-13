import { Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'

interface UpgradePromptProps {
  feature: string
}

export default function UpgradePrompt({ feature }: UpgradePromptProps) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-warm-200 bg-white p-8 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-400/20">
        <Crown className="h-6 w-6 text-gold-600" />
      </div>
      <h3 className="mb-2 font-serif text-lg font-semibold text-warm-900">
        Upgrade to Premium
      </h3>
      <p className="mb-6 max-w-sm text-sm text-warm-500">
        {feature} is available on the Premium plan. Upgrade for just $59 one-time to unlock
        unlimited guests, file uploads, wedding website, and more.
      </p>
      <Button onClick={() => navigate('/pricing')}>
        <Crown className="mr-2 h-4 w-4" />
        Upgrade Now
      </Button>
    </div>
  )
}
