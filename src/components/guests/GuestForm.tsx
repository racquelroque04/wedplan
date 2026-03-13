import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import type { Guest } from '@/types'

const guestSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  side: z.enum(['bride', 'groom']),
  rsvp_status: z.enum(['pending', 'confirmed', 'declined']),
  plus_one: z.boolean(),
  plus_one_name: z.string().nullable(),
  meal_preference: z.string().nullable(),
  table_number: z.string().nullable(),
  phone: z.string().nullable(),
  notes: z.string().nullable(),
})

type GuestFormData = z.infer<typeof guestSchema>

interface GuestFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  guest?: Guest | null
  onSubmit: (data: GuestFormData) => void
}

const defaultValues: GuestFormData = {
  name: '',
  side: 'bride',
  rsvp_status: 'pending',
  plus_one: false,
  plus_one_name: null,
  meal_preference: null,
  table_number: null,
  phone: null,
  notes: null,
}

export default function GuestForm({ open, onOpenChange, guest, onSubmit }: GuestFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GuestFormData>({
    resolver: zodResolver(guestSchema),
    defaultValues,
  })

  const plusOne = watch('plus_one')

  useEffect(() => {
    if (open) {
      reset(
        guest
          ? {
              name: guest.name,
              side: guest.side,
              rsvp_status: guest.rsvp_status,
              plus_one: guest.plus_one,
              plus_one_name: guest.plus_one_name,
              meal_preference: guest.meal_preference,
              table_number: guest.table_number,
              phone: guest.phone,
              notes: guest.notes,
            }
          : defaultValues
      )
    }
  }, [open, guest, reset])

  const handleFormSubmit = (data: GuestFormData) => {
    if (!data.plus_one) data.plus_one_name = null
    onSubmit(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{guest ? 'Edit Guest' : 'Add Guest'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="name">Name *</Label>
            <Input id="name" {...register('name')} placeholder="Full name" />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label>Side</Label>
              <Controller
                control={control}
                name="side"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bride">Bride</SelectItem>
                      <SelectItem value="groom">Groom</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="grid gap-1.5">
              <Label>RSVP Status</Label>
              <Controller
                control={control}
                name="rsvp_status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="declined">Declined</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="plus_one"
              render={({ field }) => (
                <Checkbox
                  id="plus_one"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="plus_one" className="cursor-pointer">
              Plus one
            </Label>
          </div>

          {plusOne && (
            <div className="grid gap-1.5">
              <Label htmlFor="plus_one_name">Plus One Name</Label>
              <Input
                id="plus_one_name"
                {...register('plus_one_name')}
                placeholder="Guest's plus one"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="meal_preference">Meal Preference</Label>
              <Input
                id="meal_preference"
                {...register('meal_preference')}
                placeholder="e.g. Vegetarian"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="table_number">Table</Label>
              <Input
                id="table_number"
                {...register('table_number')}
                placeholder="e.g. 5"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" {...register('phone')} placeholder="Phone number" />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Any additional notes..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {guest ? 'Save Changes' : 'Add Guest'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
