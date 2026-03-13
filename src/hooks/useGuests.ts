import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useWedding } from '@/hooks/useWedding'
import type { Guest } from '@/types'

export function useGuests() {
  const { wedding } = useWedding()
  const queryClient = useQueryClient()

  const guestsQuery = useQuery({
    queryKey: ['guests', wedding?.id],
    queryFn: async () => {
      if (!wedding) return []
      const { data, error } = await supabase
        .from('guests')
        .select('*')
        .eq('wedding_id', wedding.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Guest[]
    },
    enabled: !!wedding?.id,
  })

  const addGuest = useMutation({
    mutationFn: async (input: Omit<Guest, 'id' | 'wedding_id' | 'created_at'>) => {
      if (!wedding) throw new Error('No wedding found')
      const { data, error } = await supabase
        .from('guests')
        .insert({ ...input, wedding_id: wedding.id })
        .select()
        .single()
      if (error) throw error
      return data as Guest
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests', wedding?.id] })
    },
  })

  const updateGuest = useMutation({
    mutationFn: async ({ id, ...input }: Partial<Guest> & { id: string }) => {
      const { data, error } = await supabase
        .from('guests')
        .update(input)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Guest
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests', wedding?.id] })
    },
  })

  const deleteGuest = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('guests')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests', wedding?.id] })
    },
  })

  return {
    guests: guestsQuery.data ?? [],
    isLoading: guestsQuery.isLoading,
    addGuest: addGuest.mutateAsync,
    updateGuest: updateGuest.mutateAsync,
    deleteGuest: deleteGuest.mutateAsync,
  }
}
