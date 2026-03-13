import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/test-utils'
import Signup from './Signup'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    signUp: vi.fn(),
    signInWithGoogle: vi.fn(),
  }),
}))

describe('Signup Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders signup form with name, email, and password fields', () => {
    renderWithProviders(<Signup />)
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  it('renders create account button', () => {
    renderWithProviders(<Signup />)
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  it('renders Google OAuth button', () => {
    renderWithProviders(<Signup />)
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument()
  })

  it('renders link to login page', () => {
    renderWithProviders(<Signup />)
    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/login')
  })

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Signup />)
    await user.click(screen.getByRole('button', { name: /create account/i }))
    expect(await screen.findByText(/name must be at least 2 characters/i)).toBeInTheDocument()
    expect(await screen.findByText(/please enter a valid email/i)).toBeInTheDocument()
  })

  it('shows password validation error for short password', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Signup />)
    await user.type(screen.getByLabelText(/full name/i), 'Test User')
    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/password/i), '123')
    await user.click(screen.getByRole('button', { name: /create account/i }))
    expect(await screen.findByText(/password must be at least 6 characters/i)).toBeInTheDocument()
  })
})
