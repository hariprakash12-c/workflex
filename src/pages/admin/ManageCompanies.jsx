
import { useEffect, useState } from "react";
import { Building2, Search, ShieldCheck } from "lucide-react";
import { getUsers } from "../../services/api/userApi";

function ManageCompanies() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCompanies() {
      try {
        const response = await getUsers();

        const users = Array.isArray(response)
          ? response
          : response?.users || response?.data || [];

        const companyUsers = users.filter((user) =>
          ["employer", "company"].includes(
            String(user.role).toLowerCase()
          )
        );

        if (active) setCompanies(companyUsers);
      } catch {
        if (active) {
          setError("Unable to load company information.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCompanies();

    return () => {
      active = false;
    };
  }, []);

  const filteredCompanies = companies.filter((company) => {
    const name =
      company.companyName || company.name || company.businessName || "";

    return `${name} ${company.email || company.gmail || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <main className="admin-manage-companies">
      <header className="admin-page-header">
        <h1>
          <Building2 size={26} />
          Manage Companies
        </h1>
        <p>View registered employer accounts.</p>
      </header>

      <div className="admin-search">
        <Search size={19} />
        <input
          type="search"
          placeholder="Search company or email..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading companies...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : filteredCompanies.length === 0 ? (
        <p>No companies found.</p>
      ) : (
        <section className="admin-company-list">
          {filteredCompanies.map((company) => {
            const verified =
              String(company.verificationStatus).toLowerCase() ===
              "verified";

            return (
              <article
                className="admin-company-card"
                key={company._id || company.id || company.email}
              >
                <div className="admin-company-icon">
                  <Building2 size={25} />
                </div>

                <div className="admin-company-info">
                  <h2>
                    {company.companyName ||
                      company.name ||
                      company.businessName ||
                      "Company"}
                  </h2>

                  <p>{company.email || company.gmail || "No email"}</p>
                  <p>
                    {company.location ||
                      company.address ||
                      "Location not provided"}
                  </p>
                </div>

                <span
                  className={
                    verified
                      ? "admin-verification verified"
                      : "admin-verification pending"
                  }
                >
                  <ShieldCheck size={15} />
                  {verified ? "Verified" : "Not verified"}
                </span>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default ManageCompanies;
