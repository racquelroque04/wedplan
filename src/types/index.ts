export type RsvpStatus = 'pending' | 'confirmed' | 'declined'
export type GuestSide = 'bride' | 'groom'
export type SupplierStatus = 'contacted' | 'booked' | 'confirmed' | 'paid'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type MemberRole = 'admin' | 'partner' | 'coordinator'
export type LinkedEntityType = 'supplier' | 'general'

export type SupplierCategory =
  | 'venue'
  | 'catering'
  | 'photography'
  | 'videography'
  | 'attire'
  | 'flowers'
  | 'music'
  | 'transportation'
  | 'decorations'
  | 'cake'
  | 'stationery'
  | 'makeup'
  | 'other'

export type BudgetCategory =
  | 'venue'
  | 'catering'
  | 'photography'
  | 'videography'
  | 'attire'
  | 'flowers'
  | 'music'
  | 'transportation'
  | 'decorations'
  | 'cake'
  | 'stationery'
  | 'makeup'
  | 'other'

export interface Profile {
  id: string
  full_name: string
  avatar_url: string | null
  created_at: string
}

export interface Wedding {
  id: string
  name: string
  wedding_date: string
  location: string | null
  budget: number | null
  slug: string
  theme: string | null
  owner_id: string
  is_premium: boolean
  created_at: string
}

export interface WeddingMember {
  id: string
  wedding_id: string
  user_id: string
  role: MemberRole
}

export interface Guest {
  id: string
  wedding_id: string
  name: string
  side: GuestSide
  rsvp_status: RsvpStatus
  plus_one: boolean
  plus_one_name: string | null
  meal_preference: string | null
  table_number: string | null
  phone: string | null
  notes: string | null
  created_at: string
}

export interface Supplier {
  id: string
  wedding_id: string
  name: string
  category: SupplierCategory
  contact_person: string | null
  phone: string | null
  price: number | null
  downpayment: number | null
  balance: number | null
  status: SupplierStatus
  notes: string | null
  created_at: string
}

export interface BudgetItem {
  id: string
  wedding_id: string
  category: BudgetCategory
  planned_amount: number
  actual_amount: number
  notes: string | null
}

export interface Task {
  id: string
  wedding_id: string
  title: string
  due_date: string | null
  status: TaskStatus
  assigned_to: string | null
  is_auto_generated: boolean
  created_at: string
}

export interface FileRecord {
  id: string
  wedding_id: string
  name: string
  storage_path: string
  type: string | null
  linked_entity_type: LinkedEntityType
  linked_entity_id: string | null
  created_at: string
}

export interface AuditLog {
  id: string
  wedding_id: string
  user_id: string | null
  action: string
  entity_type: string
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}
