
import { useState } from "react";

function JobFilters({ filters = {}, onFilterChange = () => {} }) {
  const [localFilters, setLocalFilters] = useState({
    category: filters.category || "",
    jobType: filters.jobType || "",
    minSalary: filters.minSalary || "",
    maxSalary: filters.maxSalary || "",
    location: filters.location || "",
  });

  const updateFilter = (name, value) => {
    const updated = {
      ...localFilters,
      [name]: value,
    };

    setLocalFilters(updated);
    onFilterChange(updated);
  };

  const resetFilters = () => {
    const emptyFilters = {
      category: "",
      jobType: "",
      minSalary: "",
      maxSalary: "",
      location: "",
    };

    setLocalFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  return (
    <div className="job-filters">
      <h3>Filter Jobs</h3>

      <div className="filter-group">
        <label htmlFor="filter-category">Job Category</label>
        <select
          id="filter-category"
          value={localFilters.category}
          onChange={(e) => updateFilter("category", e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="IT">IT & Technology</option>
          <option value="Delivery">Delivery</option>
          <option value="Warehouse">Warehouse</option>
          <option value="Retail">Retail</option>
          <option value="Construction">Construction</option>
          <option value="Hospitality">Hospitality</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-job-type">Job Type</label>
        <select
          id="filter-job-type"
          value={localFilters.jobType}
          onChange={(e) => updateFilter("jobType", e.target.value)}
        >
          <option value="">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Temporary">Temporary</option>
          <option value="Contract">Contract</option>
          <option value="Daily">Daily</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-location">Location</label>
        <input
          id="filter-location"
          type="text"
          placeholder="Enter location"
          value={localFilters.location}
          onChange={(e) => updateFilter("location", e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="filter-min-salary">Minimum Salary (₹)</label>
        <input
          id="filter-min-salary"
          type="number"
          min="0"
          placeholder="Minimum"
          value={localFilters.minSalary}
          onChange={(e) => updateFilter("minSalary", e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="filter-max-salary">Maximum Salary (₹)</label>
        <input
          id="filter-max-salary"
          type="number"
          min="0"
          placeholder="Maximum"
          value={localFilters.maxSalary}
          onChange={(e) => updateFilter("maxSalary", e.target.value)}
        />
      </div>

      <button type="button" onClick={resetFilters}>
        Clear Filters
      </button>
    </div>
  );
}

export default JobFilters;
