import { useState, useMemo } from 'react'
import { useGuests } from '@/hooks/useGuests'
import { useWedding } from '@/hooks/useWedding'
import { getPlanLimits } from '@/lib/plan-limits'
import GuestTable from '@/components/guests/GuestTable'
import GuestForm from '@/components/guests/GuestForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import type { Guest } from '@/types'

export default function Guests() {
  const { wedding } = useWedding()
  const { guests, isLoading, addGuest, updateGuest, deleteGuest } = useGuests()

  const [formOpen, setFormOpen] = useState(false)
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null)
  const [search, setSearch] = useState('')

  const isPremium = wedding?.is_premium ?? false
  const limits = getPlanLimits(isPremium)

  const filteredGuests = useMemo(() => {
    if (!search.trim()) return guests
    const query = search.toLowerCase()
    return guests.filter((g) => g.name.toLowerCase().includes(query))
  }, [guests, search])

  const handleAdd = () => {
    if (!isPremium && guests.length >= limits.maxGuests) {
      toast.error(`Guest limit reached. Upgrade to premium to add more than ${limits.maxGuests} guests.`)
      return
    }
    setEditingGuest(null)
    setFormOpen(true)
  }

  const handleEdit = (guest: Guest) => {
    setEditingGuest(guest)
    setFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteGuest(id)
      toast.success('Guest removed')
    } catch {
      toast.error('Failed to delete guest')
    }
  }

  const handleSubmit = async (data: Omit<Guest, 'id' | 'wedding_id' | 'created_at'>) => {
    try {
      if (editingGuest) {
        await updateGuest({ id: editingGuest.id, ...data })
        toast.success('Guest updated')
      } else {
        await addGuest(data)
        toast.success('Guest added')
      }
      setFormOpen(false)
    } catch {
      toast.error(editingGuest ? 'Failed to update guest' : 'Failed to add guest')
    }
  }

  const guestCountLabel = isPremium
    ? `${guests.length} guests`
    : `${guests.length} / ${limits.maxGuests} guests`

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-muted-foreground">Loading guests...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Guests</h1>
          <p className="text-sm text-muted-foreground">{guestCountLabel}</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="size-4" />
          Add Guest
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search guests..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <GuestTable
        guests={filteredGuests}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <GuestForm
        open={formOpen}
        onOpenChange={setFormOpen}
        guest={editingGuest}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
