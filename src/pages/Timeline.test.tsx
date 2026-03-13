import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/test-utils'
import { mockTasks, mockWedding } from '@/test/mocks'
import Timeline from './Timeline'

const mockAddTask = vi.fn()
const mockUpdateTask = vi.fn()
const mockDeleteTask = vi.fn()

vi.mock('@/hooks/useTasks', () => ({
  useTasks: () => ({
    tasks: mockTasks,
    isLoading: false,
    addTask: mockAddTask,
    updateTask: mockUpdateTask,
    deleteTask: mockDeleteTask,
  }),
}))

vi.mock('@/hooks/useWedding', () => ({
  useWedding: () => ({ wedding: mockWedding }),
}))

describe('Timeline page', () => {
  it('renders page heading', () => {
    renderWithProviders(<Timeline />)
    expect(screen.getByText('Timeline')).toBeInTheDocument()
  })

  it('shows completion count', () => {
    renderWithProviders(<Timeline />)
    expect(screen.getByText('1 of 3 tasks completed')).toBeInTheDocument()
  })

  it('renders Add Task button', () => {
    renderWithProviders(<Timeline />)
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
  })

  it('displays task titles', () => {
    renderWithProviders(<Timeline />)
    expect(screen.getByText('Book venue')).toBeInTheDocument()
    expect(screen.getByText('Choose photographer')).toBeInTheDocument()
    expect(screen.getByText('Send invitations')).toBeInTheDocument()
  })

  it('shows assigned person badge', () => {
    renderWithProviders(<Timeline />)
    expect(screen.getByText('Partner')).toBeInTheDocument()
  })

  it('renders edit buttons for each task', () => {
    renderWithProviders(<Timeline />)
    const editButtons = screen.getAllByRole('button', { name: /edit/i })
    expect(editButtons).toHaveLength(mockTasks.length)
  })

  it('renders delete buttons for each task', () => {
    renderWithProviders(<Timeline />)
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
    expect(deleteButtons).toHaveLength(mockTasks.length)
  })

  it('shows due dates formatted', () => {
    renderWithProviders(<Timeline />)
    expect(screen.getByText('Jun 1, 2026')).toBeInTheDocument()
    expect(screen.getByText('Aug 15, 2026')).toBeInTheDocument()
  })
})
