
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  BriefcaseBusiness,
  LayoutDashboard,
  User,
  Settings,
  LogOut,
  Search,
  FileText,
  Building2,
  Users,
  ShieldCheck,
  Star,
  Flag,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const role = String(currentUser?.role || "worker").toLowerCase();

  const isAdmin = role === "admin";
  const isEmployer = role === "employer" || role === "company";

  const dashboardPath = isAdmin
    ? "/admin/dashboard"
    : isEmployer
    ? "/employer/dashboard"
    : "/seeker/dashboard";

  const adminLinks = [
    { label: "Admin Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Manage Users", path: "/admin/users", icon: Users },
    { label: "Companies", path: "/admin/companies", icon: Building2 },
    { label: "Manage Jobs", path: "/admin/jobs", icon: BriefcaseBusiness },
    { label: "Reports", path: "/admin/reports", icon: Flag },
    { label: "Reviews", path: "/admin/reviews", icon: Star },
    { label: "Verifications", path: "/admin/verifications", icon: ShieldCheck },
  ];

  const employerLinks = [
    { label: "Dashboard", path: "/employer/dashboard", icon: LayoutDashboard },
    { label: "Post Job", path: "/employer/post-job", icon: BriefcaseBusiness },
    { label: "Manage Jobs", path: "/employer/manage-jobs", icon: FileText },
    { label: "Applicants", path: "/employer/applicants", icon: User },
    { label: "Workplace", path: "/employer/workplace", icon: Building2 },
    { label: "Profile", path: "/employer/profile", icon: User },
    { label: "Settings", path: "/employer/settings", icon: Settings },
  ];

  const workerLinks = [
    { label: "Dashboard", path: "/seeker/dashboard", icon: LayoutDashboard },
    { label: "Find Jobs", path: "/seeker/find-jobs", icon: Search },
    { label: "My Applications", path: "/seeker/applications", icon: FileText },
    { label: "Profile", path: "/seeker/profile", icon: User },
    { label: "Settings", path: "/seeker/settings", icon: Settings },
  ];

  const links = isAdmin
    ? adminLinks
    : isEmployer
    ? employerLinks
    : workerLinks;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <nav className="workflex-navbar">
      <div className="workflex-navbar-container">
        <Link
          to={dashboardPath}
          className="workflex-navbar-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span className="workflex-navbar-logo">
            <BriefcaseBusiness size={23} />
          </span>
          <span>WorkFlex</span>
        </Link>

        <button
          type="button"
          className="workflex-menu-toggle"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <div
          className={`workflex-navbar-links ${menuOpen ? "open" : ""}`}
        >
          {links.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="workflex-navbar-link"
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </Link>
          ))}

          <div className="workflex-navbar-user">
            <span className="workflex-navbar-user-name">
              {currentUser?.name ||
                currentUser?.fullName ||
                currentUser?.companyName ||
                "User"}
            </span>

            <button
              type="button"
              className="workflex-navbar-logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
