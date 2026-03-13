import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/test-utils'
import { mockSuppliers, mockWedding } from '@/test/mocks'
import Suppliers from './Suppliers'

const mockAddSupplier = vi.fn()
const mockUpdateSupplier = vi.fn()
const mockDeleteSupplier = vi.fn()

vi.mock('@/hooks/useSuppliers', () => ({
  useSuppliers: () => ({
    suppliers: mockSuppliers,
    isLoading: false,
    addSupplier: mockAddSupplier,
    updateSupplier: mockUpdateSupplier,
    deleteSupplier: mockDeleteSupplier,
  }),
}))

vi.mock('@/hooks/useWedding', () => ({
  useWedding: () => ({ wedding: mockWedding }),
}))

vi.mock('@/lib/supabase', () => ({
  supabase: {},
}))

describe('Suppliers page', () => {
  it('renders page heading', () => {
    renderWithProviders(<Suppliers />)
    expect(screen.getByText('Suppliers')).toBeInTheDocument()
  })

  it('shows supplier count', () => {
    renderWithProviders(<Suppliers />)
    expect(screen.getByText('2 suppliers')).toBeInTheDocument()
  })

  it('renders Add Supplier button', () => {
    renderWithProviders(<Suppliers />)
    expect(screen.getByRole('button', { name: /add supplier/i })).toBeInTheDocument()
  })

  it('displays supplier names in the table', () => {
    renderWithProviders(<Suppliers />)
    expect(screen.getByText('Grand Venue')).toBeInTheDocument()
    expect(screen.getByText('Pro Photos')).toBeInTheDocument()
  })

  it('shows supplier categories', () => {
    renderWithProviders(<Suppliers />)
    expect(screen.getByText('venue')).toBeInTheDocument()
    expect(screen.getByText('photography')).toBeInTheDocument()
  })

  it('shows supplier statuses', () => {
    renderWithProviders(<Suppliers />)
    expect(screen.getByText('booked')).toBeInTheDocument()
    expect(screen.getByText('contacted')).toBeInTheDocument()
  })
})
