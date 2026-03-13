import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, Store } from 'lucide-react'
import type { Supplier, SupplierStatus } from '@/types'

const statusStyles: Record<SupplierStatus, string> = {
  contacted: 'bg-warm-100 text-warm-700',
  booked: 'bg-gold-400/20 text-gold-600',
  confirmed: 'bg-sage-400/20 text-sage-600',
  paid: 'bg-primary/10 text-primary-700',
}

interface SupplierTableProps {
  suppliers: Supplier[]
  onEdit: (supplier: Supplier) => void
  onDelete: (id: string) => void
}

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function SupplierTable({ suppliers, onEdit, onDelete }: SupplierTableProps) {
  if (suppliers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-warm-200 bg-white py-12">
        <Store className="mb-3 h-10 w-10 text-warm-300" />
        <p className="text-sm text-warm-500">No suppliers yet. Add your first vendor to get started.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-warm-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Paid</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers.map((supplier) => (
            <TableRow key={supplier.id}>
              <TableCell className="font-medium text-warm-900">{supplier.name}</TableCell>
              <TableCell className="capitalize text-warm-700">{supplier.category}</TableCell>
              <TableCell>
                <Badge className={statusStyles[supplier.status]}>{supplier.status}</Badge>
              </TableCell>
              <TableCell className="text-right">{supplier.price ? formatter.format(supplier.price) : '—'}</TableCell>
              <TableCell className="text-right">{supplier.downpayment ? formatter.format(supplier.downpayment) : '—'}</TableCell>
              <TableCell className="text-right">{supplier.balance ? formatter.format(supplier.balance) : '—'}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(supplier)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(supplier.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
