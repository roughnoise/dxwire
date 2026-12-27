import { createSignal, onSettled } from "solid-js"
import { Modal } from "../../Modal/index.jsx"
import "./style.css"

/**
 * Rename dialog component.
 * @param {Object} props
 * @param {string} props.currentName - Current name
 * @param {string} props.title - Dialog title
 * @param {(newName: string) => void} props.onConfirm - Callback when confirmed
 * @param {() => void} props.onCancel - Callback when cancelled
 * @returns {import("solid-js").JSX.Element}
 */
export function RenameDialog(props) {
  const [name, setName] = createSignal(props.currentName)
  /** @type {HTMLInputElement | undefined} */
  let inputRef

  onSettled(() => {
    if (inputRef) {
      inputRef.focus()
      inputRef.select()
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmedName = name().trim()
    if (trimmedName) {
      props.onConfirm(trimmedName)
    }
  }

  return (
    <Modal title={props.title} onClose={props.onCancel} size="small">
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={name()}
          onInput={(e) => setName(e.currentTarget.value)}
          placeholder="Name"
          class="rename-input"
          maxlength={10}
        />
        <div class="rename-buttons">
          <button type="submit" class="rename-confirm">
            Rename
          </button>
          <button type="button" class="rename-cancel" onClick={props.onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}
