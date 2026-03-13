import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { BudgetItem } from '@/types'

interface BudgetChartProps {
  budgetItems: BudgetItem[]
}

const COLORS = [
  'bg-primary-500', 'bg-accent-500', 'bg-sage-500', 'bg-gold-500',
  'bg-primary-600', 'bg-accent-600', 'bg-sage-600', 'bg-gold-600',
  'bg-primary-700', 'bg-accent-400', 'bg-sage-400', 'bg-gold-400',
  'bg-warm-500',
]

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function BudgetChart({ budgetItems }: BudgetChartProps) {
  if (budgetItems.length === 0) return null

  const totalPlanned = budgetItems.reduce((sum, item) => sum + item.planned_amount, 0)
  if (totalPlanned === 0) return null

  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-warm-500">Budget Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex h-4 overflow-hidden rounded-full bg-warm-100">
          {budgetItems.map((item, i) => {
            const pct = (item.planned_amount / totalPlanned) * 100
            if (pct < 1) return null
            return (
              <div
                key={item.id}
                className={`${COLORS[i % COLORS.length]} transition-all`}
                style={{ width: `${pct}%` }}
                title={`${item.category}: ${formatter.format(item.planned_amount)}`}
              />
            )
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          {budgetItems.map((item, i) => (
            <div key={item.id} className="flex items-center gap-1.5 text-xs text-warm-700">
              <div className={`h-2.5 w-2.5 rounded-full ${COLORS[i % COLORS.length]}`} />
              <span className="capitalize">{item.category}</span>
              <span className="text-warm-500">{formatter.format(item.planned_amount)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
