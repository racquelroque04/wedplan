import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import PlanGate from '@/components/layout/PlanGate'
import FileUpload from '@/components/suppliers/FileUpload'
import type { Supplier, SupplierCategory, SupplierStatus } from '@/types'

const categories: SupplierCategory[] = [
  'venue', 'catering', 'photography', 'videography', 'attire',
  'flowers', 'music', 'transportation', 'decorations', 'cake',
  'stationery', 'makeup', 'other',
]

const statuses: SupplierStatus[] = ['contacted', 'booked', 'confirmed', 'paid']

interface FormValues {
  name: string
  category: string
  contact_person: string | null
  phone: string | null
  price: number | null
  downpayment: number | null
  status: string
  notes: string | null
}

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  category: z.string().min(1, 'Category is required'),
  contact_person: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  price: z.coerce.number().min(0).nullable().optional(),
  downpayment: z.coerce.number().min(0).nullable().optional(),
  status: z.string().min(1),
  notes: z.string().nullable().optional(),
})

interface SupplierFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  supplier?: Supplier | null
  onSubmit: (data: Omit<Supplier, 'id' | 'wedding_id' | 'created_at' | 'balance'>) => void
}

export default function SupplierForm({ open, onOpenChange, supplier, onSubmit }: SupplierFormProps) {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: {
      name: '', category: 'venue', status: 'contacted',
      contact_person: null, phone: null, price: null, downpayment: null, notes: null,
    },
  })

  useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.name,
        category: supplier.category,
        contact_person: supplier.contact_person,
        phone: supplier.phone,
        price: supplier.price,
        downpayment: supplier.downpayment,
        status: supplier.status,
        notes: supplier.notes,
      })
    } else {
      reset({
        name: '', category: 'venue', status: 'contacted',
        contact_person: null, phone: null, price: null, downpayment: null, notes: null,
      })
    }
  }, [supplier, reset])

  const onFormSubmit = (data: FormValues) => {
    onSubmit(data as Omit<Supplier, 'id' | 'wedding_id' | 'created_at' | 'balance'>)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{supplier ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input id="name" {...register('name')} />
            {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Category *</Label>
              <Select defaultValue={supplier?.category ?? 'venue'} onValueChange={(v) => v && setValue('category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status *</Label>
              <Select defaultValue={supplier?.status ?? 'contacted'} onValueChange={(v) => v && setValue('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contact_person">Contact Person</Label>
              <Input id="contact_person" {...register('contact_person')} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register('phone')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Total Price</Label>
              <Input id="price" type="number" step="0.01" {...register('price')} />
            </div>
            <div>
              <Label htmlFor="downpayment">Downpayment Paid</Label>
              <Input id="downpayment" type="number" step="0.01" {...register('downpayment')} />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register('notes')} />
          </div>
          {supplier && (
            <PlanGate feature="File Uploads">
              <FileUpload linkedEntityType="supplier" linkedEntityId={supplier.id} />
            </PlanGate>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{supplier ? 'Save' : 'Add Supplier'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
