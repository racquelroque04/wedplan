import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, Wallet } from 'lucide-react'
import type { BudgetItem } from '@/types'

interface BudgetTableProps {
  budgetItems: BudgetItem[]
  onEdit: (item: BudgetItem) => void
  onDelete: (id: string) => void
}

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function BudgetTable({ budgetItems, onEdit, onDelete }: BudgetTableProps) {
  if (budgetItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-warm-200 bg-white py-12">
        <Wallet className="mb-3 h-10 w-10 text-warm-300" />
        <p className="text-sm text-warm-500">No budget items yet. Start planning your budget.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-warm-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Planned</TableHead>
            <TableHead className="text-right">Actual</TableHead>
            <TableHead className="text-right">Difference</TableHead>
            <TableHead>Notes</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {budgetItems.map((item) => {
            const diff = item.planned_amount - item.actual_amount
            return (
              <TableRow key={item.id}>
                <TableCell className="capitalize font-medium text-warm-900">{item.category}</TableCell>
                <TableCell className="text-right">{formatter.format(item.planned_amount)}</TableCell>
                <TableCell className="text-right">{formatter.format(item.actual_amount)}</TableCell>
                <TableCell className={`text-right ${diff >= 0 ? 'text-sage-600' : 'text-destructive'}`}>
                  {formatter.format(diff)}
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-warm-500">{item.notes ?? '—'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(item)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
