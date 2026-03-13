import { vi } from 'vitest'
import type { User, Session } from '@supabase/supabase-js'

export const mockUser: User = {
  id: 'test-user-id',
  email: 'test@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: { full_name: 'Test User' },
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  identities: [],
  factors: [],
}

export const mockSession: Session = {
  access_token: 'test-token',
  refresh_token: 'test-refresh',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: mockUser,
}

export const mockWedding = {
  id: 'wedding-123',
  name: 'Test Wedding',
  wedding_date: '2026-12-25',
  location: 'Test Venue',
  budget: null,
  slug: 'test-wedding',
  theme: null,
  owner_id: 'test-user-id',
  is_premium: false,
  created_at: '2026-01-01T00:00:00Z',
}

export const mockGuests = [
  {
    id: 'guest-1',
    wedding_id: 'wedding-123',
    name: 'Alice Smith',
    side: 'bride',
    rsvp_status: 'confirmed',
    plus_one: false,
    plus_one_name: null,
    meal_preference: 'vegetarian',
    table_number: '1',
    phone: null,
    notes: null,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'guest-2',
    wedding_id: 'wedding-123',
    name: 'Bob Jones',
    side: 'groom',
    rsvp_status: 'pending',
    plus_one: true,
    plus_one_name: 'Carol Jones',
    meal_preference: null,
    table_number: null,
    phone: null,
    notes: null,
    created_at: '2026-01-02T00:00:00Z',
  },
]

export const mockSuppliers = [
  {
    id: 'supplier-1',
    wedding_id: 'wedding-123',
    name: 'Grand Venue',
    category: 'venue',
    contact_person: 'Jane Doe',
    phone: '555-0100',
    price: 5000,
    downpayment: 1000,
    balance: 4000,
    status: 'booked',
    notes: null,
    created_at: '2026-01-10T00:00:00Z',
  },
  {
    id: 'supplier-2',
    wedding_id: 'wedding-123',
    name: 'Pro Photos',
    category: 'photography',
    contact_person: null,
    phone: null,
    price: 2000,
    downpayment: null,
    balance: 2000,
    status: 'contacted',
    notes: 'Waiting for quote',
    created_at: '2026-01-11T00:00:00Z',
  },
]

export const mockBudgetItems = [
  {
    id: 'budget-1',
    wedding_id: 'wedding-123',
    category: 'venue',
    planned_amount: 5000,
    actual_amount: 1000,
    notes: null,
  },
  {
    id: 'budget-2',
    wedding_id: 'wedding-123',
    category: 'catering',
    planned_amount: 3000,
    actual_amount: 0,
    notes: 'Still deciding',
  },
]

export const mockTasks = [
  {
    id: 'task-1',
    wedding_id: 'wedding-123',
    title: 'Book venue',
    due_date: '2026-06-01',
    status: 'done',
    assigned_to: null,
    is_auto_generated: true,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'task-2',
    wedding_id: 'wedding-123',
    title: 'Choose photographer',
    due_date: '2026-08-15',
    status: 'todo',
    assigned_to: 'Partner',
    is_auto_generated: true,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'task-3',
    wedding_id: 'wedding-123',
    title: 'Send invitations',
    due_date: '2026-10-01',
    status: 'in_progress',
    assigned_to: null,
    is_auto_generated: false,
    created_at: '2026-01-02T00:00:00Z',
  },
]

export const mockFiles = [
  {
    id: 'file-1',
    wedding_id: 'wedding-123',
    name: 'venue-contract.pdf',
    storage_path: 'wedding-123/1700000000-venue-contract.pdf',
    type: 'application/pdf',
    linked_entity_type: 'supplier',
    linked_entity_id: 'supplier-1',
    created_at: '2026-01-15T00:00:00Z',
  },
  {
    id: 'file-2',
    wedding_id: 'wedding-123',
    name: 'engagement-photo.jpg',
    storage_path: 'wedding-123/1700000001-engagement-photo.jpg',
    type: 'image/jpeg',
    linked_entity_type: 'general',
    linked_entity_id: null,
    created_at: '2026-01-16T00:00:00Z',
  },
]

export function createMockSupabase() {
  const chainable = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
  }

  const storageBucket = {
    upload: vi.fn().mockResolvedValue({ data: { path: 'wedding-123/file.pdf' }, error: null }),
    remove: vi.fn().mockResolvedValue({ data: null, error: null }),
    createSignedUrl: vi.fn().mockResolvedValue({ data: { signedUrl: 'https://example.com/signed-url' }, error: null }),
  }

  return {
    from: vi.fn(() => chainable),
    storage: {
      from: vi.fn(() => storageBucket),
    },
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      signUp: vi.fn().mockResolvedValue({ data: { user: mockUser, session: mockSession }, error: null }),
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user: mockUser, session: mockSession }, error: null }),
      signInWithOAuth: vi.fn().mockResolvedValue({ data: { provider: 'google', url: 'https://google.com' }, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
    _chainable: chainable,
    _storageBucket: storageBucket,
  }
}
