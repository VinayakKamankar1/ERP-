import { Button } from '@/components/ui/Button'
import type { PaginationMeta } from '@/types/userManagement'

interface PaginationProps {
  meta: PaginationMeta
  loading?: boolean
  itemLabel?: string
  onPageChange: (page: number) => void
}

export function Pagination({
  meta,
  loading = false,
  itemLabel = 'users',
  onPageChange,
}: PaginationProps) {
  if (meta.total === 0) {
    return null
  }

  const pages = Array.from({ length: meta.last_page }, (_, idx) => idx + 1)

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#e5e7eb]">
      <p className="text-xs font-normal text-[#5d6b7f]">
        Showing {meta.from ?? 0} to {meta.to ?? 0} of {meta.total} {itemLabel}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="secondary"
          disabled={loading || meta.current_page <= 1}
          onClick={() => onPageChange(meta.current_page - 1)}
          className="px-3 py-1.5"
        >
          Previous
        </Button>

        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === meta.current_page
          return (
            <button
              key={pageNumber}
              type="button"
              disabled={loading}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => onPageChange(pageNumber)}
              className={`rounded-none px-3 py-1.5 text-xs font-bold border erp-btn-interactive ${
                isCurrent
                  ? 'bg-[#3a5a40] text-white border-[#3a5a40]'
                  : 'bg-[#f7f9f8] text-[#1b263b] border-[#d5dde0] hover:bg-[#edf1ef]'
              }`}
            >
              {pageNumber}
            </button>
          )
        })}

        <Button
          type="button"
          variant="secondary"
          disabled={loading || meta.current_page >= meta.last_page}
          onClick={() => onPageChange(meta.current_page + 1)}
          className="px-3 py-1.5"
        >
          Next
        </Button>
      </div>
    </div>
  )
}
