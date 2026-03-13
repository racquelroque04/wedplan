import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import type { BudgetCategory, BudgetItem } from '@/types'

const categories: BudgetCategory[] = [
  'venue', 'catering', 'photography', 'videography', 'attire',
  'flowers', 'music', 'transportation', 'decorations', 'cake',
  'stationery', 'makeup', 'other',
]

interface FormValues {
  category: string
  planned_amount: number
  actual_amount: number
  notes: string | null
}

const schema = z.object({
  category: z.string().min(1),
  planned_amount: z.coerce.number().min(0, 'Must be 0 or more'),
  actual_amount: z.coerce.number().min(0, 'Must be 0 or more'),
  notes: z.string().nullable().optional(),
})

interface BudgetFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  budgetItem?: BudgetItem | null
  onSubmit: (data: Omit<BudgetItem, 'id' | 'wedding_id'>) => void
}

export default function BudgetForm({ open, onOpenChange, budgetItem, onSubmit }: BudgetFormProps) {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: { category: 'venue', planned_amount: 0, actual_amount: 0, notes: null },
  })

  useEffect(() => {
    if (budgetItem) {
      reset({
        category: budgetItem.category,
        planned_amount: budgetItem.planned_amount,
        actual_amount: budgetItem.actual_amount,
        notes: budgetItem.notes,
      })
    } else {
      reset({ category: 'venue', planned_amount: 0, actual_amount: 0, notes: null })
    }
  }, [budgetItem, reset])

  const onFormSubmit = (data: FormValues) => {
    onSubmit(data as Omit<BudgetItem, 'id' | 'wedding_id'>)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{budgetItem ? 'Edit Budget Item' : 'Add Budget Item'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <Label>Category</Label>
            <Select defaultValue={budgetItem?.category ?? 'venue'} onValueChange={(v) => v && setValue('category', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="planned_amount">Planned Amount</Label>
              <Input id="planned_amount" type="number" step="0.01" {...register('planned_amount')} />
              {errors.planned_amount && <p className="mt-1 text-xs text-destructive">{errors.planned_amount.message}</p>}
            </div>
            <div>
              <Label htmlFor="actual_amount">Actual Amount</Label>
              <Input id="actual_amount" type="number" step="0.01" {...register('actual_amount')} />
              {errors.actual_amount && <p className="mt-1 text-xs text-destructive">{errors.actual_amount.message}</p>}
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register('notes')} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{budgetItem ? 'Save' : 'Add Item'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
