import { useWedding } from '@/hooks/useWedding'
import UpgradePrompt from './UpgradePrompt'

interface PlanGateProps {
  feature: string
  children: React.ReactNode
}

export default function PlanGate({ feature, children }: PlanGateProps) {
  const { wedding } = useWedding()

  if (!wedding?.is_premium) {
    return <UpgradePrompt feature={feature} />
  }

  return <>{children}</>
}
