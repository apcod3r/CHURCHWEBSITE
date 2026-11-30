import * as Dialog from '@radix-ui/react-dialog'

type Props = {
  open: boolean
  title: string
  body?: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
  tone?: 'danger' | 'normal'
}

/** A plain yes/no question. Both buttons say in words what they do. */
export default function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel, onConfirm, onCancel, tone = 'normal' }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onCancel() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="a-dialog-overlay" />
        <Dialog.Content className="a-dialog a-root">
          <Dialog.Title className="a-dialog-title">{title}</Dialog.Title>
          {body ? <Dialog.Description className="a-dialog-body">{body}</Dialog.Description> : <Dialog.Description />}
          <div className="a-dialog-actions">
            <button type="button" className="a-btn" onClick={onCancel}>{cancelLabel}</button>
            <button type="button" className={tone === 'danger' ? 'a-btn a-btn-danger' : 'a-btn a-btn-primary'} onClick={onConfirm}>
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
