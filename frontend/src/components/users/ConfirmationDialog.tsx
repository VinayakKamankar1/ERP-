import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'

interface ConfirmationDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  confirmVariant?: 'primary' | 'danger'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel,
  confirmVariant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, loading, onCancel])

  if (!open) {
    return null
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b263b]/40 p-4"
    >
      <div
        className={`w-full max-w-md rounded-none bg-[#ffffff] border border-[#d5dde0] shadow-lg erp-dropdown-in border-l-4 ${
          confirmVariant === 'danger'
            ? 'border-l-[#8f5048]'
            : 'border-l-[#3a5a40]'
        }`}
      >
        <div className="px-6 py-4 border-b border-[#e5e7eb]">
          <h3
            id="confirm-dialog-title"
            className="text-base font-bold text-[#1b263b]"
          >
            {title}
          </h3>
        </div>

        <div className="px-6 py-4">
          <p className="text-sm font-normal text-[#5d6b7f] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="px-6 py-4 bg-[#f7f9f8] border-t border-[#e5e7eb] flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
