import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/test-utils'
import { mockBudgetItems, mockWedding } from '@/test/mocks'
import Budget from './Budget'

const mockAddBudgetItem = vi.fn()
const mockUpdateBudgetItem = vi.fn()
const mockDeleteBudgetItem = vi.fn()

vi.mock('@/hooks/useBudget', () => ({
  useBudget: () => ({
    budgetItems: mockBudgetItems,
    isLoading: false,
    totalPlanned: 8000,
    totalActual: 1000,
    remaining: 7000,
    addBudgetItem: mockAddBudgetItem,
    updateBudgetItem: mockUpdateBudgetItem,
    deleteBudgetItem: mockDeleteBudgetItem,
  }),
}))

vi.mock('@/hooks/useWedding', () => ({
  useWedding: () => ({ wedding: mockWedding }),
}))

describe('Budget page', () => {
  it('renders page heading', () => {
    renderWithProviders(<Budget />)
    expect(screen.getByText('Budget')).toBeInTheDocument()
  })

  it('renders Add Item button', () => {
    renderWithProviders(<Budget />)
    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument()
  })

  it('displays summary cards with formatted amounts', () => {
    renderWithProviders(<Budget />)
    expect(screen.getByText('Total Budget')).toBeInTheDocument()
    expect(screen.getByText('$8,000.00')).toBeInTheDocument()
  })

  it('displays spent amount', () => {
    renderWithProviders(<Budget />)
    expect(screen.getByText('Spent')).toBeInTheDocument()
    const spentCard = screen.getByText('Spent').closest('[data-slot="card"]')!
    expect(spentCard).toHaveTextContent('$1,000.00')
  })

  it('displays remaining amount', () => {
    renderWithProviders(<Budget />)
    expect(screen.getByText('Remaining')).toBeInTheDocument()
    expect(screen.getByText('$7,000.00')).toBeInTheDocument()
  })

  it('shows budget item categories in the table', () => {
    renderWithProviders(<Budget />)
    expect(screen.getAllByText('venue').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('catering').length).toBeGreaterThanOrEqual(1)
  })
})
