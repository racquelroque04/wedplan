import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Task } from '@/types'
import { useWedding } from './useWedding'

export function useTasks() {
  const { wedding } = useWedding()
  const queryClient = useQueryClient()

  const tasksQuery = useQuery({
    queryKey: ['tasks', wedding?.id],
    queryFn: async () => {
      if (!wedding) return []
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('wedding_id', wedding.id)
        .order('due_date', { ascending: true })
      if (error) throw error
      return data as Task[]
    },
    enabled: !!wedding,
  })

  const addTask = useMutation({
    mutationFn: async (input: Omit<Task, 'id' | 'wedding_id' | 'created_at'>) => {
      if (!wedding) throw new Error('No wedding')
      const { data, error } = await supabase
        .from('tasks')
        .insert({ ...input, wedding_id: wedding.id })
        .select()
        .single()
      if (error) throw error
      return data as Task
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks', wedding?.id] }),
  })

  const updateTask = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Task> & { id: string }) => {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Task
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks', wedding?.id] }),
  })

  const deleteTask = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks', wedding?.id] }),
  })

  return {
    tasks: tasksQuery.data ?? [],
    isLoading: tasksQuery.isLoading,
    addTask: addTask.mutateAsync,
    updateTask: updateTask.mutateAsync,
    deleteTask: deleteTask.mutateAsync,
  }
}
