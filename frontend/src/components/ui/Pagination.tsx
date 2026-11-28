import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  page: number
  pages: number
  total: number
  perPage: number
  onPage: (p: number) => void
}

export default function Pagination({ page, pages, total, perPage, onPage }: PaginationProps) {
  if (pages <= 1) return null

  const start = (page - 1) * perPage + 1
  const end = Math.min(page * perPage, total)

  // Build page number window: always show first, last, and 3 around current
  const getPages = (): (number | '…')[] => {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
    const nums: (number | '…')[] = []
    const around = new Set([1, pages, page - 1, page, page + 1].filter(n => n >= 1 && n <= pages))
    let prev = 0
    for (const n of [...around].sort((a, b) => a - b)) {
      if (n - prev > 1) nums.push('…')
      nums.push(n)
      prev = n
    }
    return nums
  }

  const btnBase = 'w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer'
  const btnActive = 'text-white'
  const btnInactive = 'text-slate-400 hover:text-white hover:bg-white/5'
  const btnDisabled = 'opacity-30 cursor-not-allowed'

  return (
    <div className="flex flex-col items-center gap-3 mt-10">
      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
        Inaonyesha {start}–{end} kati ya {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          className={`${btnBase} ${page === 1 ? btnDisabled : btnInactive}`}
        >
          <ChevronLeft size={16} />
        </button>

        {getPages().map((p, i) =>
          p === '…' ? (
            <span key={`dot-${i}`} className="w-9 text-center text-sm" style={{ color: 'var(--color-muted)' }}>…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPage(p as number)}
              className={`${btnBase} ${p === page ? btnActive : btnInactive}`}
              style={p === page ? {
                background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-600))',
              } : {}}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPage(page + 1)}
          disabled={page === pages}
          className={`${btnBase} ${page === pages ? btnDisabled : btnInactive}`}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
