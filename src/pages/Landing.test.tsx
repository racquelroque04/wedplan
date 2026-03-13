import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/test-utils'
import Landing from './Landing'

describe('Landing Page', () => {
  it('renders the hero section with brand name', () => {
    renderWithProviders(<Landing />)
    const brandElements = screen.getAllByText('WedPlan')
    expect(brandElements.length).toBeGreaterThanOrEqual(1)
  })

  it('renders feature cards', () => {
    renderWithProviders(<Landing />)
    expect(screen.getAllByText(/guest/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/budget/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/timeline/i).length).toBeGreaterThan(0)
  })

  it('renders pricing section with free and premium plans', () => {
    renderWithProviders(<Landing />)
    expect(screen.getByText('$0')).toBeInTheDocument()
    expect(screen.getByText('$59')).toBeInTheDocument()
  })

  it('has sign up and sign in links', () => {
    renderWithProviders(<Landing />)
    const signUpLinks = screen.getAllByRole('link', { name: /sign up|get started/i })
    expect(signUpLinks.length).toBeGreaterThan(0)
  })
})
