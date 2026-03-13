import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Wedding } from '@/types'
import { useAuth } from './useAuth'

export function useWedding() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const weddingQuery = useQuery({
    queryKey: ['wedding', user?.id],
    queryFn: async () => {
      if (!user) return null
      const { data, error } = await supabase
        .from('wedding_members')
        .select('wedding_id')
        .eq('user_id', user.id)
        .limit(1)
        .single()
      if (error) throw error

      const { data: wedding, error: weddingError } = await supabase
        .from('weddings')
        .select('*')
        .eq('id', data.wedding_id)
        .single()
      if (weddingError) throw weddingError
      return wedding as Wedding
    },
    enabled: !!user,
  })

  const createWedding = useMutation({
    mutationFn: async (input: {
      name: string
      wedding_date: string
      location?: string
    }) => {
      if (!user) throw new Error('Not authenticated')

      const slug = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

      const { data: wedding, error } = await supabase
        .from('weddings')
        .insert({
          name: input.name,
          wedding_date: input.wedding_date,
          location: input.location ?? null,
          slug,
          owner_id: user.id,
          is_premium: false,
        })
        .select()
        .single()
      if (error) throw error

      const { error: memberError } = await supabase
        .from('wedding_members')
        .insert({
          wedding_id: wedding.id,
          user_id: user.id,
          role: 'admin',
        })
      if (memberError) throw memberError

      return wedding as Wedding
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wedding', user?.id] })
    },
  })

  return {
    wedding: weddingQuery.data ?? null,
    isLoading: weddingQuery.isLoading,
    error: weddingQuery.error,
    createWedding: createWedding.mutateAsync,
    isCreating: createWedding.isPending,
  }
}
