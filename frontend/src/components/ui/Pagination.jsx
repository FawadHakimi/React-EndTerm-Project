import Button from "./Button";

// Page numbers to show, e.g. [1, "…", 4, 5, 6, "…", 11]
function getPageItems(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const items = [];
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) items.push(`gap-${p}`);
    items.push(p);
  });
  return items;
}

export default function Pagination({ page, totalPages, onChange, disabled = false }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pages">
      <Button
        variant="text"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>

      <ol className="pagination-pages">
        {getPageItems(page, totalPages).map((item) =>
          typeof item === "string" ? (
            <li key={item} className="pagination-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className="pagination-page"
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                disabled={disabled}
                onClick={() => item !== page && onChange(item)}
              >
                {item}
              </button>
            </li>
          )
        )}
      </ol>

      <Button
        variant="text"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
