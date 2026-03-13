import { useRef, useState } from 'react'
import { Upload, FileText, Image, Trash2, Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { useFiles } from '@/hooks/useFiles'
import type { FileRecord, LinkedEntityType } from '@/types'

interface FileUploadProps {
  linkedEntityType?: LinkedEntityType
  linkedEntityId?: string
}

const FILE_ICONS: Record<string, typeof FileText> = {
  'application/pdf': FileText,
  'image/jpeg': Image,
  'image/png': Image,
  'image/webp': Image,
}

function getFileIcon(type: string | null) {
  if (!type) return FileText
  return FILE_ICONS[type] ?? FileText
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileUpload({
  linkedEntityType,
  linkedEntityId,
}: FileUploadProps) {
  const { files, isLoading, uploadFile, isUploading, deleteFile, getDownloadUrl } =
    useFiles({ linkedEntityType, linkedEntityId })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = e.target.files
    if (!selectedFiles?.length) return

    for (const file of Array.from(selectedFiles)) {
      try {
        await uploadFile({
          file,
          linkedEntityType,
          linkedEntityId,
        })
        toast.success(`${file.name} uploaded`)
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : `Failed to upload ${file.name}`
        )
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleDelete(file: FileRecord) {
    setDeletingId(file.id)
    try {
      await deleteFile({ id: file.id, storage_path: file.storage_path })
      toast.success(`${file.name} deleted`)
    } catch {
      toast.error('Failed to delete file')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleDownload(file: FileRecord) {
    try {
      const url = await getDownloadUrl(file.storage_path)
      window.open(url, '_blank')
    } catch {
      toast.error('Failed to get download link')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-warm-700">Files</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? (
            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
          ) : (
            <Upload className="mr-1.5 size-3.5" />
          )}
          {isUploading ? 'Uploading...' : 'Upload'}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          onChange={handleFileSelect}
        />
      </div>

      {isLoading && (
        <p className="text-sm text-warm-500">Loading files...</p>
      )}

      {!isLoading && files.length === 0 && (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-warm-300 py-6 text-center">
          <FileText className="size-8 text-warm-300" />
          <p className="text-sm text-warm-500">No files uploaded yet</p>
        </div>
      )}

      {files.length > 0 && (
        <ul className="divide-y divide-warm-100 rounded-lg border border-warm-200">
          {files.map((file) => {
            const Icon = getFileIcon(file.type)
            return (
              <li
                key={file.id}
                className="flex items-center gap-3 px-3 py-2"
              >
                <Icon className="size-4 shrink-0 text-warm-500" />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {file.name}
                </span>
                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="size-7 p-0"
                    onClick={() => handleDownload(file)}
                  >
                    <Download className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="size-7 p-0 text-destructive hover:text-destructive"
                    disabled={deletingId === file.id}
                    onClick={() => handleDelete(file)}
                  >
                    {deletingId === file.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
