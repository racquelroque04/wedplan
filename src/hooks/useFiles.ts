import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useWedding } from '@/hooks/useWedding'
import type { FileRecord, LinkedEntityType } from '@/types'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

interface UseFilesOptions {
  linkedEntityType?: LinkedEntityType
  linkedEntityId?: string
}

export function useFiles(options?: UseFilesOptions) {
  const { wedding } = useWedding()
  const queryClient = useQueryClient()
  const { linkedEntityType, linkedEntityId } = options ?? {}

  const filesQuery = useQuery({
    queryKey: ['files', wedding?.id, linkedEntityType, linkedEntityId],
    queryFn: async () => {
      if (!wedding) return []
      let query = supabase
        .from('files')
        .select('*')
        .eq('wedding_id', wedding.id)
        .order('created_at', { ascending: false })

      if (linkedEntityType) {
        query = query.eq('linked_entity_type', linkedEntityType)
      }
      if (linkedEntityId) {
        query = query.eq('linked_entity_id', linkedEntityId)
      }

      const { data, error } = await query
      if (error) throw error
      return data as FileRecord[]
    },
    enabled: !!wedding?.id,
  })

  const uploadFile = useMutation({
    mutationFn: async (input: {
      file: File
      linkedEntityType?: LinkedEntityType
      linkedEntityId?: string
    }) => {
      if (!wedding) throw new Error('No wedding found')
      if (input.file.size > MAX_FILE_SIZE) {
        throw new Error('File size must be under 10MB')
      }

      const storagePath = `${wedding.id}/${Date.now()}-${input.file.name}`

      const { error: uploadError } = await supabase.storage
        .from('files')
        .upload(storagePath, input.file)
      if (uploadError) throw uploadError

      const { data, error } = await supabase
        .from('files')
        .insert({
          wedding_id: wedding.id,
          name: input.file.name,
          storage_path: storagePath,
          type: input.file.type || null,
          linked_entity_type: input.linkedEntityType ?? 'general',
          linked_entity_id: input.linkedEntityId ?? null,
        })
        .select()
        .single()
      if (error) throw error
      return data as FileRecord
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', wedding?.id] })
    },
  })

  const deleteFile = useMutation({
    mutationFn: async (file: { id: string; storage_path: string }) => {
      const { error: storageError } = await supabase.storage
        .from('files')
        .remove([file.storage_path])
      if (storageError) throw storageError

      const { error } = await supabase
        .from('files')
        .delete()
        .eq('id', file.id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', wedding?.id] })
    },
  })

  async function getDownloadUrl(storagePath: string) {
    const { data, error } = await supabase.storage
      .from('files')
      .createSignedUrl(storagePath, 3600)
    if (error) throw error
    return data.signedUrl
  }

  return {
    files: filesQuery.data ?? [],
    isLoading: filesQuery.isLoading,
    uploadFile: uploadFile.mutateAsync,
    isUploading: uploadFile.isPending,
    deleteFile: deleteFile.mutateAsync,
    getDownloadUrl,
  }
}
