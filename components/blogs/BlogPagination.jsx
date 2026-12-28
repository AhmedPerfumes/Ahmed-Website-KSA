import Link from "next/link";

// Server-rendered pagination: plain links (?page=N) that crawlers can follow.
export default function BlogPagination({ totalPages, currentPage, locale }) {
  if (totalPages <= 1) return null;
  const href = (p) => (p <= 1 ? `/${locale}/blog` : `/${locale}/blog?page=${p}`);
  const isAr = locale === "ar";

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "...") pages.push("...");
  }

  return (
    <nav className="shop-pages d-flex justify-content-between align-items-center mt-4 mb-4" aria-label="Page navigation">
      {currentPage > 1 ? (
        <Link href={href(currentPage - 1)} rel="prev" className="btn-link d-inline-flex align-items-center" aria-label="Previous Page">
          <span className="fw-medium">{isAr ? "السابق" : "PREV"}</span>
        </Link>
      ) : (
        <span className="opacity-50">{isAr ? "السابق" : "PREV"}</span>
      )}

      <ul className="pagination mb-0 d-flex align-items-center list-unstyled gap-1">
        {pages.map((item, index) => (
          <li key={index} className="page-item">
            {item === "..." ? (
              <span className="px-2 text-muted">...</span>
            ) : (
              <Link
                href={href(item)}
                className={`btn-link px-2 py-1 mx-1 ${currentPage === item ? "btn-link_active fw-bold text-decoration-underline" : "text-secondary"}`}
                aria-current={currentPage === item ? "page" : undefined}
              >
                {item}
              </Link>
            )}
          </li>
        ))}
      </ul>

      {currentPage < totalPages ? (
        <Link href={href(currentPage + 1)} rel="next" className="btn-link d-inline-flex align-items-center" aria-label="Next Page">
          <span className="fw-medium">{isAr ? "التالي" : "NEXT"}</span>
        </Link>
      ) : (
        <span className="opacity-50">{isAr ? "التالي" : "NEXT"}</span>
      )}
    </nav>
  );
}
