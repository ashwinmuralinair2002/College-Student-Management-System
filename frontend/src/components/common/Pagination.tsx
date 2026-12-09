interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

function buildPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push('ellipsis-start');
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    items.push(p);
  }

  if (windowEnd < totalPages - 1) {
    items.push('ellipsis-end');
  }

  items.push(totalPages);
  return items;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const items = buildPageItems(safeCurrentPage, safeTotalPages);

  return (
    <nav
      aria-label="Table pagination"
      className="cms-card-body border-top d-flex justify-content-center py-3"
    >
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item ${safeCurrentPage <= 1 ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            disabled={safeCurrentPage <= 1}
            onClick={() => onPageChange(safeCurrentPage - 1)}
          >
            Previous
          </button>
        </li>

        {items.map((item) =>
          typeof item === 'string' ? (
            <li key={item} className="page-item disabled">
              <span className="page-link">&hellip;</span>
            </li>
          ) : (
            <li
              key={item}
              className={`page-item ${item === safeCurrentPage ? 'active' : ''}`}
            >
              <button
                type="button"
                className="page-link"
                aria-current={item === safeCurrentPage ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            </li>
          ),
        )}

        <li className={`page-item ${safeCurrentPage >= safeTotalPages ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            disabled={safeCurrentPage >= safeTotalPages}
            onClick={() => onPageChange(safeCurrentPage + 1)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}
