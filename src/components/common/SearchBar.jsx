
import { Search, X } from "lucide-react";

function SearchBar({
  value,
  onChange,
  placeholder = "Search jobs, skills, or locations...",
  onSubmit,
  className = "",
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      className={`search-bar ${className}`}
      onSubmit={handleSubmit}
      role="search"
    >
      <Search size={20} className="search-bar-icon" />

      <input
        type="search"
        value={value ?? ""}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />

      {value && (
        <button
          type="button"
          className="search-clear-button"
          onClick={() => onChange?.("")}
          aria-label="Clear search"
        >
          <X size={18} />
        </button>
      )}

      <button type="submit" className="search-submit-button">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
