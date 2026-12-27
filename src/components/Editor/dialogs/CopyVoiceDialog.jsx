import { createSignal } from "solid-js"
import { Modal } from "../../Modal/index.jsx"
import "./style.css"

/**
 * Copy voice dialog component.
 * @param {Object} props
 * @param {string[]} props.voiceNames - Array of voice names
 * @param {number} props.currentIndex - Current voice index
 * @param {(toIndex: number) => void} props.onConfirm - Callback when confirmed
 * @param {() => void} props.onCancel - Callback when cancelled
 * @returns {import("solid-js").JSX.Element}
 */
export function CopyVoiceDialog(props) {
  const [selectedSlot, setSelectedSlot] = createSignal(props.currentIndex)

  return (
    <Modal title="Copy Voice to Slot" onClose={props.onCancel} size="small">
      <div class="slot-grid">
        {Array.from({ length: 32 }, (_, i) => (
          <button
            type="button"
            class={`slot-button ${i === selectedSlot() ? "current" : ""} ${i === props.currentIndex ? "source" : ""}`}
            onClick={() => setSelectedSlot(i)}
            title={props.voiceNames[i] || "Empty"}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div class="copy-dialog-buttons">
        <button
          type="button"
          class="copy-confirm"
          onClick={() => props.onConfirm(selectedSlot())}
          disabled={selectedSlot() === props.currentIndex}
        >
          Copy
        </button>
        <button type="button" class="copy-cancel" onClick={props.onCancel}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}
