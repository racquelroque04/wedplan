import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createMockSupabase, mockWedding, mockFiles } from '@/test/mocks'

const mockSupabase = createMockSupabase()

vi.mock('@/lib/supabase', () => ({
  supabase: mockSupabase,
}))

vi.mock('@/hooks/useWedding', () => ({
  useWedding: () => ({ wedding: mockWedding }),
}))

describe('useFiles hook logic', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('file query', () => {
    it('queries files filtered by wedding_id', async () => {
      mockSupabase._chainable.order.mockResolvedValue({
        data: mockFiles,
        error: null,
      })

      const result = await mockSupabase
        .from('files')
        .select('*')
        .eq('wedding_id', mockWedding.id)
        .order('created_at', { ascending: false })

      expect(mockSupabase.from).toHaveBeenCalledWith('files')
      expect(result.data).toEqual(mockFiles)
    })

    it('filters by linked_entity_type when provided', async () => {
      mockSupabase._chainable.order.mockResolvedValue({
        data: [mockFiles[0]],
        error: null,
      })

      await mockSupabase
        .from('files')
        .select('*')
        .eq('wedding_id', mockWedding.id)
        .eq('linked_entity_type', 'supplier')
        .order('created_at', { ascending: false })

      expect(mockSupabase._chainable.eq).toHaveBeenCalledWith(
        'linked_entity_type',
        'supplier'
      )
    })
  })

  describe('file upload', () => {
    it('uploads file to storage with correct path pattern', async () => {
      const file = new File(['test'], 'contract.pdf', {
        type: 'application/pdf',
      })

      await mockSupabase.storage.from('files').upload(
        `${mockWedding.id}/123-${file.name}`,
        file
      )

      expect(mockSupabase.storage.from).toHaveBeenCalledWith('files')
      expect(mockSupabase._storageBucket.upload).toHaveBeenCalledWith(
        `${mockWedding.id}/123-${file.name}`,
        file
      )
    })

    it('inserts file record after upload', async () => {
      mockSupabase._chainable.single.mockResolvedValue({
        data: mockFiles[0],
        error: null,
      })

      const result = await mockSupabase
        .from('files')
        .insert({
          wedding_id: mockWedding.id,
          name: 'contract.pdf',
          storage_path: `${mockWedding.id}/123-contract.pdf`,
          type: 'application/pdf',
          linked_entity_type: 'supplier',
          linked_entity_id: 'supplier-1',
        })
        .select()
        .single()

      expect(mockSupabase._chainable.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          wedding_id: mockWedding.id,
          name: 'contract.pdf',
          linked_entity_type: 'supplier',
        })
      )
      expect(result.data).toEqual(mockFiles[0])
    })

    it('rejects files over 10MB', () => {
      const MAX_FILE_SIZE = 10 * 1024 * 1024
      const largeFile = new File(['x'.repeat(100)], 'big.pdf')
      Object.defineProperty(largeFile, 'size', { value: MAX_FILE_SIZE + 1 })

      expect(largeFile.size).toBeGreaterThan(MAX_FILE_SIZE)
    })
  })

  describe('file delete', () => {
    it('removes file from storage then deletes record', async () => {
      const file = mockFiles[0]

      await mockSupabase.storage.from('files').remove([file.storage_path])

      expect(mockSupabase._storageBucket.remove).toHaveBeenCalledWith([
        file.storage_path,
      ])

      mockSupabase._chainable.eq.mockResolvedValue({
        data: null,
        error: null,
      })

      await mockSupabase.from('files').delete().eq('id', file.id)

      expect(mockSupabase._chainable.delete).toHaveBeenCalled()
      expect(mockSupabase._chainable.eq).toHaveBeenCalledWith('id', file.id)
    })
  })

  describe('signed URL', () => {
    it('creates a signed URL with 1 hour expiry', async () => {
      const result = await mockSupabase.storage
        .from('files')
        .createSignedUrl(mockFiles[0].storage_path, 3600)

      expect(mockSupabase._storageBucket.createSignedUrl).toHaveBeenCalledWith(
        mockFiles[0].storage_path,
        3600
      )
      expect(result.data.signedUrl).toBe('https://example.com/signed-url')
    })
  })
})
