import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'

/** A short form in a dialog (for sections with only a few fields). */
export default function FormModal({ open, title, onClose, children, footer }: {
  open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="a-dialog-overlay" />
        <Dialog.Content className="a-dialog a-dialog-wide a-root">
          <Dialog.Title className="a-dialog-title">{title}</Dialog.Title>
          <Dialog.Description />
          <div className="a-modal-body">{children}</div>
          {footer && <div className="a-dialog-actions">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
