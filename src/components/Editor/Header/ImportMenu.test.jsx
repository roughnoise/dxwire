import { fireEvent, render, screen } from "@solidjs/testing-library"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// Mock VoiceContext before importing components that use it
const mockUseVoice = vi.fn()
vi.mock("../context/VoiceContext", () => ({
  useVoice: () => mockUseVoice(),
}))

import { ImportMenu } from "./ImportMenu"

// Mock voice context
function createMockVoice() {
  return {
    loadFromFile: vi.fn().mockResolvedValue(undefined),
    loadDumpFromFile: vi.fn().mockResolvedValue(undefined),
  }
}

describe("ImportMenu", () => {
  let originalCreateElement

  beforeEach(() => {
    vi.clearAllMocks()
    originalCreateElement = document.createElement
  })

  afterEach(() => {
    document.createElement = originalCreateElement
  })

  /**
   * Replaces document.createElement so file inputs simulate a selection.
   * @param {File[] | null} files - Files to select, or null to skip simulation
   * @param {() => void} [onClick] - Optional click handler for the input
   * @returns {HTMLInputElement[]} Created file inputs
   */
  function mockFilePicker(files, onClick) {
    const inputs = []
    document.createElement = vi.fn((tag) => {
      if (tag !== "input") return originalCreateElement.call(document, tag)
      const input = originalCreateElement.call(document, tag)
      inputs.push(input)
      if (onClick) input.click = onClick
      if (files) {
        setTimeout(() => {
          if (!input.onchange) return
          Object.defineProperty(input, "files", { value: files, writable: false })
          input.onchange({ target: input })
        }, 0)
      }
      return input
    })
    return inputs
  }

  async function openMenuItem(label) {
    render(() => <ImportMenu />)
    fireEvent.click(document.querySelector(".menu-button"))
    fireEvent.click(screen.getByText(label))
    await new Promise((resolve) => setTimeout(resolve, 10))
  }

  it("renders import menu button", () => {
    mockUseVoice.mockReturnValue(createMockVoice())
    render(() => <ImportMenu />)

    // Menu button should be rendered
    expect(document.querySelector(".menu-button")).toBeInTheDocument()
  })

  it("opens dropdown with bank and dump import options", () => {
    mockUseVoice.mockReturnValue(createMockVoice())
    render(() => <ImportMenu />)

    const button = document.querySelector(".menu-button")
    fireEvent.click(button)

    expect(screen.getByText("Import Bank...")).toBeInTheDocument()
    expect(screen.getByText("Import .syx Dump...")).toBeInTheDocument()
  })

  it.each([
    ["Import Bank...", ".syx,.json"],
    ["Import .syx Dump...", ".syx"],
  ])("triggers file input when %s is clicked", async (label, accept) => {
    mockUseVoice.mockReturnValue(createMockVoice())
    const clickSpy = vi.fn()
    const inputs = mockFilePicker(null, clickSpy)

    await openMenuItem(label)

    expect(document.createElement).toHaveBeenCalledWith("input")
    expect(inputs[0].accept).toBe(accept)
    expect(clickSpy).toHaveBeenCalled()
  })

  it("loads bank file when Import Bank is selected", async () => {
    const mockVoice = createMockVoice()
    mockUseVoice.mockReturnValue(mockVoice)
    const mockFile = new File(["test"], "test.syx", { type: "application/octet-stream" })
    mockFilePicker([mockFile])

    await openMenuItem("Import Bank...")

    expect(mockVoice.loadFromFile).toHaveBeenCalledWith(mockFile)
    expect(mockVoice.loadDumpFromFile).not.toHaveBeenCalled()
  })

  it("loads single-voice dump when Import .syx Dump is selected", async () => {
    const mockVoice = createMockVoice()
    mockUseVoice.mockReturnValue(mockVoice)
    const mockFile = new File(["test"], "test.syx", { type: "application/octet-stream" })
    mockFilePicker([mockFile])

    await openMenuItem("Import .syx Dump...")

    expect(mockVoice.loadDumpFromFile).toHaveBeenCalledWith(mockFile)
    expect(mockVoice.loadFromFile).not.toHaveBeenCalled()
  })

  it.each([
    ["Import Bank...", "loadFromFile"],
    ["Import .syx Dump...", "loadDumpFromFile"],
  ])("shows alert when %s import fails", async (label, method) => {
    const mockVoice = createMockVoice()
    mockVoice[method].mockRejectedValue(new Error("Invalid file format"))
    mockUseVoice.mockReturnValue(mockVoice)
    const mockFile = new File(["test"], "test.syx", { type: "application/octet-stream" })
    mockFilePicker([mockFile])
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {})

    await openMenuItem(label)

    expect(alertSpy).toHaveBeenCalledWith("Failed to import: Invalid file format")

    alertSpy.mockRestore()
  })

  it.each(["Import Bank...", "Import .syx Dump..."])("does nothing when no file is selected for %s", async (label) => {
    const mockVoice = createMockVoice()
    mockUseVoice.mockReturnValue(mockVoice)
    mockFilePicker([])

    await openMenuItem(label)

    expect(mockVoice.loadFromFile).not.toHaveBeenCalled()
    expect(mockVoice.loadDumpFromFile).not.toHaveBeenCalled()
  })

  it("has aria-label for import icon", () => {
    mockUseVoice.mockReturnValue(createMockVoice())
    render(() => <ImportMenu />)

    expect(screen.getByLabelText("Import icon")).toBeInTheDocument()
  })
})
