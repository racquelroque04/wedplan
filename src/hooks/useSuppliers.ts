import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Supplier } from '@/types'
import { useWedding } from './useWedding'

export function useSuppliers() {
  const { wedding } = useWedding()
  const queryClient = useQueryClient()

  const suppliersQuery = useQuery({
    queryKey: ['suppliers', wedding?.id],
    queryFn: async () => {
      if (!wedding) return []
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('wedding_id', wedding.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Supplier[]
    },
    enabled: !!wedding,
  })

  const addSupplier = useMutation({
    mutationFn: async (input: Omit<Supplier, 'id' | 'wedding_id' | 'created_at' | 'balance'>) => {
      if (!wedding) throw new Error('No wedding')
      const balance = (input.price ?? 0) - (input.downpayment ?? 0)
      const { data, error } = await supabase
        .from('suppliers')
        .insert({ ...input, wedding_id: wedding.id, balance })
        .select()
        .single()
      if (error) throw error
      return data as Supplier
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers', wedding?.id] }),
  })

  const updateSupplier = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Supplier> & { id: string }) => {
      const balance =
        updates.price !== undefined || updates.downpayment !== undefined
          ? (updates.price ?? 0) - (updates.downpayment ?? 0)
          : undefined
      const payload = balance !== undefined ? { ...updates, balance } : updates
      const { data, error } = await supabase
        .from('suppliers')
        .update(payload)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Supplier
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers', wedding?.id] }),
  })

  const deleteSupplier = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('suppliers').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers', wedding?.id] }),
  })

  return {
    suppliers: suppliersQuery.data ?? [],
    isLoading: suppliersQuery.isLoading,
    addSupplier: addSupplier.mutateAsync,
    updateSupplier: updateSupplier.mutateAsync,
    deleteSupplier: deleteSupplier.mutateAsync,
  }
}
