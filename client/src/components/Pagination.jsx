const Pagination = ({ pagination, onPageChange }) => {
  const { page, totalPages, total, hasPrevPage, hasNextPage } = pagination;

  if (total === 0) {
    return null;
  }

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <div className="pagination" role="navigation" aria-label="Task pagination">
      <p className="pagination-info">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total}{' '}
        {total === 1 ? 'task' : 'tasks'})
      </p>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            className={`btn btn-sm ${num === page ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
