import { onSettled } from "solid-js"
import "./style.css"

/**
 * Reusable Modal component with overlay, header, and body sections.
 * @param {Object} props
 * @param {string} props.title - Modal title (optional, no header if not provided)
 * @param {() => void} props.onClose - Callback when modal is closed
 * @param {import("solid-js").JSX.Element} props.children - Modal content
 * @param {string} [props.size="medium"] - Modal size: "small", "medium", "large"
 * @returns {import("solid-js").JSX.Element}
 */
export function Modal(props) {
  onSettled(() => {
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = originalOverflow
    }
  })

  const handleOverlayClick = () => {
    props.onClose()
  }

  const handleOverlayKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault()
      props.onClose()
    }
  }

  const handleContentClick = (e) => {
    e.stopPropagation()
  }

  const sizeClass = () => `modal-content--${props.size || "medium"}`

  return (
    <section
      class="modal-overlay"
      onClick={handleOverlayClick}
      onKeyDown={handleOverlayKeyDown}
      role="dialog"
      aria-modal="true"
      tabindex={-1}
    >
      <div
        class={`modal-content ${sizeClass()}`}
        onClick={handleContentClick}
        onKeyDown={handleOverlayKeyDown}
        role="dialog"
        tabindex={-1}
        aria-modal="true"
      >
        {props.title && (
          <div class="modal-header">
            <h2>{props.title}</h2>
            <button type="button" class="modal-close" onClick={props.onClose} aria-label="Close">
              ×
            </button>
          </div>
        )}
        <div class="modal-body">{props.children}</div>
      </div>
    </section>
  )
}
