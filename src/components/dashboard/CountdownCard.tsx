import { differenceInDays } from 'date-fns'
import { Heart } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

interface CountdownCardProps {
  weddingDate: string
}

export default function CountdownCard({ weddingDate }: CountdownCardProps) {
  const today = new Date()
  const wedding = new Date(weddingDate)
  const daysToGo = differenceInDays(wedding, today)

  const isPast = daysToGo < 0
  const displayDays = isPast ? 0 : daysToGo

  return (
    <Card className="rounded-xl shadow-sm bg-warm-50">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2 text-warm-900">
          <Heart className="h-5 w-5 text-primary-500 fill-primary-500" />
          Wedding Countdown
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center py-4">
        <span className="text-6xl font-bold text-primary-500 tabular-nums">
          {displayDays}
        </span>
        <span className="mt-2 text-lg text-warm-500 font-medium">
          {isPast ? 'Congratulations!' : 'days to go'}
        </span>
      </CardContent>
    </Card>
  )
}
