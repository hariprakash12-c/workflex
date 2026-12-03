
import { useEffect, useState } from "react";
import { Briefcase, Search, MapPin } from "lucide-react";
import { getJobs } from "../../services/api/jobApi";

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadJobs() {
      try {
        const response = await getJobs();

        const jobList = Array.isArray(response)
          ? response
          : response?.jobs || response?.data || [];

        if (active) setJobs(jobList);
      } catch {
        if (active) {
          setError("Unable to load job listings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJobs();

    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = jobs.filter((job) =>
    `${job.title || ""} ${job.company || job.companyName || ""} ${job.location || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="admin-manage-jobs">
      <header className="admin-page-header">
        <h1>
          <Briefcase size={26} />
          Manage Jobs
        </h1>
        <p>View job opportunities posted on WorkFlex.</p>
      </header>

      <div className="admin-search">
        <Search size={19} />
        <input
          type="search"
          placeholder="Search by job, company or location..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading jobs...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : filteredJobs.length === 0 ? (
        <p>No jobs found.</p>
      ) : (
        <section className="admin-job-list">
          {filteredJobs.map((job) => (
            <article
              className="admin-job-card"
              key={job._id || job.id}
            >
              <div className="admin-job-icon">
                <Briefcase size={24} />
              </div>

              <div className="admin-job-info">
                <h2>{job.title || "Untitled Job"}</h2>
                <p>{job.company || job.companyName || "Company not provided"}</p>

                <span>
                  <MapPin size={15} />
                  {job.location || "Location not provided"}
                </span>
              </div>

              <div className="admin-job-status">
                {job.status || "Status unavailable"}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default ManageJobs;
