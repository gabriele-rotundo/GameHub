import { ChevronLeft, ChevronRight } from 'lucide-react'

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  function getPageNumbers() {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages]
    }

    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
    }

    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]
  }

  const pages = getPageNumbers()

  const arrowStyle = `
    flex h-10 w-10 items-center justify-center
    rounded-xl border border-border bg-surface
    text-text-secondary transition-all
    hover:border-primary hover:text-white
    disabled:cursor-not-allowed
    disabled:opacity-30
  `

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex items-center
      justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className={arrowStyle}
      >
        <ChevronLeft size={20} />
      </button>
      <div className="hidden items-center gap-2 sm:flex">
        {pages.map((page, index) =>
          page === '...' ? (
            <span key={`ellipsis-${index}`} className="px-2 text-text-secondary">
              ...
            </span>
          ) : (
            <button
              type="button"
              key={page}
              onClick={() => onPageChange(page)}
              aria-current={currentPage === page ? 'page' : undefined}
              className={`flex h-10 min-w-10
                items-center justify-center
                rounded-xl border px-3
                text-sm font-medium transition-all
                ${
                  currentPage === page
                    ? 'border-primary bg-primary text-white shadow-lg shadow-primary/20'
                    : 'border-border bg-surface text-text-secondary hover:border-primary hover:text-white'
                }`}
            >
              {page}
            </button>
          ),
        )}
      </div>
      <span
        className="px-4 text-sm text-text-secondary
        sm:hidden"
      >
        Page {currentPage} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className={arrowStyle}
      >
        <ChevronRight size={20} />
      </button>
    </nav>
  )
}

export default Pagination
