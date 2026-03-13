import { useState } from 'react'
import { Plus, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useBudget } from '@/hooks/useBudget'
import BudgetTable from '@/components/budget/BudgetTable'
import BudgetChart from '@/components/budget/BudgetChart'
import BudgetForm from '@/components/budget/BudgetForm'
import type { BudgetItem } from '@/types'
import { toast } from 'sonner'

export default function Budget() {
  const {
    budgetItems, isLoading, totalPlanned, totalActual, remaining,
    addBudgetItem, updateBudgetItem, deleteBudgetItem,
  } = useBudget()
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null)

  const handleSubmit = async (data: Omit<BudgetItem, 'id' | 'wedding_id'>) => {
    try {
      if (editingItem) {
        await updateBudgetItem({ id: editingItem.id, ...data })
        toast.success('Budget item updated')
      } else {
        await addBudgetItem(data)
        toast.success('Budget item added')
      }
      setFormOpen(false)
      setEditingItem(null)
    } catch {
      toast.error('Something went wrong')
    }
  }

  const handleEdit = (item: BudgetItem) => {
    setEditingItem(item)
    setFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteBudgetItem(id)
      toast.success('Budget item deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center py-12 text-warm-500">Loading...</div>
  }

  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-warm-900">Budget</h1>
        <Button onClick={() => { setEditingItem(null); setFormOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-warm-500">Total Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-warm-900">{formatter.format(totalPlanned)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-warm-500">Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-primary-600">{formatter.format(totalActual)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-warm-500">
              <Wallet className="h-4 w-4" /> Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-semibold ${remaining >= 0 ? 'text-sage-600' : 'text-destructive'}`}>
              {formatter.format(remaining)}
            </p>
          </CardContent>
        </Card>
      </div>

      <BudgetChart budgetItems={budgetItems} />
      <BudgetTable budgetItems={budgetItems} onEdit={handleEdit} onDelete={handleDelete} />

      <BudgetForm
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingItem(null) }}
        budgetItem={editingItem}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
