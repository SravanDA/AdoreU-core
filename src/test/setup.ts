import "dotenv/config"
import "@testing-library/jest-dom/vitest"
import "./db-setup"
import { vi } from 'vitest'

vi.mock('next/server', () => ({
  after: vi.fn((callback) => {
    // Synchronously execute after() callbacks in test mode
    if (typeof callback === 'function') {
      callback()
    }
  })
}))
