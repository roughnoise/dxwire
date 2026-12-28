import { Modal } from "../../Modal/index.jsx"

/**
 * Dialog component for handling unsaved changes confirmation.
 * Allows users to save, discard, or cancel when navigating away with unsaved changes.
 * @param {Object} props
 * @param {() => void} props.onSave - Callback when user chooses to save
 * @param {() => void} props.onDiscard - Callback when user chooses to discard
 * @param {() => void} props.onCancel - Callback when user chooses to cancel
 * @returns {import("solid-js").JSX.Element}
 */
export function UnsavedChangesDialog(props) {
  return (
    <Modal title="Unsaved Changes" onClose={props.onCancel} size="small">
      <p>You have unsaved changes to the current voice.</p>
      <p>What would you like to do?</p>
      <div class="dialog-actions">
        <button type="button" class="dialog-btn dialog-btn-primary" onClick={props.onSave}>
          Save to Current Slot
        </button>
        <button type="button" class="dialog-btn" onClick={props.onDiscard}>
          Discard Changes
        </button>
        <button type="button" class="dialog-btn dialog-btn-ghost" onClick={props.onCancel}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}
