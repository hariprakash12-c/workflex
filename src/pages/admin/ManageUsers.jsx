
import { useEffect, useState } from "react";
import { Users, Search, Mail, ShieldCheck } from "lucide-react";
import { getUsers } from "../../services/api/userApi";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const response = await getUsers();

        const userList = Array.isArray(response)
          ? response
          : response?.users || response?.data || [];

        if (active) setUsers(userList);
      } catch {
        if (active) {
          setError("Unable to load registered users.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUsers();

    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = users.filter((user) =>
    `${user.name || user.fullName || ""} ${user.email || user.gmail || ""} ${user.role || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="admin-manage-users">
      <header className="admin-page-header">
        <h1>
          <Users size={26} />
          Manage Users
        </h1>
        <p>View registered workers and employers.</p>
      </header>

      <div className="admin-search">
        <Search size={19} />
        <input
          type="search"
          placeholder="Search by name, email or role..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading users...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : filteredUsers.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <section className="admin-user-list">
          {filteredUsers.map((user) => (
            <article
              className="admin-user-card"
              key={user._id || user.id || user.email || user.gmail}
            >
              <div className="admin-user-icon">
                <Users size={23} />
              </div>

              <div className="admin-user-info">
                <h2>{user.name || user.fullName || "Unnamed User"}</h2>

                <p>
                  <Mail size={15} />
                  {user.email || user.gmail || "Email not provided"}
                </p>

                <span>
                  Role: {user.role || "Not specified"}
                </span>
              </div>

              <div className="admin-user-verification">
                <ShieldCheck size={16} />
                {String(user.verificationStatus).toLowerCase() === "verified"
                  ? "Verified"
                  : "Not verified"}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default ManageUsers;
