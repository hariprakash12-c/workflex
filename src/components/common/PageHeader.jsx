
function PageHeader({
  title,
  subtitle,
  description,
  action,
  actionLabel,
  onAction,
  className = "",
}) {
  const pageDescription = subtitle || description;

  return (
    <div className={`page-header ${className}`}>
      <div className="page-header-content">
        <h1>{title}</h1>

        {pageDescription && (
          <p>{pageDescription}</p>
        )}
      </div>

      {action || (
        actionLabel &&
        onAction && (
          <button
            type="button"
            className="page-header-action"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )
      )}
    </div>
  );
}

export default PageHeader;
