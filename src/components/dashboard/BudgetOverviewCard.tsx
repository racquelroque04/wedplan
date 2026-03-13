import { DollarSign } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useBudget } from '@/hooks/useBudget'

export default function BudgetOverviewCard() {
  const { budgetItems } = useBudget()

  const items = budgetItems ?? []

  const totalPlanned = items.reduce((sum, item) => sum + item.planned_amount, 0)
  const totalSpent = items.reduce((sum, item) => sum + item.actual_amount, 0)
  const remaining = totalPlanned - totalSpent
  const progress = totalPlanned > 0 ? Math.min((totalSpent / totalPlanned) * 100, 100) : 0

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)

  return (
    <Card className="rounded-xl shadow-sm bg-warm-50">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2 text-warm-900">
          <DollarSign className="h-5 w-5 text-gold-500" />
          Budget Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-warm-500">Planned</span>
            <span className="font-semibold text-warm-900">{formatCurrency(totalPlanned)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-warm-500">Spent</span>
            <span className="font-semibold text-warm-900">{formatCurrency(totalSpent)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-warm-500">Remaining</span>
            <span className={`font-semibold ${remaining >= 0 ? 'text-sage-500' : 'text-primary-500'}`}>
              {formatCurrency(remaining)}
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-1">
            <div className="h-2.5 w-full rounded-full bg-warm-200">
              <div
                className="h-2.5 rounded-full bg-gold-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-warm-500 text-right">
              {progress.toFixed(0)}% spent
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
