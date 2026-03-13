import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { BudgetItem } from '@/types'
import { useWedding } from './useWedding'

export function useBudget() {
  const { wedding } = useWedding()
  const queryClient = useQueryClient()

  const budgetQuery = useQuery({
    queryKey: ['budget', wedding?.id],
    queryFn: async () => {
      if (!wedding) return []
      const { data, error } = await supabase
        .from('budget_items')
        .select('*')
        .eq('wedding_id', wedding.id)
        .order('category')
      if (error) throw error
      return data as BudgetItem[]
    },
    enabled: !!wedding,
  })

  const addBudgetItem = useMutation({
    mutationFn: async (input: Omit<BudgetItem, 'id' | 'wedding_id'>) => {
      if (!wedding) throw new Error('No wedding')
      const { data, error } = await supabase
        .from('budget_items')
        .insert({ ...input, wedding_id: wedding.id })
        .select()
        .single()
      if (error) throw error
      return data as BudgetItem
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['budget', wedding?.id] }),
  })

  const updateBudgetItem = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<BudgetItem> & { id: string }) => {
      const { data, error } = await supabase
        .from('budget_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as BudgetItem
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['budget', wedding?.id] }),
  })

  const deleteBudgetItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('budget_items').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['budget', wedding?.id] }),
  })

  const budgetItems = budgetQuery.data ?? []
  const totalPlanned = budgetItems.reduce((sum, item) => sum + item.planned_amount, 0)
  const totalActual = budgetItems.reduce((sum, item) => sum + item.actual_amount, 0)
  const remaining = totalPlanned - totalActual

  return {
    budgetItems,
    isLoading: budgetQuery.isLoading,
    totalPlanned,
    totalActual,
    remaining,
    addBudgetItem: addBudgetItem.mutateAsync,
    updateBudgetItem: updateBudgetItem.mutateAsync,
    deleteBudgetItem: deleteBudgetItem.mutateAsync,
  }
}
