import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSuppliers } from '@/hooks/useSuppliers'
import SupplierTable from '@/components/suppliers/SupplierTable'
import SupplierForm from '@/components/suppliers/SupplierForm'
import type { Supplier } from '@/types'
import { toast } from 'sonner'

export default function Suppliers() {
  const { suppliers, isLoading, addSupplier, updateSupplier, deleteSupplier } = useSuppliers()
  const [formOpen, setFormOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)

  const handleSubmit = async (data: Omit<Supplier, 'id' | 'wedding_id' | 'created_at' | 'balance'>) => {
    try {
      if (editingSupplier) {
        await updateSupplier({ id: editingSupplier.id, ...data })
        toast.success('Supplier updated')
      } else {
        await addSupplier(data)
        toast.success('Supplier added')
      }
      setFormOpen(false)
      setEditingSupplier(null)
    } catch {
      toast.error('Something went wrong')
    }
  }

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier)
    setFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteSupplier(id)
      toast.success('Supplier deleted')
    } catch {
      toast.error('Failed to delete supplier')
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center py-12 text-warm-500">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-warm-900">Suppliers</h1>
          <p className="text-sm text-warm-500">{suppliers.length} suppliers</p>
        </div>
        <Button onClick={() => { setEditingSupplier(null); setFormOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" />
          Add Supplier
        </Button>
      </div>

      <SupplierTable suppliers={suppliers} onEdit={handleEdit} onDelete={handleDelete} />

      <SupplierForm
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingSupplier(null) }}
        supplier={editingSupplier}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
