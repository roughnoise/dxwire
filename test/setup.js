import { cleanup, fireEvent } from "@solidjs/testing-library"
import * as matchers from "@testing-library/jest-dom/matchers"
import { flush } from "solid-js"
import { afterEach, expect, vi } from "vitest"

expect.extend(matchers)

// Solid 2 batches reactive writes until the next microtask. Flush after each
// dispatched event so synchronous assertions in tests see updated state.
for (const [eventName, dispatch] of Object.entries(fireEvent)) {
  if (typeof dispatch !== "function") continue
  fireEvent[eventName] = (...args) => {
    const result = dispatch(...args)
    flush()
    return result
  }
}

// Filter out SolidJS "computations created outside a `createRoot`" warnings in tests
// These warnings occur because vi.mock hoists imports and some Solid primitives
// are initialized before the test's render() creates a root context
const originalConsoleWarn = console.warn
console.warn = (...args) => {
  const message = args[0]?.toString() || ""
  if (message.includes("computations created outside a `createRoot`")) {
    return
  }
  originalConsoleWarn.apply(console, args)
}

// Mock localStorage for tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

vi.stubGlobal("localStorage", localStorageMock)

// Cleanup after each test case
afterEach(async () => {
  await cleanup()
  vi.clearAllMocks()
})
