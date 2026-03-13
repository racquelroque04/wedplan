import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2 } from 'lucide-react'
import type { Guest } from '@/types'

const rsvpBadgeVariant: Record<string, 'default' | 'secondary' | 'destructive'> = {
  confirmed: 'default',
  pending: 'secondary',
  declined: 'destructive',
}

const rsvpBadgeClass: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  declined: '',
}

interface GuestTableProps {
  guests: Guest[]
  onEdit: (guest: Guest) => void
  onDelete: (id: string) => void
}

export default function GuestTable({ guests, onEdit, onDelete }: GuestTableProps) {
  if (guests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <p className="text-muted-foreground">No guests yet. Add your first guest to get started.</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Side</TableHead>
          <TableHead>RSVP Status</TableHead>
          <TableHead>Plus One</TableHead>
          <TableHead>Meal</TableHead>
          <TableHead>Table</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {guests.map((guest) => (
          <TableRow key={guest.id}>
            <TableCell className="font-medium">{guest.name}</TableCell>
            <TableCell className="capitalize">{guest.side}</TableCell>
            <TableCell>
              <Badge
                variant={rsvpBadgeVariant[guest.rsvp_status]}
                className={rsvpBadgeClass[guest.rsvp_status]}
              >
                {guest.rsvp_status}
              </Badge>
            </TableCell>
            <TableCell>
              {guest.plus_one ? (guest.plus_one_name || 'Yes') : 'No'}
            </TableCell>
            <TableCell>{guest.meal_preference || '-'}</TableCell>
            <TableCell>{guest.table_number || '-'}</TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onEdit(guest)}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onDelete(guest.id)}
                >
                  <Trash2 className="size-3.5 text-destructive" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
