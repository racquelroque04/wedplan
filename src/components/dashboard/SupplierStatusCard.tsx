import { Store } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useSuppliers } from '@/hooks/useSuppliers'
import type { SupplierStatus } from '@/types'

const statusConfig: Record<SupplierStatus, { label: string; className: string }> = {
  contacted: {
    label: 'Contacted',
    className: 'bg-warm-200 text-warm-900 border-warm-200',
  },
  booked: {
    label: 'Booked',
    className: 'bg-accent-500/15 text-accent-500 border-accent-500/25',
  },
  confirmed: {
    label: 'Confirmed',
    className: 'bg-sage-500/15 text-sage-500 border-sage-500/25',
  },
  paid: {
    label: 'Paid',
    className: 'bg-gold-500/15 text-gold-500 border-gold-500/25',
  },
}

export default function SupplierStatusCard() {
  const { suppliers } = useSuppliers()

  const counts: Record<SupplierStatus, number> = {
    contacted: 0,
    booked: 0,
    confirmed: 0,
    paid: 0,
  }

  for (const supplier of suppliers ?? []) {
    counts[supplier.status]++
  }

  const total = (suppliers ?? []).length

  return (
    <Card className="rounded-xl shadow-sm bg-warm-50">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2 text-warm-900">
          <Store className="h-5 w-5 text-accent-500" />
          Suppliers
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-warm-500 mb-3">
          {total} supplier{total !== 1 ? 's' : ''} total
        </p>
        <div className="flex flex-col gap-2">
          {(Object.keys(statusConfig) as SupplierStatus[]).map((status) => (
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
