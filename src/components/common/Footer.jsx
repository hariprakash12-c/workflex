
import { Link } from "react-router-dom";
import { BriefcaseBusiness, Heart } from "lucide-react";

function Footer() {
  return (
    <footer className="workflex-footer">
      <div className="workflex-footer-container">
        <div className="workflex-footer-brand">
          <Link to="/" className="workflex-footer-logo">
            <BriefcaseBusiness size={22} />
            <span>WorkFlex</span>
          </Link>

          <p>
            Connecting people with flexible short-term job opportunities
            across all skill levels.
          </p>
        </div>

        <div className="workflex-footer-links">
          <h4>Quick Links</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Create Account</Link>
        </div>

        <div className="workflex-footer-links">
          <h4>Explore</h4>
          <Link to="/seeker/find-jobs">Find Jobs</Link>
          <Link to="/employer/post-job">Post a Job</Link>
        </div>
      </div>

      <div className="workflex-footer-bottom">
        <p>
          © {new Date().getFullYear()} WorkFlex. All rights reserved.
        </p>

        <p>
          Made with <Heart size={14} fill="currentColor" /> for better
          opportunities.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
