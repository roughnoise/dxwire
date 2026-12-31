import { render, screen } from "@solidjs/testing-library"
import { describe, expect, it } from "vitest"

import { Footer } from "./index"

describe("Footer", () => {
  it("renders footer element", () => {
    render(() => <Footer />)

    expect(document.querySelector(".editor-footer")).toBeInTheDocument()
  })

  it("renders GitHub link", () => {
    render(() => <Footer />)

    const link = document.querySelector(".footer-link")
    expect(link).toBeInTheDocument()
    expect(link).toHaveTextContent("GitHub")
  })

  it("has correct GitHub URL", () => {
    render(() => <Footer />)

    const link = document.querySelector(".footer-link")
    expect(link).toHaveAttribute("href", "https://github.com/roughnoise/dxwire")
  })

  it("opens link in new tab", () => {
    render(() => <Footer />)

    const link = document.querySelector(".footer-link")
    expect(link).toHaveAttribute("target", "_blank")
  })

  it("has security rel attributes", () => {
    render(() => <Footer />)

    const link = document.querySelector(".footer-link")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("renders GitHub icon inside link", () => {
    render(() => <Footer />)

    const icon = document.querySelector(".footer-link svg")
    expect(icon).toBeInTheDocument()
    expect(icon).toHaveAttribute("aria-hidden", "true")
  })

  it("has correct CSS class for link", () => {
    render(() => <Footer />)

    const link = document.querySelector(".footer-link")
    expect(link).toHaveClass("footer-link")
  })

  it("places GitHub link before RoughNoise brand", () => {
    render(() => <Footer />)

    const children = document.querySelector(".editor-footer").children
    expect(children[0]).toHaveClass("footer-link")
    expect(children[1]).toHaveClass("footer-brand")
  })

  it("renders RoughNoise brand link", () => {
    render(() => <Footer />)

    const link = document.querySelector(".footer-brand")
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute("href", "https://roughnoise.com")
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("renders RoughNoise wordmark", () => {
    render(() => <Footer />)

    const wordmark = screen.getByAltText("RoughNoise")
    expect(wordmark).toBeInTheDocument()
    expect(wordmark).toHaveClass("footer-wordmark")
  })
})
