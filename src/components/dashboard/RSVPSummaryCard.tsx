import { Users } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useGuests } from '@/hooks/useGuests'
import type { RsvpStatus } from '@/types'

const statusConfig: Record<RsvpStatus, { label: string; className: string }> = {
  confirmed: {
    label: 'Confirmed',
    className: 'bg-sage-500/15 text-sage-500 border-sage-500/25',
  },
  pending: {
    label: 'Pending',
    className: 'bg-gold-500/15 text-gold-500 border-gold-500/25',
  },
  declined: {
    label: 'Declined',
    className: 'bg-warm-200 text-warm-500 border-warm-200',
  },
}

export default function RSVPSummaryCard() {
  const { guests } = useGuests()

  const counts: Record<RsvpStatus, number> = {
    confirmed: 0,
    pending: 0,
    declined: 0,
  }

  for (const guest of guests ?? []) {
    counts[guest.rsvp_status]++
  }

  const total = (guests ?? []).length

  return (
    <Card className="rounded-xl shadow-sm bg-warm-50">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2 text-warm-900">
          <Users className="h-5 w-5 text-accent-500" />
          RSVP Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-warm-500 mb-3">
          {total} guest{total !== 1 ? 's' : ''} invited
        </p>
        <div className="flex flex-col gap-2">
          {(Object.keys(statusConfig) as RsvpStatus[]).map((status) => (
            <div key={status} className="flex items-center justify-between">
              <Badge className={statusConfig[status].className}>
                {statusConfig[status].label}
              </Badge>
              <span className="text-lg font-semibold text-warm-900 tabular-nums">
                {counts[status]}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
