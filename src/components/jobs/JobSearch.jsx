
import { useState } from "react";
import { Search, X } from "lucide-react";

function JobSearch({ onSearch, placeholder = "Search jobs by title, skill or company..." }) {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (onSearch) {
      onSearch(searchTerm.trim());
    }
  };

  const clearSearch = () => {
    setSearchTerm("");

    if (onSearch) {
      onSearch("");
    }
  };

  return (
    <form className="job-search-form" onSubmit={handleSubmit}>
      <div className="job-search-input-wrapper">
        <Search size={19} />

        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder={placeholder}
          aria-label="Search jobs"
        />

        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
          >
            <X size={17} />
          </button>
        )}
      </div>

      <button type="submit" className="job-search-submit">
        Search
      </button>
    </form>
  );
}

export default JobSearch;
