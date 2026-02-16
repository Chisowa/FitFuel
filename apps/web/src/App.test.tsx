import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { App } from './App'

// Mock firebase auth since we don't want real network calls in unit tests
// We can use the existing setup.ts which initializes a test environment,
// OR simpler: just mock the useAuth hook if we want to test UI flows.
// For integration tests, we'd use the emulator.
// For check-build purposes, let's just ensure it renders.

describe('App Navigation', () => {
  it('renders the landing page by default', () => {
    render(<App />)
    expect(screen.getByText(/Fuel Your Fitness Journey/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument()
  })

  it('navigates to auth page on "Get Started" click', () => {
    render(<App />)
    const getStartedBtn = screen.getByRole('button', { name: /Get Started/i })
    fireEvent.click(getStartedBtn)

    // Check if we are on the auth page (Sign Up mode)
    expect(screen.getByText(/Create Account/i)).toBeInTheDocument()
  })

  it('navigates to auth page on "Sign In" click', () => {
    render(<App />)
    // We might need to go back to landing if previous test affected history in same JSDOM instance?
    // render(<App />) creates a NEW BrowserRouter, so history is fresh.

    const signInBtn = screen.getByRole('button', { name: /Sign In/i })
    fireEvent.click(signInBtn)

    // Check if we are on the auth page (Sign In mode)
    expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument()
  })
})
